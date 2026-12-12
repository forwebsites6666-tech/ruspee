import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  changeAdminPassword,
  checkAuthRateLimit,
  clearAuthRateLimit,
  getAuthStatus,
  loginWithAdminPassword,
  requireAdminAuth,
  setupInitialAdminPassword,
  verifySessionToken,
} from './server/auth.ts';
import {
  addCategory,
  addDecorativeSlot,
  addGalleryImage,
  addProduct,
  clearDecorativeGallery,
  clearGalleryImages,
  deleteCategory,
  deleteDecorativeSlot,
  deleteGalleryImage,
  deleteProduct,
  getLegacyMediaFile,
  getSiteData,
  reorderCategories,
  reorderGalleryImages,
  reorderProducts,
  updateCategory,
  updateDecorativeSlot,
  updateGalleryImage,
  updateProduct,
  updateSiteSettings,
} from './server/db.ts';
import type { DecorativeSlotSection } from './src/types.ts';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const UPLOAD_SCOPES = ['decorative', 'products', 'gallery', 'branding'] as const;
type UploadScope = (typeof UPLOAD_SCOPES)[number];

fs.mkdirSync(DATA_DIR, { recursive: true });
for (const scope of UPLOAD_SCOPES) {
  fs.mkdirSync(path.join(UPLOADS_DIR, scope), { recursive: true });
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '25mb' }));

// --- Live Cross-Device Updates (SSE) ---
const sseClients = new Set<express.Response>();

function broadcastSiteUpdate(reason: string): void {
  const payload = JSON.stringify({ reason, ts: Date.now() });
  for (const client of sseClients) {
    try {
      client.write(`event: site-updated\ndata: ${payload}\n\n`);
    } catch {
      sseClients.delete(client);
    }
  }
}

setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': ping\n\n');
    } catch {
      sseClients.delete(client);
    }
  }
}, 25000).unref();

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

  sseClients.add(res);
  req.on('close', () => {
    sseClients.delete(res);
  });
});

// --- Static Uploads (with nosniff + legacy SQLite media_files fallback) ---
app.use('/uploads', (_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  next();
});
app.use('/uploads', express.static(UPLOADS_DIR));
app.get('/uploads/:scope/:filename', (req, res) => {
  const { scope, filename } = req.params;
  if (!UPLOAD_SCOPES.includes(scope as UploadScope) || !/^[0-9a-zA-Z_.-]+$/.test(filename)) {
    res.status(404).json({ error: 'Uploaded image not found.' });
    return;
  }
  const legacy = getLegacyMediaFile(scope, filename);
  if (!legacy) {
    res.status(404).json({ error: 'Uploaded image not found.' });
    return;
  }
  res.setHeader('Content-Type', legacy.mimeType);
  res.send(legacy.data);
});

function removeLocalUploadFile(url: string | null | undefined): void {
  if (!url || !url.startsWith('/uploads/')) return;
  const match = url.match(/^\/uploads\/(decorative|products|gallery|branding)\/([0-9a-zA-Z_-]+\.(jpg|jpeg|png|webp|gif|avif))$/i);
  if (!match) return;
  const scope = match[1] as UploadScope;
  const filename = path.basename(match[2]);
  const scopeDir = path.resolve(UPLOADS_DIR, scope);
  const targetPath = path.resolve(scopeDir, filename);
  if (targetPath.startsWith(scopeDir + path.sep) && fs.existsSync(targetPath)) {
    try {
      fs.unlinkSync(targetPath);
    } catch {
      // Non-fatal cleanup
    }
  }
}

// --- Public Site Payload ---
app.get('/api/site', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json(getSiteData());
});

// --- Password-Only Admin Authentication ---
app.get('/api/admin/auth/status', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const status = getAuthStatus();
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';
  const authenticated = token ? verifySessionToken(token) : false;
  res.json({
    configured: status.configured,
    envManaged: status.envManaged,
    authenticated,
  });
});

app.post('/api/admin/auth/setup', (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (!checkAuthRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
    return;
  }
  try {
    const result = setupInitialAdminPassword(req.body?.password);
    clearAuthRateLimit(clientIp);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to set admin password.' });
  }
});

app.post('/api/admin/login', (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (!checkAuthRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes and try again.' });
    return;
  }
  try {
    const result = loginWithAdminPassword(req.body?.password);
    clearAuthRateLimit(clientIp);
    res.json(result);
  } catch (err) {
    res.status(401).json({ error: err instanceof Error ? err.message : 'Incorrect password.' });
  }
});

app.post('/api/admin/auth/change-password', requireAdminAuth, (req, res) => {
  try {
    const result = changeAdminPassword(req.body?.currentPassword, req.body?.newPassword);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to change password.' });
  }
});

// --- Admin Settings & Theme ---
app.put('/api/admin/settings', requireAdminAuth, (req, res) => {
  try {
    const { settings, removedUploadUrl } = updateSiteSettings(req.body ?? {});
    removeLocalUploadFile(removedUploadUrl);
    broadcastSiteUpdate('settings');
    res.json(settings);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to save settings.' });
  }
});

// --- Decorative Slots ---
app.post('/api/admin/decorative-slots', requireAdminAuth, (req, res) => {
  try {
    const slots = addDecorativeSlot(req.body?.section as DecorativeSlotSection, req.body?.label);
    broadcastSiteUpdate('decorative');
    res.json(slots);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to add decorative slot.' });
  }
});

