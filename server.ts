import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  changeAdminPassword,
  checkAuthRateLimit,
  clearAuthFailures,
  getAuthStatus,
  recordAuthFailure,
  requireAdmin,
  setupInitialPassword,
  verifyLoginPassword,
  verifyToken,
} from './server/auth.ts';
import {
  DEFAULT_SITE_SETTINGS,
  UPLOADS_DIR,
  UPLOAD_SCOPES,
  db,
  deleteUploadedFileIfUnused,
  getFullSiteData,
  getMediaFile,
  getSiteSettings,
  listCategories,
  listDecorativeSlots,
  listGalleryImages,
  listProducts,
  saveMediaFile,
  saveSiteSettings,
  type UploadScope,
} from './server/db.ts';
import type { ProductPriceOption, SiteSettings } from './src/types.ts';

const PORT = 3000;
const app = express();

app.use(express.json({ limit: '25mb' }));

// Static serving for uploaded images with nosniff security header and SQLite fallback
app.use('/uploads', (_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  next();
});
app.use('/uploads', express.static(UPLOADS_DIR));
app.get('/uploads/:scope/:filename', (req, res) => {
  const scope = req.params.scope as UploadScope;
  const filename = path.basename(req.params.filename || '');
  if (!UPLOAD_SCOPES.includes(scope) || !/^[0-9a-zA-Z_-]+\.(jpg|jpeg|png|webp|gif|avif)$/i.test(filename)) {
    res.status(404).json({ error: 'Uploaded image not found.' });
    return;
  }

  const stored = getMediaFile(scope, filename);
  if (!stored) {
    res.status(404).json({ error: 'Uploaded image not found.' });
    return;
  }

  // Restore to disk cache safely if missing
  const scopeDir = path.resolve(UPLOADS_DIR, scope);
  const destPath = path.resolve(scopeDir, filename);
  if (destPath.startsWith(scopeDir + path.sep) && !fs.existsSync(destPath)) {
    try {
      fs.mkdirSync(scopeDir, { recursive: true });
      fs.writeFileSync(destPath, stored.data);
    } catch {
      // Non-fatal: still serve from SQLite buffer below
    }
  }

  res.setHeader('Content-Type', stored.mimeType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(stored.data);
});
app.use('/uploads', (_req, res) => {
  res.status(404).json({ error: 'Uploaded image not found.' });
});

function isSafeString(val: unknown, maxLen = 4000): val is string {
  return typeof val === 'string' && val.length <= maxLen;
}

function isValidImageUrl(val: unknown): val is string | null {
  if (val === null || val === '') return true;
  if (typeof val !== 'string') return false;
  return (
    val.startsWith('/uploads/decorative/') ||
    val.startsWith('/uploads/products/') ||
    val.startsWith('/uploads/gallery/') ||
    val.startsWith('/uploads/branding/') ||
    val.startsWith('/assets/')
  );
}

function isValidHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim());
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

function matchesImageMagicBytes(buf: Buffer, ext: string): boolean {
  return detectImageExtFromBuffer(buf) === ext;
}

// Public site payload
app.get('/api/site', (_req, res) => {
  res.json(getFullSiteData());
});

// Auth endpoints
app.get('/api/auth/status', (_req, res) => {
  res.json(getAuthStatus());
});

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};

function getClientIp(req: express.Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

app.post('/api/auth/setup', (req, res) => {
  const ip = getClientIp(req);
  const rate = checkAuthRateLimit(ip);
  if (!rate.allowed) {
    res.status(429).json({ error: `Too many attempts. Try again in ${rate.retryAfterSec} seconds.` });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const result = setupInitialPassword(password);
  if (!result.ok) {
    recordAuthFailure(ip);
    res.status(400).json({ error: result.error });
    return;
  }
  clearAuthFailures(ip);
  res.json({ token: result.token });
});

app.post('/api/auth/login', (req, res) => {
  const ip = getClientIp(req);
  const rate = checkAuthRateLimit(ip);
  if (!rate.allowed) {
    res.status(429).json({ error: `Too many failed login attempts. Try again in ${rate.retryAfterSec} seconds.` });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const result = verifyLoginPassword(password);
  if (!result.ok) {
    recordAuthFailure(ip);
    res.status(401).json({ error: result.error });
    return;
  }
  clearAuthFailures(ip);
  res.json({ token: result.token });
});

app.get('/api/auth/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ valid: false });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ valid: false });
    return;
  }
  res.json({ valid: true });
});

app.post('/api/auth/change-password', requireAdmin, (req, res) => {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const confirmNewPassword =
    typeof req.body?.confirmNewPassword === 'string' ? req.body.confirmNewPassword : undefined;
  const result = changeAdminPassword(currentPassword, newPassword, confirmNewPassword);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ token: result.token, message: 'Password updated successfully.' });
});

