import crypto from 'node:crypto';
import type express from 'express';
import { db } from './db.ts';

const MIN_PASSWORD_LEN = 8;
const MAX_PASSWORD_LEN = 128;
const TOKEN_TTL_SEC = 60 * 60 * 12; // 12 hours

// Process-scoped signing key fallback when SESSION_SECRET env var is not configured.
const PROCESS_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const envSecret = typeof process.env.SESSION_SECRET === 'string' ? process.env.SESSION_SECRET.trim() : '';
  return envSecret.length >= 16 ? envSecret : PROCESS_FALLBACK_SECRET;
}

function getEnvAdminPassword(): string | null {
  const raw = typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD.trim() : '';
  return raw.length > 0 ? raw : null;
}

interface AdminAuthRow {
  id: number;
  password_hash: string | null;
  salt: string | null;
  pwd_version: number;
  updated_at: string;
}

function hashPasswordScrypt(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyScryptHash(password: string, saltHex: string, storedHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const stored = Buffer.from(storedHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function getAuthRow(): AdminAuthRow {
  let row = db
    .prepare('SELECT id, password_hash, salt, pwd_version, updated_at FROM admin_auth WHERE id = 1')
    .get() as AdminAuthRow | undefined;

  if (!row) {
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO admin_auth (id, password_hash, salt, pwd_version, updated_at) VALUES (1, NULL, NULL, 1, ?)'
    ).run(now);
    row = {
      id: 1,
      password_hash: null,
      salt: null,
      pwd_version: 1,
      updated_at: now,
    };
  }

  // If DB has no claimed password yet and ADMIN_PASSWORD env var is present,
  // bootstrap it once into SQLite scrypt storage so existing credentials work
  // and the admin can still change the password anytime from the dashboard.
  if (!row.password_hash || !row.salt) {
    const envPassword = getEnvAdminPassword();
    if (envPassword) {
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPasswordScrypt(envPassword, salt);
      const now = new Date().toISOString();
      db.prepare(
        'UPDATE admin_auth SET password_hash = ?, salt = ?, updated_at = ? WHERE id = 1 AND password_hash IS NULL'
      ).run(hash, salt, now);
      row = db
        .prepare('SELECT id, password_hash, salt, pwd_version, updated_at FROM admin_auth WHERE id = 1')
        .get() as unknown as AdminAuthRow;
    }
  }

  return row;
}

export function getAuthStatus(): { configured: boolean; envManaged: boolean } {
  const row = getAuthRow();
  return {
    configured: Boolean(row.password_hash && row.salt),
    envManaged: false,
  };
}

function validatePasswordFormat(password: unknown): string {
  if (typeof password !== 'string') {
    throw new Error('Password is required.');
  }
  if (password.length < MIN_PASSWORD_LEN || password.length > MAX_PASSWORD_LEN) {
    throw new Error(`Password must be between ${MIN_PASSWORD_LEN} and ${MAX_PASSWORD_LEN} characters.`);
  }
  return password;
}

function verifyPasswordCandidate(password: string): { ok: boolean; pwdVersion: number } {
  const row = getAuthRow();
  if (!row.password_hash || !row.salt) {
    return { ok: false, pwdVersion: row.pwd_version };
  }
  return {
    ok: verifyScryptHash(password, row.salt, row.password_hash),
    pwdVersion: row.pwd_version,
  };
}

function toBase64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

export function issueSessionToken(pwdVersion: number): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    sub: 'admin',
    v: pwdVersion,
    iat: nowSec,
    exp: nowSec + TOKEN_TTL_SEC,
  };
  const payloadB64 = toBase64Url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest();
  return `${payloadB64}.${toBase64Url(sig)}`;
}

