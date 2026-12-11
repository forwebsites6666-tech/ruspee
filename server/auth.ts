import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : EPHEMERAL_SECRET;
}

interface AdminAuthRow {
  password_hash: string | null;
  salt: string | null;
  pwd_version: number;
}

function getAuthRow(): AdminAuthRow {
  const row = db.prepare('SELECT password_hash, salt, pwd_version FROM admin_auth WHERE id = 1').get() as AdminAuthRow | undefined;
  return row ?? { password_hash: null, salt: null, pwd_version: 1 };
}

export function getAuthStatus(): { configured: boolean; envManaged: boolean } {
  const row = getAuthRow();
  if (row.password_hash && row.salt) {
    return { configured: true, envManaged: false };
  }
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    return { configured: true, envManaged: false };
  }
  return {
    configured: false,
    envManaged: false,
  };
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function setupInitialPassword(password: string): { ok: boolean; error?: string; token?: string } {
  const status = getAuthStatus();
  if (status.configured) {
    return { ok: false, error: 'Admin password is already configured.' };
  }
  if (password.length < 6 || password.length > 128) {
    return { ok: false, error: 'Password must be between 6 and 128 characters.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPassword(password, salt);
  const now = new Date().toISOString();

  const res = db
    .prepare('UPDATE admin_auth SET password_hash = ?, salt = ?, pwd_version = pwd_version + 1, updated_at = ? WHERE id = 1 AND password_hash IS NULL')
    .run(hash, salt, now);

  if (res.changes === 0) {
    return { ok: false, error: 'Admin password was already configured.' };
  }

  const row = getAuthRow();
  return { ok: true, token: signToken(row.pwd_version) };
}

export function verifyLoginPassword(password: string): { ok: boolean; token?: string; error?: string } {
  const row = getAuthRow();

  if (row.password_hash && row.salt) {
    const candidateHash = hashPassword(password, row.salt);
    if (safeEqual(candidateHash, row.password_hash)) {
      return { ok: true, token: signToken(row.pwd_version) };
    }
    return { ok: false, error: 'Incorrect password.' };
  }

  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    if (safeEqual(password, envPass)) {
      return { ok: true, token: signToken(row.pwd_version) };
    }
    return { ok: false, error: 'Incorrect password.' };
  }

  return { ok: false, error: 'Admin password has not been set up yet.' };
}

const AUTH_WINDOW_MS = 10 * 60 * 1000;
const AUTH_MAX_FAILURES = 15;
const authFailuresByIp = new Map<string, { count: number; resetAt: number }>();

export function checkAuthRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = authFailuresByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    if (entry) authFailuresByIp.delete(ip);
    return { allowed: true };
  }
  if (entry.count >= AUTH_MAX_FAILURES) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { allowed: true };
}

export function recordAuthFailure(ip: string): void {
  const now = Date.now();
  const entry = authFailuresByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    authFailuresByIp.set(ip, { count: 1, resetAt: now + AUTH_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearAuthFailures(ip: string): void {
  authFailuresByIp.delete(ip);
}

export function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
  confirmNewPassword?: string
): { ok: boolean; token?: string; error?: string } {
  const check = verifyLoginPassword(currentPassword);
  if (!check.ok) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  if (confirmNewPassword !== undefined && newPassword !== confirmNewPassword) {
    return { ok: false, error: 'New password and confirmation do not match.' };
  }

  if (newPassword.length < 6 || newPassword.length > 128) {
    return { ok: false, error: 'New password must be between 6 and 128 characters.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPassword(newPassword, salt);
  const now = new Date().toISOString();

  db.prepare('UPDATE admin_auth SET password_hash = ?, salt = ?, pwd_version = pwd_version + 1, updated_at = ? WHERE id = 1').run(
    hash,
    salt,
    now
  );

  const row = getAuthRow();
  return { ok: true, token: signToken(row.pwd_version) };
}

interface TokenPayload {
  sub: 'ruspees-admin';
  ver: number;
  exp: number;
}

function signToken(pwdVersion: number): string {
  const payload: TokenPayload = {
    sub: 'ruspees-admin',
    ver: pwdVersion,
    exp: Date.now() + 1000 * 60 * 60 * 24, // 24 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (payload.sub !== 'ruspees-admin') return false;
    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) return false;
    const row = getAuthRow();
    if (payload.ver !== row.pwd_version) return false;
    return true;
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}