// Admin image upload (strictly scoped to decorative | products | gallery | branding)
app.post('/api/admin/upload', requireAdmin, (req, res) => {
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

  if (!ext || !matchesImageMagicBytes(buffer, ext)) {
    res.status(400).json({ error: 'Unsupported or corrupted image file. Please use JPG, PNG, WebP, GIF, or AVIF.' });
    return;
  }

  const filename = `${crypto.randomUUID()}.${ext}`;
  const canonicalMime = EXT_TO_MIME[ext] ?? 'image/jpeg';
  const scopeDir = path.resolve(UPLOADS_DIR, scope);
  const destPath = path.resolve(scopeDir, filename);
  if (!destPath.startsWith(scopeDir + path.sep)) {
    res.status(400).json({ error: 'Invalid destination path.' });
    return;
  }

  fs.mkdirSync(scopeDir, { recursive: true });
  fs.writeFileSync(destPath, buffer);
  saveMediaFile(filename, scope, canonicalMime, buffer);
  res.json({ url: `/uploads/${scope}/${filename}` });
});

// Admin settings & design update
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const incoming = req.body as Partial<SiteSettings>;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid settings payload.' });
    return;
  }

  const current = getSiteSettings();
  const nextLogoUrl =
    incoming.logoUrl === undefined
      ? current.logoUrl ?? null
      : incoming.logoUrl === ''
      ? ''
      : isValidImageUrl(incoming.logoUrl)
      ? incoming.logoUrl || null
      : current.logoUrl ?? null;

  const next: SiteSettings = {
    ...current,
    businessName: isSafeString(incoming.businessName, 120) ? incoming.businessName.trim() : current.businessName,
    logoUrl: nextLogoUrl,
    locationLine: isSafeString(incoming.locationLine, 200) ? incoming.locationLine.trim() : current.locationLine,
    address: isSafeString(incoming.address, 200) ? incoming.address.trim() : current.address,
    phone: isSafeString(incoming.phone, 50) ? incoming.phone.trim() : current.phone,
    instagramUrl:
      isSafeString(incoming.instagramUrl, 300) &&
      (incoming.instagramUrl.startsWith('https://') || incoming.instagramUrl.startsWith('http://'))
        ? incoming.instagramUrl.trim()
        : current.instagramUrl,
    priceRange: isSafeString(incoming.priceRange, 120) ? incoming.priceRange.trim() : current.priceRange,
    heroEyebrow: isSafeString(incoming.heroEyebrow, 120) ? incoming.heroEyebrow.trim() : current.heroEyebrow,
    heroTitle: isSafeString(incoming.heroTitle, 240) ? incoming.heroTitle.trim() : current.heroTitle,
    heroIntro: isSafeString(incoming.heroIntro, 1000) ? incoming.heroIntro.trim() : current.heroIntro,
    heroPrimaryButtonText: isSafeString(incoming.heroPrimaryButtonText, 80)
      ? incoming.heroPrimaryButtonText.trim()
      : current.heroPrimaryButtonText,
    heroSecondaryButtonText: isSafeString(incoming.heroSecondaryButtonText, 80)
      ? incoming.heroSecondaryButtonText.trim()
      : current.heroSecondaryButtonText,
    aboutHeading: isSafeString(incoming.aboutHeading, 200) ? incoming.aboutHeading.trim() : current.aboutHeading,
    aboutSubheading: isSafeString(incoming.aboutSubheading, 120) ? incoming.aboutSubheading.trim() : current.aboutSubheading,
    aboutText: isSafeString(incoming.aboutText, 4000) ? incoming.aboutText.trim() : current.aboutText,
    featuredHeading: isSafeString(incoming.featuredHeading, 200) ? incoming.featuredHeading.trim() : current.featuredHeading,
    featuredSubheading: isSafeString(incoming.featuredSubheading, 120) ? incoming.featuredSubheading.trim() : current.featuredSubheading,
    featuredButtonText: isSafeString(incoming.featuredButtonText, 80) ? incoming.featuredButtonText.trim() : current.featuredButtonText,
    reviewsHeading: isSafeString(incoming.reviewsHeading, 200) ? incoming.reviewsHeading.trim() : current.reviewsHeading,
    reviewsSubheading: isSafeString(incoming.reviewsSubheading, 120) ? incoming.reviewsSubheading.trim() : current.reviewsSubheading,
    galleryHeading: isSafeString(incoming.galleryHeading, 200) ? incoming.galleryHeading.trim() : current.galleryHeading,
    gallerySubheading: isSafeString(incoming.gallerySubheading, 120) ? incoming.gallerySubheading.trim() : current.gallerySubheading,
    fullMenuHeading: isSafeString(incoming.fullMenuHeading, 200) ? incoming.fullMenuHeading.trim() : current.fullMenuHeading,
    fullMenuSubheading: isSafeString(incoming.fullMenuSubheading, 240) ? incoming.fullMenuSubheading.trim() : current.fullMenuSubheading,
    fullMenuBackText: isSafeString(incoming.fullMenuBackText, 80) ? incoming.fullMenuBackText.trim() : current.fullMenuBackText,
    footerTagline: isSafeString(incoming.footerTagline, 400) ? incoming.footerTagline.trim() : current.footerTagline,
    openingHours: Array.isArray(incoming.openingHours) && incoming.openingHours.length === 7 ? incoming.openingHours : current.openingHours,
    featureGroups: Array.isArray(incoming.featureGroups) ? incoming.featureGroups : current.featureGroups,
    reviewHighlights: Array.isArray(incoming.reviewHighlights) ? incoming.reviewHighlights : current.reviewHighlights,
    sectionVisibility: incoming.sectionVisibility ? { ...current.sectionVisibility, ...incoming.sectionVisibility } : current.sectionVisibility,
    sectionOrder: Array.isArray(incoming.sectionOrder) ? incoming.sectionOrder : current.sectionOrder,
    colors: { ...current.colors },
    localizedContent: incoming.localizedContent
      ? {
          fr: { ...(current.localizedContent?.fr ?? {}), ...(incoming.localizedContent.fr ?? {}) },
          ar: { ...(current.localizedContent?.ar ?? {}), ...(incoming.localizedContent.ar ?? {}) },
        }
      : current.localizedContent,
  };

  if (incoming.colors) {
    const keys = ['hero', 'about', 'featured', 'gallery', 'fullMenu', 'footer'] as const;
    for (const k of keys) {
      const c = incoming.colors[k];
      if (!c) continue;
      next.colors[k] = {
        bg: isValidHexColor(c.bg) ? c.bg.trim() : current.colors[k].bg,
        text: isValidHexColor(c.text) ? c.text.trim() : current.colors[k].text,
        accent: isValidHexColor(c.accent) ? c.accent.trim() : current.colors[k].accent,
        buttonBg: isValidHexColor(c.buttonBg) ? c.buttonBg.trim() : current.colors[k].buttonBg,
        buttonText: isValidHexColor(c.buttonText) ? c.buttonText.trim() : current.colors[k].buttonText,
        cardBg: isValidHexColor(c.cardBg) ? c.cardBg.trim() : current.colors[k].cardBg,
        border: isValidHexColor(c.border) ? c.border.trim() : current.colors[k].border,
      };
    }
  }

  const saved = saveSiteSettings(next);
  if (current.logoUrl && current.logoUrl !== saved.logoUrl) {
    deleteUploadedFileIfUnused(current.logoUrl, 'branding');
  }
  res.json({ settings: saved, defaults: DEFAULT_SITE_SETTINGS });
});