export function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest();
  let providedSig: Buffer;
  try {
    providedSig = fromBase64Url(sigB64);
  } catch {
    return false;
  }

  if (expectedSig.length !== providedSig.length) return false;
  if (!crypto.timingSafeEqual(expectedSig, providedSig)) return false;

  let payload: { sub?: unknown; v?: unknown; exp?: unknown };
  try {
    payload = JSON.parse(fromBase64Url(payloadB64).toString('utf8'));
  } catch {
    return false;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (
    payload.sub !== 'admin' ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.v !== 'number'
  ) {
    return false;
  }

  const row = getAuthRow();
  if (!row.password_hash || !row.salt) return false;
  return payload.v === row.pwd_version;
}

export function setupInitialAdminPassword(passwordInput: unknown): {
  token: string;
  configured: boolean;
  envManaged: boolean;
} {
  const existing = getAuthRow();
  if (existing.password_hash && existing.salt) {
    throw new Error('Admin password is already configured. Please sign in.');
  }

  const password = validatePasswordFormat(passwordInput);
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPasswordScrypt(password, salt);
  const now = new Date().toISOString();

  const result = db
    .prepare(
      'UPDATE admin_auth SET password_hash = ?, salt = ?, pwd_version = pwd_version + 1, updated_at = ? WHERE id = 1 AND password_hash IS NULL'
    )
    .run(hash, salt, now);

  if (result.changes !== 1) {
    throw new Error('Admin password is already configured. Please sign in.');
  }

  const updated = getAuthRow();
  return {
    token: issueSessionToken(updated.pwd_version),
    configured: true,
    envManaged: false,
  };
}

export function loginWithAdminPassword(passwordInput: unknown): {
  token: string;
  configured: boolean;
  envManaged: boolean;
} {
  const row = getAuthRow();
  if (!row.password_hash || !row.salt) {
    throw new Error('Admin password has not been set yet.');
  }
  if (typeof passwordInput !== 'string' || passwordInput.length === 0 || passwordInput.length > MAX_PASSWORD_LEN) {
    throw new Error('Invalid password.');
  }

  const check = verifyPasswordCandidate(passwordInput);
  if (!check.ok) {
    throw new Error('Incorrect password.');
  }

  return {
    token: issueSessionToken(check.pwdVersion),
    configured: true,
    envManaged: false,
  };
}

export function changeAdminPassword(
  currentPasswordInput: unknown,
  newPasswordInput: unknown
): { token: string; envManaged: boolean } {
  const row = getAuthRow();
  if (!row.password_hash || !row.salt) {
    throw new Error('Admin password is not configured.');
  }

  if (typeof currentPasswordInput !== 'string' || currentPasswordInput.length === 0) {
    throw new Error('Current password is required.');
  }
  const currentCheck = verifyPasswordCandidate(currentPasswordInput);
  if (!currentCheck.ok) {
    throw new Error('Current password is incorrect.');
  }

  const newPassword = validatePasswordFormat(newPasswordInput);
  const nextSalt = crypto.randomBytes(16).toString('hex');
  const nextHash = hashPasswordScrypt(newPassword, nextSalt);
  const now = new Date().toISOString();

  db.prepare(
    'UPDATE admin_auth SET password_hash = ?, salt = ?, pwd_version = pwd_version + 1, updated_at = ? WHERE id = 1'
  ).run(nextHash, nextSalt, now);

  const updated = getAuthRow();
  return {
    token: issueSessionToken(updated.pwd_version),
    envManaged: false,
  };
}

// Simple sliding-window in-memory rate limiter for password attempts
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_AUTH_ATTEMPTS = 15;
const authAttempts = new Map<string, number[]>();

export function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const key = ip || 'unknown';
  const recent = (authAttempts.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= MAX_AUTH_ATTEMPTS) {
    authAttempts.set(key, recent);
    return false;
  }
  recent.push(now);
  authAttempts.set(key, recent);
  return true;
}

export function clearAuthRateLimit(ip: string): void {
  authAttempts.delete(ip || 'unknown');
}

export function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid password token. Please sign in again.' });
    return;
  }
  next();
}
