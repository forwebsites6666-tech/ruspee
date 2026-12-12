import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_DECORATIVE_SLOTS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
} from '../src/data/defaultSiteData.ts';
import type {
  DecorativeSlot,
  DecorativeSlotSection,
  GalleryImage,
  LocalizedSiteContent,
  MenuCategory,
  MenuProduct,
  ProductPriceOption,
  ReorderableHomeSection,
  SectionColors,
  SectionKey,
  SiteData,
  SiteSettings,
  ThemeColorsMap,
} from '../src/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'ruspees.db');
fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    json_data TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS decorative_slots (
    id TEXT PRIMARY KEY,
    slot_key TEXT UNIQUE NOT NULL,
    section TEXT NOT NULL,
    label TEXT NOT NULL,
    image_url TEXT,
    caption TEXT NOT NULL DEFAULT '',
    is_core INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS menu_categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS menu_products (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    subcategory TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    options_note TEXT NOT NULL DEFAULT '',
    prices_json TEXT NOT NULL,
    image_url TEXT,
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES menu_categories(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS gallery_images (
    id TEXT PRIMARY KEY,
    image_url TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT,
    salt TEXT,
    pwd_version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS media_files (
    filename TEXT PRIMARY KEY,
    scope TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    data BLOB NOT NULL,
    created_at TEXT NOT NULL
  );
`);

function seedDefaultsIfEmpty(): void {
  const now = new Date().toISOString();

  const settingsCount = db.prepare('SELECT COUNT(*) AS count FROM site_settings').get() as { count: number };
  if (settingsCount.count === 0) {
    db.prepare('INSERT INTO site_settings (id, json_data, updated_at) VALUES (1, ?, ?)').run(
      JSON.stringify(DEFAULT_SITE_SETTINGS),
      now
    );
  }

  const slotCount = db.prepare('SELECT COUNT(*) AS count FROM decorative_slots').get() as { count: number };
  if (slotCount.count === 0) {
    const insertSlot = db.prepare(
      'INSERT INTO decorative_slots (id, slot_key, section, label, image_url, caption, is_core, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const s of DEFAULT_DECORATIVE_SLOTS) {
      insertSlot.run(s.id, s.slotKey, s.section, s.label, s.imageUrl, s.caption, s.isCore ? 1 : 0, s.sortOrder);
    }
  }

  const catCount = db.prepare('SELECT COUNT(*) AS count FROM menu_categories').get() as { count: number };
  if (catCount.count === 0) {
    const insertCat = db.prepare(
      'INSERT INTO menu_categories (id, name, description, sort_order) VALUES (?, ?, ?, ?)'
    );
    for (const c of DEFAULT_CATEGORIES) {
      insertCat.run(c.id, c.name, c.description, c.sortOrder);
    }
  }

  const prodCount = db.prepare('SELECT COUNT(*) AS count FROM menu_products').get() as { count: number };
  if (prodCount.count === 0) {
    const insertProd = db.prepare(
      'INSERT INTO menu_products (id, category_id, subcategory, name, description, options_note, prices_json, image_url, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const p of DEFAULT_PRODUCTS) {
      insertProd.run(
        p.id,
        p.categoryId,
        p.subcategory,
        p.name,
        p.description,
        p.optionsNote,
        JSON.stringify(p.prices),
        p.imageUrl,
        p.featured ? 1 : 0,
        p.sortOrder
      );
    }
  }

  const authCount = db.prepare('SELECT COUNT(*) AS count FROM admin_auth').get() as { count: number };
  if (authCount.count === 0) {
    db.prepare(
      'INSERT INTO admin_auth (id, password_hash, salt, pwd_version, updated_at) VALUES (1, NULL, NULL, 1, ?)'
    ).run(now);
  }
}

seedDefaultsIfEmpty();

const SECTION_KEYS: SectionKey[] = ['hero', 'about', 'featured', 'gallery', 'fullMenu', 'footer'];
const REORDERABLE_SECTIONS: ReorderableHomeSection[] = [
  'about',
  'features',
  'featured',
  'reviews',
  'gallery',
];
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback.slice(0, maxLen);
  return val.trim().slice(0, maxLen);
}

export function isValidImageUrl(val: unknown): val is string | null {
  if (val === null || val === '' || val === undefined) return true;
  if (typeof val !== 'string' || val.length > 500) return false;
  return (
    val.startsWith('/uploads/decorative/') ||
    val.startsWith('/uploads/products/') ||
    val.startsWith('/uploads/gallery/') ||
    val.startsWith('/uploads/branding/') ||
    val.startsWith('/assets/') ||
    val.startsWith('https://')
  );
}

function sanitizePrices(raw: unknown): ProductPriceOption[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object')
    .slice(0, 20)
    .map((item) => {
      const obj = item as { label?: unknown; priceDzd?: unknown; note?: unknown };
      const label = clampStr(obj.label, 80);
      const priceNum =
        obj.priceDzd === null || obj.priceDzd === '' || obj.priceDzd === undefined
          ? null
          : Number.isFinite(Number(obj.priceDzd))
          ? Math.max(0, Math.round(Number(obj.priceDzd)))
          : null;
      const note = clampStr(obj.note, 80);
      return note ? { label, priceDzd: priceNum, note } : { label, priceDzd: priceNum };
    })
    .filter((p) => p.label.length > 0 || p.priceDzd !== null);
}

function sanitizeColors(raw: unknown, fallback: ThemeColorsMap): ThemeColorsMap {
  const incoming = (raw && typeof raw === 'object' ? raw : {}) as Partial<ThemeColorsMap>;
  const result = {} as ThemeColorsMap;
  for (const key of SECTION_KEYS) {
    const src = (incoming[key] && typeof incoming[key] === 'object' ? incoming[key] : {}) as Partial<SectionColors>;
    const fb = fallback[key];
    result[key] = {
      bg: typeof src.bg === 'string' && HEX_COLOR_RE.test(src.bg.trim()) ? src.bg.trim().toUpperCase() : fb.bg,
      text: typeof src.text === 'string' && HEX_COLOR_RE.test(src.text.trim()) ? src.text.trim().toUpperCase() : fb.text,
      accent: typeof src.accent === 'string' && HEX_COLOR_RE.test(src.accent.trim()) ? src.accent.trim().toUpperCase() : fb.accent,
      buttonBg: typeof src.buttonBg === 'string' && HEX_COLOR_RE.test(src.buttonBg.trim()) ? src.buttonBg.trim().toUpperCase() : fb.buttonBg,
      buttonText: typeof src.buttonText === 'string' && HEX_COLOR_RE.test(src.buttonText.trim()) ? src.buttonText.trim().toUpperCase() : fb.buttonText,
      cardBg: typeof src.cardBg === 'string' && HEX_COLOR_RE.test(src.cardBg.trim()) ? src.cardBg.trim().toUpperCase() : fb.cardBg,
      border: typeof src.border === 'string' && HEX_COLOR_RE.test(src.border.trim()) ? src.border.trim().toUpperCase() : fb.border,
    };
  }
  return result;
}

function sanitizeLocalizedBlock(raw: unknown): Partial<LocalizedSiteContent> {
  if (!raw || typeof raw !== 'object') return {};
  const src = raw as Record<string, unknown>;
  const out: Partial<LocalizedSiteContent> = {};
  const limits: Array<[keyof LocalizedSiteContent, number]> = [
    ['heroEyebrow', 120],
    ['heroTitle', 240],
    ['heroIntro', 1000],
    ['heroPrimaryButtonText', 80],
    ['heroSecondaryButtonText', 80],
    ['aboutHeading', 200],
    ['aboutSubheading', 120],
    ['aboutText', 4000],
    ['featuredHeading', 200],
    ['featuredSubheading', 120],
    ['featuredButtonText', 80],
    ['reviewsHeading', 200],
    ['reviewsSubheading', 120],
    ['galleryHeading', 200],
    ['gallerySubheading', 120],
    ['fullMenuHeading', 200],
    ['fullMenuSubheading', 240],
    ['fullMenuBackText', 80],
    ['footerTagline', 400],
    ['priceRange', 120],
  ];
  for (const [k, maxLen] of limits) {
    if (typeof src[k] === 'string') {
      out[k] = src[k].trim().slice(0, maxLen);
    }
  }
  return out;
}

export function normalizeSiteSettings(incoming: Partial<SiteSettings>, base: SiteSettings): SiteSettings {
  const logoCandidate =
    incoming.logoUrl === undefined
      ? base.logoUrl ?? null
      : incoming.logoUrl === ''
      ? ''
      : isValidImageUrl(incoming.logoUrl)
      ? incoming.logoUrl || null
      : base.logoUrl ?? null;

  const rawVisibility =
    incoming.sectionVisibility && typeof incoming.sectionVisibility === 'object'
      ? { ...base.sectionVisibility, ...incoming.sectionVisibility }
      : { ...base.sectionVisibility };

  const sectionVisibility = {
    about: Boolean(rawVisibility.about),
    features: Boolean(rawVisibility.features),
    featured: Boolean(rawVisibility.featured),
    reviews: Boolean(rawVisibility.reviews),
    gallery: Boolean(rawVisibility.gallery),
  };

  const sectionOrder = Array.isArray(incoming.sectionOrder)
    ? incoming.sectionOrder
        .filter((s): s is ReorderableHomeSection => REORDERABLE_SECTIONS.includes(s))
        .slice(0, 5)
    : [...base.sectionOrder];

  const openingHours =
    Array.isArray(incoming.openingHours) && incoming.openingHours.length === 7
      ? incoming.openingHours.map((day, idx) => ({
          day: clampStr(day?.day, 20, base.openingHours[idx].day),
          isOpen: Boolean(day?.isOpen),
          openTime: clampStr(day?.openTime, 10, base.openingHours[idx].openTime),
          closeTime: clampStr(day?.closeTime, 10, base.openingHours[idx].closeTime),
          label: clampStr(day?.label, 60, base.openingHours[idx].label),
        }))
      : base.openingHours;

  const featureGroups = Array.isArray(incoming.featureGroups)
    ? incoming.featureGroups.slice(0, 12).map((fg, idx) => ({
        id: clampStr(fg?.id, 60, `fg_${idx + 1}`),
        title: clampStr(fg?.title, 120, 'Group'),
        items: Array.isArray(fg?.items)
          ? fg.items.slice(0, 20).map((it) => clampStr(it, 120)).filter(Boolean)
          : [],
      }))
    : base.featureGroups;

  const reviewHighlights = Array.isArray(incoming.reviewHighlights)
    ? incoming.reviewHighlights.slice(0, 12).map((rv, idx) => ({
        id: clampStr(rv?.id, 60, `rev_${idx + 1}`),
        title: clampStr(rv?.title, 120, 'Highlight'),
        summary: clampStr(rv?.summary, 500),
      }))
    : base.reviewHighlights;

  const localizedContent: { fr?: Partial<LocalizedSiteContent>; ar?: Partial<LocalizedSiteContent> } = {};
  const mergedFr = sanitizeLocalizedBlock({
    ...(base.localizedContent?.fr ?? {}),
    ...(incoming.localizedContent?.fr ?? {}),
  });
  const mergedAr = sanitizeLocalizedBlock({
    ...(base.localizedContent?.ar ?? {}),
    ...(incoming.localizedContent?.ar ?? {}),
  });
  if (Object.keys(mergedFr).length > 0) localizedContent.fr = mergedFr;
  if (Object.keys(mergedAr).length > 0) localizedContent.ar = mergedAr;

  const businessName = clampStr(incoming.businessName, 120, base.businessName) || base.businessName;

  return {
    businessName,
    logoUrl: logoCandidate,
    locationLine: clampStr(incoming.locationLine, 200, base.locationLine),
    address: clampStr(incoming.address, 200, base.address),
    phone: clampStr(incoming.phone, 50, base.phone),
    instagramUrl:
      typeof incoming.instagramUrl === 'string' &&
      (incoming.instagramUrl.trim().startsWith('https://') || incoming.instagramUrl.trim().startsWith('http://'))
        ? incoming.instagramUrl.trim().slice(0, 300)
        : base.instagramUrl,
    priceRange: clampStr(incoming.priceRange, 120, base.priceRange),
    heroEyebrow: clampStr(incoming.heroEyebrow, 120, base.heroEyebrow),
    heroTitle: clampStr(incoming.heroTitle, 240, base.heroTitle),
    heroIntro: clampStr(incoming.heroIntro, 1000, base.heroIntro),
    heroPrimaryButtonText: clampStr(incoming.heroPrimaryButtonText, 80, base.heroPrimaryButtonText),
    heroSecondaryButtonText: clampStr(incoming.heroSecondaryButtonText, 80, base.heroSecondaryButtonText),
    aboutHeading: clampStr(incoming.aboutHeading, 200, base.aboutHeading),
    aboutSubheading: clampStr(incoming.aboutSubheading, 120, base.aboutSubheading),
    aboutText: clampStr(incoming.aboutText, 4000, base.aboutText),
    featuredHeading: clampStr(incoming.featuredHeading, 200, base.featuredHeading),
    featuredSubheading: clampStr(incoming.featuredSubheading, 120, base.featuredSubheading),
    featuredButtonText: clampStr(incoming.featuredButtonText, 80, base.featuredButtonText),
    reviewsHeading: clampStr(incoming.reviewsHeading, 200, base.reviewsHeading),
    reviewsSubheading: clampStr(incoming.reviewsSubheading, 120, base.reviewsSubheading),
    galleryHeading: clampStr(incoming.galleryHeading, 200, base.galleryHeading),
    gallerySubheading: clampStr(incoming.gallerySubheading, 120, base.gallerySubheading),
    fullMenuHeading: clampStr(incoming.fullMenuHeading, 200, base.fullMenuHeading),
    fullMenuSubheading: clampStr(incoming.fullMenuSubheading, 240, base.fullMenuSubheading),
    fullMenuBackText: clampStr(incoming.fullMenuBackText, 80, base.fullMenuBackText),
    footerTagline: clampStr(incoming.footerTagline, 400, base.footerTagline),
    openingHours,
    featureGroups,
    reviewHighlights,
    sectionVisibility,
    sectionOrder,
    colors: sanitizeColors(incoming.colors, base.colors),
    localizedContent,
  };
}

function makeSafeId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '')}`;
}

export function getSiteSettings(): SiteSettings {
  const row = db.prepare('SELECT json_data FROM site_settings WHERE id = 1').get() as { json_data: string } | undefined;
  if (!row) return structuredClone(DEFAULT_SITE_SETTINGS);
  try {
    const parsed = JSON.parse(row.json_data) as Partial<SiteSettings>;
    return normalizeSiteSettings(parsed, DEFAULT_SITE_SETTINGS);
  } catch {
    return structuredClone(DEFAULT_SITE_SETTINGS);
  }
}

export function updateSiteSettings(patch: Partial<SiteSettings>): {
  settings: SiteSettings;
  removedUploadUrl: string | null;
} {
  const current = getSiteSettings();
  const next = normalizeSiteSettings(patch, current);
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO site_settings (id, json_data, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET json_data = excluded.json_data, updated_at = excluded.updated_at'
  ).run(JSON.stringify(next), now);

  const removedUploadUrl =
    current.logoUrl && current.logoUrl !== next.logoUrl && current.logoUrl.startsWith('/uploads/')
      ? current.logoUrl
      : null;

  return { settings: next, removedUploadUrl };
}

export function listDecorativeSlots(): DecorativeSlot[] {
  const rows = db
    .prepare(
      'SELECT id, slot_key, section, label, image_url, caption, is_core, sort_order FROM decorative_slots ORDER BY sort_order ASC, rowid ASC'
    )
    .all() as Array<{
    id: string;
    slot_key: string;
    section: string;
    label: string;
    image_url: string | null;
    caption: string;
    is_core: number;
    sort_order: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    slotKey: r.slot_key,
    section: r.section as DecorativeSlotSection,
    label: r.label,
    imageUrl: r.image_url ?? null,
    caption: r.caption || '',
    isCore: Boolean(r.is_core),
    sortOrder: Number(r.sort_order) || 0,
  }));
}

export function addDecorativeSlot(section: DecorativeSlotSection, label: string): DecorativeSlot[] {
  if (!['hero', 'about', 'gallery', 'extra'].includes(section)) {
    throw new Error('Invalid section for decorative slot.');
  }
  const cleanLabel = clampStr(label, 120, 'Additional Decorative Slot') || 'Additional Decorative Slot';
  const maxRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM decorative_slots').get() as {
    maxOrder: number;
  };
  const id = makeSafeId('slot');
  const slotKey = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  db.prepare(
    'INSERT INTO decorative_slots (id, slot_key, section, label, image_url, caption, is_core, sort_order) VALUES (?, ?, ?, ?, NULL, ?, 0, ?)'
  ).run(id, slotKey, section, cleanLabel, '', (Number(maxRow.maxOrder) || 0) + 1);
  return listDecorativeSlots();
}