// Decorative image slot management (System A)
app.post('/api/admin/decorative', requireAdmin, (req, res) => {
  const section = req.body?.section;
  const label = isSafeString(req.body?.label, 120) ? req.body.label.trim() : 'Additional Decorative Slot';
  const caption = isSafeString(req.body?.caption, 240) ? req.body.caption.trim() : '';
  const imageUrl = isValidImageUrl(req.body?.imageUrl) ? (req.body?.imageUrl || null) : null;

  if (!['hero', 'about', 'gallery', 'extra'].includes(section)) {
    res.status(400).json({ error: 'Invalid section for decorative slot.' });
    return;
  }

  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM decorative_slots').get() as { m: number }).m;
  const id = `slot_${crypto.randomUUID()}`;
  const slotKey = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  db.prepare(
    'INSERT INTO decorative_slots (id, slot_key, section, label, image_url, caption, is_core, sort_order) VALUES (?, ?, ?, ?, ?, ?, 0, ?)'
  ).run(id, slotKey, section, label, imageUrl, caption, maxOrder + 1);

  res.json({ decorativeSlots: listDecorativeSlots() });
});

app.put('/api/admin/decorative/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const existing = db.prepare('SELECT id, image_url, section, label, caption FROM decorative_slots WHERE id = ?').get(id) as
    | { id: string; image_url: string | null; section: string; label: string; caption: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Decorative slot not found.' });
    return;
  }

  const nextLabel = isSafeString(req.body?.label, 120) ? req.body.label.trim() : existing.label;
  const nextCaption = isSafeString(req.body?.caption, 240) ? req.body.caption.trim() : existing.caption;
  const nextImageUrl =
    req.body?.imageUrl === undefined
      ? existing.image_url
      : isValidImageUrl(req.body.imageUrl)
      ? req.body.imageUrl || null
      : existing.image_url;

  db.prepare('UPDATE decorative_slots SET label = ?, caption = ?, image_url = ? WHERE id = ?').run(
    nextLabel,
    nextCaption,
    nextImageUrl,
    id
  );

  if (existing.image_url && existing.image_url !== nextImageUrl) {
    deleteUploadedFileIfUnused(existing.image_url, 'decorative');
  }

  res.json({ decorativeSlots: listDecorativeSlots() });
});

