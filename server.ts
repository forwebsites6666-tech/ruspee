import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

const PORT = 3000;
const PRIMARY_ADMIN_EMAIL = 'forwebsites6666@gmail.com';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const UPLOAD_SCOPES = ['decorative', 'products', 'gallery', 'branding'] as const;
type UploadScope = (typeof UPLOAD_SCOPES)[number];

fs.mkdirSync(DATA_DIR, { recursive: true });
for (const scope of UPLOAD_SCOPES) {
  fs.mkdirSync(path.join(UPLOADS_DIR, scope), { recursive: true });
}

const app = express();
app.use(express.json({ limit: '25mb' }));

// Static serving for uploaded images with nosniff security header
app.use('/uploads', (_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  next();
});
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/uploads', (_req, res) => {
  res.status(404).json({ error: 'Uploaded image not found.' });
});

// Cached Google SecureToken public keys for verifying Firebase Auth ID tokens
let cachedCerts: { keys: Record<string, string>; expiresAt: number } = {
  keys: {},
  expiresAt: 0,
};

async function getFirebasePublicKeys(): Promise<Record<string, string>> {
  if (Date.now() < cachedCerts.expiresAt && Object.keys(cachedCerts.keys).length > 0) {
    return cachedCerts.keys;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) {
    throw new Error('Unable to fetch Firebase token verification certificates.');
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const keys = (await resp.json()) as Record<string, string>;
  cachedCerts = {
    keys,
    expiresAt: Date.now() + Math.max(60, maxAgeSec) * 1000,
  };
  return keys;
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  idToken: string;
}

function decodeBase64Url(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser | null> {
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;

  let header: { alg?: string; kid?: string };
  let payload: {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };
  try {
    header = JSON.parse(decodeBase64Url(headerB64).toString('utf8'));
    payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf8'));
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || !header.kid) return null;
  const keys = await getFirebasePublicKeys();
  const cert = keys[header.kid];
  if (!cert) return null;

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const validSig = verifier.verify(cert, decodeBase64Url(sigB64));
  if (!validSig) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIss = `https://securetoken.google.com/${firebaseConfig.projectId}`;
  if (
    payload.aud !== firebaseConfig.projectId ||
    payload.iss !== expectedIss ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300 ||
    payload.email_verified !== true ||
    typeof payload.email !== 'string'
  ) {
    return null;
  }

  return {
    uid: payload.sub,
    email: payload.email.toLowerCase(),
    idToken,
  };
}

async function isAuthorizedFirebaseAdmin(user: VerifiedFirebaseUser): Promise<boolean> {
  if (user.email === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const dbId = encodeURIComponent(firebaseConfig.firestoreDatabaseId || '(default)');
  const uid = encodeURIComponent(user.uid);
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId
  )}/databases/${dbId}/documents/admins/${uid}`;

  try {
    const resp = await fetch(url, {
      headers: { Authorization: `Bearer ${user.idToken}` },
    });
    return resp.ok;
  } catch {
    return false;
  }
}

async function requireFirebaseAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  try {
    const verified = await verifyFirebaseIdToken(token);
    if (!verified) {
      res.status(401).json({ error: 'Invalid or expired Firebase ID token.' });
      return;
    }
    const allowed = await isAuthorizedFirebaseAdmin(verified);
    if (!allowed) {
      res.status(403).json({ error: 'Account is not authorized as an administrator.' });
      return;
    }
    next();
  } catch {
    res.status(401).json({ error: 'Unable to verify Firebase credentials.' });
  }
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

function detectImageExtFromBuffer(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf.subarray(0, 3).toString('ascii') === 'GIF') return 'gif';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'webp';
  }
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') return 'avif';
  return null;
}

// Authenticated admin image upload (strictly scoped to decorative | products | gallery | branding)
app.post('/api/admin/upload', requireFirebaseAdmin, (req, res) => {
  const scope = req.body?.scope as UploadScope;
  const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.toLowerCase() : '';
  const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';

  if (!UPLOAD_SCOPES.includes(scope)) {
    res.status(400).json({ error: 'Invalid upload scope.' });
    return;
  }

  const headerMimeMatch = dataBase64.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/i);
  const cleanedBase64 = dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  const buffer = Buffer.from(cleanedBase64, 'base64');
  if (buffer.length === 0 || buffer.length > 12 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be between 1 byte and 12 MB.' });
    return;
  }

  const detectedExt = detectImageExtFromBuffer(buffer);
  const declaredExt = MIME_TO_EXT[headerMimeMatch?.[1]?.toLowerCase() || mimeType];
  const ext = detectedExt ?? declaredExt;

  if (!ext || detectImageExtFromBuffer(buffer) !== ext) {
    res.status(400).json({ error: 'Unsupported or corrupted image file. Please use JPG, PNG, WebP, GIF, or AVIF.' });
    return;
  }

  const filename = `${crypto.randomUUID()}.${ext}`;
  const scopeDir = path.resolve(UPLOADS_DIR, scope);
  const destPath = path.resolve(scopeDir, filename);
  if (!destPath.startsWith(scopeDir + path.sep)) {
    res.status(400).json({ error: 'Invalid destination path.' });
    return;
  }

  fs.mkdirSync(scopeDir, { recursive: true });
  fs.writeFileSync(destPath, buffer);
  res.json({ url: `/uploads/${scope}/${filename}` });
});

app.delete('/api/admin/upload', requireFirebaseAdmin, (req, res) => {
  const url = typeof req.body?.url === 'string' ? req.body.url : '';
  const match = url.match(/^\/uploads\/(decorative|products|gallery|branding)\/([0-9a-zA-Z_-]+\.(jpg|jpeg|png|webp|gif|avif))$/i);
  if (!match) {
    res.status(400).json({ error: 'Invalid upload path.' });
    return;
  }
  const scope = match[1] as UploadScope;
  const filename = path.basename(match[2]);
  const scopeDir = path.resolve(UPLOADS_DIR, scope);
  const targetPath = path.resolve(scopeDir, filename);
  if (targetPath.startsWith(scopeDir + path.sep) && fs.existsSync(targetPath)) {
    try {
      fs.unlinkSync(targetPath);
    } catch {
      // Non-fatal
    }
  }
  res.json({ deleted: true });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/uploads/') || req.path.startsWith('/api/')) {
        res.status(404).end();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ruspee's server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