export function updateDecorativeSlot(
  slotId: string,
  patch: { imageUrl?: string | null; caption?: string; label?: string }
): { slots: DecorativeSlot[]; removedUploadUrl: string | null } {
  const prev = db
    .prepare('SELECT id, label, image_url, caption FROM decorative_slots WHERE id = ?')
    .get(slotId) as { id: string; label: string; image_url: string | null; caption: string } | undefined;

  if (!prev) {
    throw new Error('Decorative slot not found.');
  }

  const nextLabel =
    patch.label !== undefined ? clampStr(patch.label, 120, prev.label) || prev.label : prev.label;
  const nextCaption = patch.caption !== undefined ? clampStr(patch.caption, 240) : prev.caption || '';
  const nextImageUrl =
    patch.imageUrl === undefined
      ? prev.image_url ?? null
      : isValidImageUrl(patch.imageUrl)
      ? patch.imageUrl || null
      : prev.image_url ?? null;

  db.prepare('UPDATE decorative_slots SET label = ?, caption = ?, image_url = ? WHERE id = ?').run(
    nextLabel,
    nextCaption,
    nextImageUrl,
    slotId
  );

  const removedUploadUrl =
    prev.image_url && prev.image_url !== nextImageUrl && prev.image_url.startsWith('/uploads/')
      ? prev.image_url
      : null;

  return { slots: listDecorativeSlots(), removedUploadUrl };
}