app.delete('/api/admin/decorative/gallery/all', requireAdmin, (_req, res) => {
  const gallerySlots = db
    .prepare("SELECT id, image_url FROM decorative_slots WHERE section = 'gallery'")
    .all() as Array<{ id: string; image_url: string | null }>;

  db.prepare("UPDATE decorative_slots SET image_url = NULL, caption = '' WHERE section = 'gallery'").run();
  for (const slot of gallerySlots) {
    deleteUploadedFileIfUnused(slot.image_url, 'decorative');
  }
  res.json({ decorativeSlots: listDecorativeSlots() });
});

app.delete('/api/admin/decorative/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const existing = db.prepare('SELECT id, image_url, is_core FROM decorative_slots WHERE id = ?').get(id) as
    | { id: string; image_url: string | null; is_core: number }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Decorative slot not found.' });
    return;
  }

  const removeSlot = req.query.removeSlot === 'true';
  if (!existing.is_core && removeSlot) {
    db.prepare('DELETE FROM decorative_slots WHERE id = ?').run(id);
  } else {
    db.prepare("UPDATE decorative_slots SET image_url = NULL, caption = '' WHERE id = ?").run(id);
  }

  deleteUploadedFileIfUnused(existing.image_url, 'decorative');
  res.json({ decorativeSlots: listDecorativeSlots() });
});

// Categories management (System B)
app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const name = isSafeString(req.body?.name, 120) ? req.body.name.trim() : '';
  const description = isSafeString(req.body?.description, 300) ? req.body.description.trim() : '';
  if (!name) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM menu_categories').get() as { m: number }).m;
  const id = `cat_${crypto.randomUUID()}`;
  db.prepare('INSERT INTO menu_categories (id, name, description, sort_order) VALUES (?, ?, ?, ?)').run(
    id,
    name,
    description,
    maxOrder + 1
  );
  res.json({ categories: listCategories() });
});