app.put('/api/admin/decorative-slots/:id', requireAdminAuth, (req, res) => {
  try {
    const { slots, removedUploadUrl } = updateDecorativeSlot(req.params.id, req.body ?? {});
    removeLocalUploadFile(removedUploadUrl);
    broadcastSiteUpdate('decorative');
    res.json(slots);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update decorative slot.' });
  }
});

app.delete('/api/admin/decorative-slots/:id', requireAdminAuth, (req, res) => {
  try {
    const removeSlot = req.query.removeSlot === 'true';
    const { slots, removedUploadUrl } = deleteDecorativeSlot(req.params.id, removeSlot);
    removeLocalUploadFile(removedUploadUrl);
    broadcastSiteUpdate('decorative');
    res.json(slots);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to delete decorative slot.' });
  }
});

app.post('/api/admin/decorative-slots/clear-gallery', requireAdminAuth, (_req, res) => {
  try {
    const { slots, removedUploadUrls } = clearDecorativeGallery();
    removedUploadUrls.forEach(removeLocalUploadFile);
    broadcastSiteUpdate('decorative');
    res.json(slots);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to clear decorative gallery.' });
  }
});

// --- Menu Categories ---
app.post('/api/admin/categories', requireAdminAuth, (req, res) => {
  try {
    const categories = addCategory(req.body?.name, req.body?.description ?? '');
    broadcastSiteUpdate('categories');
    res.json(categories);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to add category.' });
  }
});

app.put('/api/admin/categories/:id', requireAdminAuth, (req, res) => {
  try {
    const categories = updateCategory(req.params.id, req.body?.name, req.body?.description ?? '');
    broadcastSiteUpdate('categories');
    res.json(categories);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdminAuth, (req, res) => {
  try {
    const { categories, products, removedUploadUrls } = deleteCategory(req.params.id);
    removedUploadUrls.forEach(removeLocalUploadFile);
    broadcastSiteUpdate('categories');
    res.json({ categories, products });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to delete category.' });
  }
});

app.post('/api/admin/categories/reorder', requireAdminAuth, (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
    const categories = reorderCategories(orderedIds);
    broadcastSiteUpdate('categories');
    res.json(categories);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to reorder categories.' });
  }
});

// --- Menu Products ---
app.post('/api/admin/products', requireAdminAuth, (req, res) => {
  try {
    const products = addProduct(req.body ?? {});
    broadcastSiteUpdate('products');
    res.json(products);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to add product.' });
  }
});

app.put('/api/admin/products/:id', requireAdminAuth, (req, res) => {
  try {
    const { products, removedUploadUrl } = updateProduct(req.params.id, req.body ?? {});
    removeLocalUploadFile(removedUploadUrl);
    broadcastSiteUpdate('products');
    res.json(products);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdminAuth, (req, res) => {
  try {
    const { products, removedUploadUrl } = deleteProduct(req.params.id);
    removeLocalUploadFile(removedUploadUrl);
    broadcastSiteUpdate('products');
    res.json(products);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to delete product.' });
  }
});

app.post('/api/admin/products/reorder', requireAdminAuth, (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
    const products = reorderProducts(orderedIds);
    broadcastSiteUpdate('products');
    res.json(products);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to reorder products.' });
  }
});

// --- Additional Gallery Images ---
app.post('/api/admin/gallery', requireAdminAuth, (req, res) => {
  try {
    const images = addGalleryImage(req.body?.imageUrl, req.body?.caption ?? '');
    broadcastSiteUpdate('gallery');
    res.json(images);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to add gallery photo.' });
  }
});

app.put('/api/admin/gallery/:id', requireAdminAuth, (req, res) => {
  try {
    const { images, removedUploadUrl } = updateGalleryImage(req.params.id, req.body ?? {});
    removeLocalUploadFile(removedUploadUrl);
    broadcastSiteUpdate('gallery');
    res.json(images);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update gallery photo.' });
  }
});

app.delete('/api/admin/gallery/:id', requireAdminAuth, (req, res) => {
  try {
    const { images, removedUploadUrl } = deleteGalleryImage(req.params.id);
    removeLocalUploadFile(removedUploadUrl);
    broadcastSiteUpdate('gallery');
    res.json(images);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to delete gallery photo.' });
  }
});

app.delete('/api/admin/gallery', requireAdminAuth, (_req, res) => {
  try {
    const { images, removedUploadUrls } = clearGalleryImages();
    removedUploadUrls.forEach(removeLocalUploadFile);
    broadcastSiteUpdate('gallery');
    res.json(images);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to clear gallery.' });
  }
});

app.post('/api/admin/gallery/reorder', requireAdminAuth, (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
    const images = reorderGalleryImages(orderedIds);
    broadcastSiteUpdate('gallery');
    res.json(images);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to reorder gallery.' });
  }
});

// --- Scoped Image Upload ---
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

app.post('/api/admin/upload', requireAdminAuth, (req, res) => {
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

app.delete('/api/admin/upload', requireAdminAuth, (req, res) => {
  const url = typeof req.body?.url === 'string' ? req.body.url : '';
  if (!/^\/uploads\/(decorative|products|gallery|branding)\/[0-9a-zA-Z_-]+\.(jpg|jpeg|png|webp|gif|avif)$/i.test(url)) {
    res.status(400).json({ error: 'Invalid upload path.' });
    return;
  }
  removeLocalUploadFile(url);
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
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      if (req.path.startsWith('/uploads/') || req.path.startsWith('/api/')) {
        res.status(404).end();
        return;
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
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