export function deleteDecorativeSlot(
  slotId: string,
  removeSlot: boolean
): { slots: DecorativeSlot[]; removedUploadUrl: string | null } {
  const prev = db
    .prepare('SELECT id, image_url, is_core FROM decorative_slots WHERE id = ?')
    .get(slotId) as { id: string; image_url: string | null; is_core: number } | undefined;

  if (!prev) {
    throw new Error('Decorative slot not found.');
  }

  if (!prev.is_core && removeSlot) {
    db.prepare('DELETE FROM decorative_slots WHERE id = ?').run(slotId);
  } else {
    db.prepare('UPDATE decorative_slots SET image_url = NULL, caption = ? WHERE id = ?').run('', slotId);
  }

  const removedUploadUrl = prev.image_url && prev.image_url.startsWith('/uploads/') ? prev.image_url : null;
  return { slots: listDecorativeSlots(), removedUploadUrl };
}

export function clearDecorativeGallery(): { slots: DecorativeSlot[]; removedUploadUrls: string[] } {
  const galleryRows = db
    .prepare("SELECT image_url FROM decorative_slots WHERE section = 'gallery' AND image_url IS NOT NULL")
    .all() as Array<{ image_url: string }>;

  db.prepare("UPDATE decorative_slots SET image_url = NULL, caption = '' WHERE section = 'gallery'").run();

  const removedUploadUrls = galleryRows
    .map((r) => r.image_url)
    .filter((u) => typeof u === 'string' && u.startsWith('/uploads/'));

  return { slots: listDecorativeSlots(), removedUploadUrls };
}