app.put('/api/admin/categories/reorder', requireAdmin, (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? (req.body.orderedIds as string[]) : [];
  const stmt = db.prepare('UPDATE menu_categories SET sort_order = ? WHERE id = ?');
  orderedIds.forEach((id, idx) => {
    if (typeof id === 'string') stmt.run(idx + 1, id);
  });
  res.json({ categories: listCategories() });
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const existing = db.prepare('SELECT id, name, description FROM menu_categories WHERE id = ?').get(id) as
    | { id: string; name: string; description: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  const name = isSafeString(req.body?.name, 120) && req.body.name.trim() ? req.body.name.trim() : existing.name;
  const description = isSafeString(req.body?.description, 300) ? req.body.description.trim() : existing.description;
  db.prepare('UPDATE menu_categories SET name = ?, description = ? WHERE id = ?').run(name, description, id);
  res.json({ categories: listCategories() });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const prods = db.prepare('SELECT image_url FROM menu_products WHERE category_id = ?').all(id) as Array<{ image_url: string | null }>;
  db.prepare('DELETE FROM menu_categories WHERE id = ?').run(id);
  for (const p of prods) {
    deleteUploadedFileIfUnused(p.image_url, 'products');
  }
  res.json({ categories: listCategories(), products: listProducts() });
});

// Products management (System B)
function sanitizePrices(raw: unknown): ProductPriceOption[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const obj = item as { label?: unknown; priceDzd?: unknown; note?: unknown };
      const label = isSafeString(obj.label, 80) ? obj.label.trim() : '';
      const priceNum =
        obj.priceDzd === null || obj.priceDzd === '' || obj.priceDzd === undefined
          ? null
          : Number.isFinite(Number(obj.priceDzd))
          ? Math.max(0, Math.round(Number(obj.priceDzd)))
          : null;
      const note = isSafeString(obj.note, 80) ? obj.note.trim() : undefined;
      return note ? { label, priceDzd: priceNum, note } : { label, priceDzd: priceNum };
    })
    .filter((p) => p.label.length > 0 || p.priceDzd !== null);
}

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const categoryId = isSafeString(req.body?.categoryId, 100) ? req.body.categoryId : '';
  const name = isSafeString(req.body?.name, 160) ? req.body.name.trim() : '';
  if (!categoryId || !name) {
    res.status(400).json({ error: 'Category and product name are required.' });
    return;
  }
  const catExists = db.prepare('SELECT id FROM menu_categories WHERE id = ?').get(categoryId);
  if (!catExists) {
    res.status(400).json({ error: 'Selected category does not exist.' });
    return;
  }

  const subcategory = isSafeString(req.body?.subcategory, 120) ? req.body.subcategory.trim() : '';
  const description = isSafeString(req.body?.description, 600) ? req.body.description.trim() : '';
  const optionsNote = isSafeString(req.body?.optionsNote, 240) ? req.body.optionsNote.trim() : '';
  const prices = sanitizePrices(req.body?.prices);
  const imageUrl = isValidImageUrl(req.body?.imageUrl) ? req.body?.imageUrl || null : null;
  const featured = Boolean(req.body?.featured);

  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM menu_products').get() as { m: number }).m;
  const id = `prod_${crypto.randomUUID()}`;

  db.prepare(
    'INSERT INTO menu_products (id, category_id, subcategory, name, description, options_note, prices_json, image_url, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, categoryId, subcategory, name, description, optionsNote, JSON.stringify(prices), imageUrl, featured ? 1 : 0, maxOrder + 1);

  res.json({ products: listProducts() });
});

app.put('/api/admin/products/reorder', requireAdmin, (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? (req.body.orderedIds as string[]) : [];
  const stmt = db.prepare('UPDATE menu_products SET sort_order = ? WHERE id = ?');
  orderedIds.forEach((id, idx) => {
    if (typeof id === 'string') stmt.run(idx + 1, id);
  });
  res.json({ products: listProducts() });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const existing = db
    .prepare(
      'SELECT id, category_id, subcategory, name, description, options_note, prices_json, image_url, featured FROM menu_products WHERE id = ?'
    )
    .get(id) as
    | {
        id: string;
        category_id: string;
        subcategory: string;
        name: string;
        description: string;
        options_note: string;
        prices_json: string;
        image_url: string | null;
        featured: number;
      }
    | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const nextCategoryId = isSafeString(req.body?.categoryId, 100) ? req.body.categoryId : existing.category_id;
  if (nextCategoryId !== existing.category_id) {
    const catExists = db.prepare('SELECT id FROM menu_categories WHERE id = ?').get(nextCategoryId);
    if (!catExists) {
      res.status(400).json({ error: 'Selected category does not exist.' });
      return;
    }
  }
  const nextSubcategory = isSafeString(req.body?.subcategory, 120) ? req.body.subcategory.trim() : existing.subcategory;
  const nextName = isSafeString(req.body?.name, 160) && req.body.name.trim() ? req.body.name.trim() : existing.name;
  const nextDescription = isSafeString(req.body?.description, 600) ? req.body.description.trim() : existing.description;
  const nextOptionsNote = isSafeString(req.body?.optionsNote, 240) ? req.body.optionsNote.trim() : existing.options_note;
  const nextPricesJson = req.body?.prices !== undefined ? JSON.stringify(sanitizePrices(req.body.prices)) : existing.prices_json;
  const nextFeatured = req.body?.featured !== undefined ? (req.body.featured ? 1 : 0) : existing.featured;
  const nextImageUrl =
    req.body?.imageUrl === undefined
      ? existing.image_url
      : isValidImageUrl(req.body.imageUrl)
      ? req.body.imageUrl || null
      : existing.image_url;

  db.prepare(
    'UPDATE menu_products SET category_id = ?, subcategory = ?, name = ?, description = ?, options_note = ?, prices_json = ?, image_url = ?, featured = ? WHERE id = ?'
  ).run(nextCategoryId, nextSubcategory, nextName, nextDescription, nextOptionsNote, nextPricesJson, nextImageUrl, nextFeatured, id);

  if (existing.image_url && existing.image_url !== nextImageUrl) {
    deleteUploadedFileIfUnused(existing.image_url, 'products');
  }

  res.json({ products: listProducts() });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const existing = db.prepare('SELECT image_url FROM menu_products WHERE id = ?').get(id) as
    | { image_url: string | null }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  db.prepare('DELETE FROM menu_products WHERE id = ?').run(id);
  deleteUploadedFileIfUnused(existing.image_url, 'products');
  res.json({ products: listProducts() });
});