export function listCategories(): MenuCategory[] {
  const rows = db
    .prepare('SELECT id, name, description, sort_order FROM menu_categories ORDER BY sort_order ASC, rowid ASC')
    .all() as Array<{ id: string; name: string; description: string; sort_order: number }>;

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description || '',
    sortOrder: Number(r.sort_order) || 0,
  }));
}

export function addCategory(name: string, description: string): MenuCategory[] {
  const cleanName = clampStr(name, 120);
  if (!cleanName) {
    throw new Error('Category name is required.');
  }
  const cleanDesc = clampStr(description, 300);
  const maxRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM menu_categories').get() as {
    maxOrder: number;
  };
  const id = makeSafeId('cat');
  db.prepare('INSERT INTO menu_categories (id, name, description, sort_order) VALUES (?, ?, ?, ?)').run(
    id,
    cleanName,
    cleanDesc,
    (Number(maxRow.maxOrder) || 0) + 1
  );
  return listCategories();
}

export function updateCategory(catId: string, name: string, description: string): MenuCategory[] {
  const prev = db
    .prepare('SELECT id, name FROM menu_categories WHERE id = ?')
    .get(catId) as { id: string; name: string } | undefined;
  if (!prev) {
    throw new Error('Category not found.');
  }
  const cleanName = clampStr(name, 120) || prev.name;
  const cleanDesc = clampStr(description, 300);
  db.prepare('UPDATE menu_categories SET name = ?, description = ? WHERE id = ?').run(cleanName, cleanDesc, catId);
  return listCategories();
}

export function deleteCategory(catId: string): {
  categories: MenuCategory[];
  products: MenuProduct[];
  removedUploadUrls: string[];
} {
  const linked = db
    .prepare('SELECT image_url FROM menu_products WHERE category_id = ? AND image_url IS NOT NULL')
    .all(catId) as Array<{ image_url: string }>;

  db.prepare('DELETE FROM menu_products WHERE category_id = ?').run(catId);
  const result = db.prepare('DELETE FROM menu_categories WHERE id = ?').run(catId);
  if (result.changes === 0) {
    throw new Error('Category not found.');
  }

  const removedUploadUrls = linked
    .map((r) => r.image_url)
    .filter((u) => typeof u === 'string' && u.startsWith('/uploads/'));

  return {
    categories: listCategories(),
    products: listProducts(),
    removedUploadUrls,
  };
}

export function reorderCategories(orderedIds: string[]): MenuCategory[] {
  const stmt = db.prepare('UPDATE menu_categories SET sort_order = ? WHERE id = ?');
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => {
      if (typeof id === 'string' && id) {
        stmt.run(idx + 1, id);
      }
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return listCategories();
}

export function listProducts(): MenuProduct[] {
  const rows = db
    .prepare(
      'SELECT id, category_id, subcategory, name, description, options_note, prices_json, image_url, featured, sort_order FROM menu_products ORDER BY sort_order ASC, rowid ASC'
    )
    .all() as Array<{
    id: string;
    category_id: string;
    subcategory: string;
    name: string;
    description: string;
    options_note: string;
    prices_json: string;
    image_url: string | null;
    featured: number;
    sort_order: number;
  }>;

  return rows.map((r) => {
    let prices: ProductPriceOption[] = [];
    try {
      prices = sanitizePrices(JSON.parse(r.prices_json));
    } catch {
      prices = [];
    }
    return {
      id: r.id,
      categoryId: r.category_id,
      subcategory: r.subcategory || '',
      name: r.name,
      description: r.description || '',
      optionsNote: r.options_note || '',
      prices,
      imageUrl: r.image_url ?? null,
      featured: Boolean(r.featured),
      sortOrder: Number(r.sort_order) || 0,
    };
  });
}

export function addProduct(payload: Omit<MenuProduct, 'id' | 'sortOrder'>): MenuProduct[] {
  const categoryId = clampStr(payload.categoryId, 128);
  const name = clampStr(payload.name, 160);
  if (!categoryId || !name) {
    throw new Error('Category and product name are required.');
  }
  const catExists = db.prepare('SELECT id FROM menu_categories WHERE id = ?').get(categoryId);
  if (!catExists) {
    throw new Error('Selected category does not exist.');
  }

  const maxRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM menu_products').get() as {
    maxOrder: number;
  };
  const id = makeSafeId('prod');
  const prices = sanitizePrices(payload.prices);
  const imageUrl = isValidImageUrl(payload.imageUrl) ? payload.imageUrl || null : null;

  db.prepare(
    'INSERT INTO menu_products (id, category_id, subcategory, name, description, options_note, prices_json, image_url, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    categoryId,
    clampStr(payload.subcategory, 120),
    name,
    clampStr(payload.description, 600),
    clampStr(payload.optionsNote, 240),
    JSON.stringify(prices),
    imageUrl,
    payload.featured ? 1 : 0,
    (Number(maxRow.maxOrder) || 0) + 1
  );

  return listProducts();
}