// Additional Gallery management (System C)
app.post('/api/admin/gallery', requireAdmin, (req, res) => {
  const imageUrl = isValidImageUrl(req.body?.imageUrl) ? req.body?.imageUrl : null;
  if (!imageUrl || !imageUrl.startsWith('/uploads/gallery/')) {
    res.status(400).json({ error: 'Valid gallery image URL is required.' });
    return;
  }
  const caption = isSafeString(req.body?.caption, 240) ? req.body.caption.trim() : '';
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM gallery_images').get() as { m: number }).m;
  const id = `gal_${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  db.prepare('INSERT INTO gallery_images (id, image_url, caption, sort_order, created_at) VALUES (?, ?, ?, ?, ?)').run(
    id,
    imageUrl,
    caption,
    maxOrder + 1,
    now
  );
  res.json({ galleryImages: listGalleryImages() });
});

app.put('/api/admin/gallery/reorder', requireAdmin, (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? (req.body.orderedIds as string[]) : [];
  const stmt = db.prepare('UPDATE gallery_images SET sort_order = ? WHERE id = ?');
  orderedIds.forEach((id, idx) => {
    if (typeof id === 'string') stmt.run(idx + 1, id);
  });
  res.json({ galleryImages: listGalleryImages() });
});

app.put('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const existing = db.prepare('SELECT id, image_url, caption FROM gallery_images WHERE id = ?').get(id) as
    | { id: string; image_url: string; caption: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Gallery photo not found.' });
    return;
  }

  const nextCaption = isSafeString(req.body?.caption, 240) ? req.body.caption.trim() : existing.caption;
  const nextImageUrl =
    req.body?.imageUrl && isValidImageUrl(req.body.imageUrl) && req.body.imageUrl.startsWith('/uploads/gallery/')
      ? req.body.imageUrl
      : existing.image_url;

  db.prepare('UPDATE gallery_images SET image_url = ?, caption = ? WHERE id = ?').run(nextImageUrl, nextCaption, id);
  if (existing.image_url !== nextImageUrl) {
    deleteUploadedFileIfUnused(existing.image_url, 'gallery');
  }
  res.json({ galleryImages: listGalleryImages() });
});

app.delete('/api/admin/gallery/all', requireAdmin, (_req, res) => {
  const items = db.prepare('SELECT image_url FROM gallery_images').all() as Array<{ image_url: string }>;
  db.prepare('DELETE FROM gallery_images').run();
  for (const item of items) {
    deleteUploadedFileIfUnused(item.image_url, 'gallery');
  }
  res.json({ galleryImages: listGalleryImages() });
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const existing = db.prepare('SELECT image_url FROM gallery_images WHERE id = ?').get(id) as { image_url: string } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Gallery photo not found.' });
    return;
  }
  db.prepare('DELETE FROM gallery_images WHERE id = ?').run(id);
  deleteUploadedFileIfUnused(existing.image_url, 'gallery');
  res.json({ galleryImages: listGalleryImages() });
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