export function updateProduct(
  productId: string,
  patch: Partial<MenuProduct>
): { products: MenuProduct[]; removedUploadUrl: string | null } {
  const prev = db
    .prepare(
      'SELECT id, category_id, subcategory, name, description, options_note, prices_json, image_url, featured FROM menu_products WHERE id = ?'
    )
    .get(productId) as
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

  if (!prev) {
    throw new Error('Product not found.');
  }

  const nextCategoryId = patch.categoryId !== undefined ? clampStr(patch.categoryId, 128) : prev.category_id;
  if (patch.categoryId !== undefined) {
    const catExists = db.prepare('SELECT id FROM menu_categories WHERE id = ?').get(nextCategoryId);
    if (!catExists) {
      throw new Error('Selected category does not exist.');
    }
  }

  const nextName = patch.name !== undefined ? clampStr(patch.name, 160) || prev.name : prev.name;
  const nextSub = patch.subcategory !== undefined ? clampStr(patch.subcategory, 120) : prev.subcategory;
  const nextDesc = patch.description !== undefined ? clampStr(patch.description, 600) : prev.description;
  const nextNote = patch.optionsNote !== undefined ? clampStr(patch.optionsNote, 240) : prev.options_note;

  let prevPrices: ProductPriceOption[] = [];
  try {
    prevPrices = sanitizePrices(JSON.parse(prev.prices_json));
  } catch {
    prevPrices = [];
  }
  const nextPrices = patch.prices !== undefined ? sanitizePrices(patch.prices) : prevPrices;

  const nextImageUrl =
    patch.imageUrl === undefined
      ? prev.image_url ?? null
      : isValidImageUrl(patch.imageUrl)
      ? patch.imageUrl || null
      : prev.image_url ?? null;

  const nextFeatured = patch.featured !== undefined ? (patch.featured ? 1 : 0) : prev.featured;

  db.prepare(
    'UPDATE menu_products SET category_id = ?, subcategory = ?, name = ?, description = ?, options_note = ?, prices_json = ?, image_url = ?, featured = ? WHERE id = ?'
  ).run(
    nextCategoryId,
    nextSub,
    nextName,
    nextDesc,
    nextNote,
    JSON.stringify(nextPrices),
    nextImageUrl,
    nextFeatured,
    productId
  );

  const removedUploadUrl =
    prev.image_url && prev.image_url !== nextImageUrl && prev.image_url.startsWith('/uploads/')
      ? prev.image_url
      : null;

  return { products: listProducts(), removedUploadUrl };
}

export function deleteProduct(productId: string): {
  products: MenuProduct[];
  removedUploadUrl: string | null;
} {
  const prev = db
    .prepare('SELECT image_url FROM menu_products WHERE id = ?')
    .get(productId) as { image_url: string | null } | undefined;
  if (!prev) {
    throw new Error('Product not found.');
  }

  db.prepare('DELETE FROM menu_products WHERE id = ?').run(productId);
  const removedUploadUrl = prev.image_url && prev.image_url.startsWith('/uploads/') ? prev.image_url : null;
  return { products: listProducts(), removedUploadUrl };
}

export function reorderProducts(orderedIds: string[]): MenuProduct[] {
  const stmt = db.prepare('UPDATE menu_products SET sort_order = ? WHERE id = ?');
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => {
      if (typeof id === 'string' && id) {
        stmt.run(idx + 1, id);
      }
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return listProducts();
}

export function listGalleryImages(): GalleryImage[] {
  const rows = db
    .prepare('SELECT id, image_url, caption, sort_order, created_at FROM gallery_images ORDER BY sort_order ASC, rowid ASC')
    .all() as Array<{
    id: string;
    image_url: string;
    caption: string;
    sort_order: number;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    imageUrl: r.image_url,
    caption: r.caption || '',
    sortOrder: Number(r.sort_order) || 0,
    createdAt: r.created_at || '',
  }));
}

export function addGalleryImage(imageUrl: string, caption: string): GalleryImage[] {
  if (!isValidImageUrl(imageUrl) || !imageUrl) {
    throw new Error('Valid gallery image URL is required.');
  }
  const maxRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM gallery_images').get() as {
    maxOrder: number;
  };
  const id = makeSafeId('gal');
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO gallery_images (id, image_url, caption, sort_order, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, imageUrl, clampStr(caption, 240), (Number(maxRow.maxOrder) || 0) + 1, now);
  return listGalleryImages();
}

export function updateGalleryImage(
  id: string,
  patch: { imageUrl?: string; caption?: string }
): { images: GalleryImage[]; removedUploadUrl: string | null } {
  const prev = db
    .prepare('SELECT id, image_url, caption FROM gallery_images WHERE id = ?')
    .get(id) as { id: string; image_url: string; caption: string } | undefined;
  if (!prev) {
    throw new Error('Gallery photo not found.');
  }

  const nextImageUrl =
    patch.imageUrl && isValidImageUrl(patch.imageUrl) ? patch.imageUrl : prev.image_url;
  const nextCaption = patch.caption !== undefined ? clampStr(patch.caption, 240) : prev.caption || '';

  db.prepare('UPDATE gallery_images SET image_url = ?, caption = ? WHERE id = ?').run(
    nextImageUrl,
    nextCaption,
    id
  );

  const removedUploadUrl =
    prev.image_url !== nextImageUrl && prev.image_url.startsWith('/uploads/') ? prev.image_url : null;

  return { images: listGalleryImages(), removedUploadUrl };
}

export function deleteGalleryImage(id: string): {
  images: GalleryImage[];
  removedUploadUrl: string | null;
} {
  const prev = db
    .prepare('SELECT image_url FROM gallery_images WHERE id = ?')
    .get(id) as { image_url: string } | undefined;
  if (!prev) {
    throw new Error('Gallery photo not found.');
  }

  db.prepare('DELETE FROM gallery_images WHERE id = ?').run(id);
  const removedUploadUrl = prev.image_url.startsWith('/uploads/') ? prev.image_url : null;
  return { images: listGalleryImages(), removedUploadUrl };
}

export function clearGalleryImages(): { images: GalleryImage[]; removedUploadUrls: string[] } {
  const existing = db.prepare('SELECT image_url FROM gallery_images').all() as Array<{ image_url: string }>;
  db.prepare('DELETE FROM gallery_images').run();
  const removedUploadUrls = existing
    .map((r) => r.image_url)
    .filter((u) => typeof u === 'string' && u.startsWith('/uploads/'));
  return { images: [], removedUploadUrls };
}

export function reorderGalleryImages(orderedIds: string[]): GalleryImage[] {
  const stmt = db.prepare('UPDATE gallery_images SET sort_order = ? WHERE id = ?');
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => {
      if (typeof id === 'string' && id) {
        stmt.run(idx + 1, id);
      }
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return listGalleryImages();
}

export function getSiteData(): SiteData {
  return {
    settings: getSiteSettings(),
    decorativeSlots: listDecorativeSlots(),
    categories: listCategories(),
    products: listProducts(),
    galleryImages: listGalleryImages(),
  };
}

export function getLegacyMediaFile(
  scope: string,
  filename: string
): { mimeType: string; data: Buffer } | null {
  const row = db
    .prepare('SELECT mime_type, data FROM media_files WHERE scope = ? AND filename = ?')
    .get(scope, filename) as { mime_type: string; data: Uint8Array } | undefined;
  if (!row) return null;
  return {
    mimeType: row.mime_type,
    data: Buffer.from(row.data),
  };
}
