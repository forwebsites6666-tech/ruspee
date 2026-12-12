import { signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type FieldValue,
} from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_DECORATIVE_SLOTS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaultSiteData.ts';
import {
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase.ts';
import type {
  AdminUserRecord,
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
} from '../types.ts';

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

function isValidImageUrl(val: unknown): val is string | null {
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

function normalizeSiteSettings(incoming: Partial<SiteSettings>, base: SiteSettings): SiteSettings {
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

function buildSettingsFirestorePayload(
  settings: SiteSettings,
  uid: string
): SiteSettings & { updatedAt: FieldValue; updatedBy: string } {
  return {
    businessName: settings.businessName,
    logoUrl: settings.logoUrl ?? null,
    locationLine: settings.locationLine,
    address: settings.address,
    phone: settings.phone,
    instagramUrl: settings.instagramUrl,
    priceRange: settings.priceRange,
    heroEyebrow: settings.heroEyebrow,
    heroTitle: settings.heroTitle,
    heroIntro: settings.heroIntro,
    heroPrimaryButtonText: settings.heroPrimaryButtonText,
    heroSecondaryButtonText: settings.heroSecondaryButtonText,
    aboutHeading: settings.aboutHeading,
    aboutSubheading: settings.aboutSubheading,
    aboutText: settings.aboutText,
    featuredHeading: settings.featuredHeading,
    featuredSubheading: settings.featuredSubheading,
    featuredButtonText: settings.featuredButtonText,
    reviewsHeading: settings.reviewsHeading,
    reviewsSubheading: settings.reviewsSubheading,
    galleryHeading: settings.galleryHeading,
    gallerySubheading: settings.gallerySubheading,
    fullMenuHeading: settings.fullMenuHeading,
    fullMenuSubheading: settings.fullMenuSubheading,
    fullMenuBackText: settings.fullMenuBackText,
    footerTagline: settings.footerTagline,
    openingHours: settings.openingHours,
    featureGroups: settings.featureGroups,
    reviewHighlights: settings.reviewHighlights,
    sectionVisibility: settings.sectionVisibility,
    sectionOrder: settings.sectionOrder,
    colors: settings.colors,
    localizedContent: settings.localizedContent ?? {},
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
}

function makeSafeDocId(prefix: string): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${raw}`;
}

function requireSignedInUid(): string {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Admin authentication required. Please sign in with an authorized Google account.');
  }
  return user.uid;
}

async function deleteServerUploadIfLocal(url: string | null | undefined): Promise<void> {
  if (!url || !url.startsWith('/uploads/')) return;
  const user = auth.currentUser;
  if (!user) return;
  try {
    const idToken = await user.getIdToken();
    await fetch('/api/admin/upload', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ url }),
    });
  } catch {
    // Non-fatal cleanup
  }
}

// --- Firebase Auth helpers ---
export async function checkIsCurrentUserAdmin(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function signInWithGoogleAdmin(): Promise<{
  authorized: boolean;
  email: string | null;
  uid: string;
}> {
  const cred = await signInWithPopup(auth, googleProvider);
  const authorized = await checkIsCurrentUserAdmin();
  return {
    authorized,
    email: cred.user.email,
    uid: cred.user.uid,
  };
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

// --- Firestore Admin Allowlist Management ---
export async function listAdminUsersApi(): Promise<AdminUserRecord[]> {
  requireSignedInUid();
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data() as { email?: string; addedBy?: string; createdAt?: { toDate?: () => Date } };
      return {
        uid: d.id,
        email: data.email || '',
        addedBy: data.addedBy || '',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admins');
  }
}

export async function addAdminUserApi(uidInput: string, emailInput: string): Promise<AdminUserRecord[]> {
  const actorUid = requireSignedInUid();
  const targetUid = uidInput.trim();
  const targetEmail = emailInput.trim().toLowerCase();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(targetUid)) {
    throw new Error('Invalid Firebase User UID format.');
  }
  if (!targetEmail || !targetEmail.includes('@') || targetEmail.length > 254) {
    throw new Error('Please provide a valid Google email address.');
  }
  try {
    await setDoc(doc(db, 'admins', targetUid), {
      email: targetEmail,
      addedBy: actorUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `admins/${targetUid}`);
  }
  return listAdminUsersApi();
}

export async function removeAdminUserApi(uid: string): Promise<AdminUserRecord[]> {
  requireSignedInUid();
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
  }
  return listAdminUsersApi();
}

// --- Collection Readers ---
export async function listDecorativeSlotsFromFirestore(): Promise<DecorativeSlot[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'decorativeSlots'), orderBy('sortOrder', 'asc'), limit(100))
    );
    return snap.docs
      .map((d) => {
        const data = d.data() as Omit<DecorativeSlot, 'id'>;
        return {
          id: d.id,
          slotKey: data.slotKey || d.id,
          section: data.section,
          label: data.label,
          imageUrl: data.imageUrl ?? null,
          caption: data.caption || '',
          isCore: Boolean(data.isCore),
          sortOrder: Number(data.sortOrder) || 0,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'decorativeSlots');
  }
}

export async function listCategoriesFromFirestore(): Promise<MenuCategory[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(100))
    );
    return snap.docs
      .map((d) => {
        const data = d.data() as Omit<MenuCategory, 'id'>;
        return {
          id: d.id,
          name: data.name || '',
          description: data.description || '',
          sortOrder: Number(data.sortOrder) || 0,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'categories');
  }
}

export async function listProductsFromFirestore(): Promise<MenuProduct[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'products'), orderBy('sortOrder', 'asc'), limit(250))
    );
    return snap.docs
      .map((d) => {
        const data = d.data() as Omit<MenuProduct, 'id'>;
        return {
          id: d.id,
          categoryId: data.categoryId || '',
          subcategory: data.subcategory || '',
          name: data.name || '',
          description: data.description || '',
          optionsNote: data.optionsNote || '',
          prices: Array.isArray(data.prices) ? data.prices : [],
          imageUrl: data.imageUrl ?? null,
          featured: Boolean(data.featured),
          sortOrder: Number(data.sortOrder) || 0,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }
}

export async function listGalleryImagesFromFirestore(): Promise<GalleryImage[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'galleryImages'), orderBy('sortOrder', 'asc'), limit(200))
    );
    return snap.docs
      .map((d) => {
        const data = d.data() as {
          imageUrl?: string;
          caption?: string;
          sortOrder?: number;
          createdAt?: { toDate?: () => Date } | string;
        };
        const createdAt =
          typeof data.createdAt === 'string'
            ? data.createdAt
            : data.createdAt?.toDate
            ? data.createdAt.toDate().toISOString()
            : '';
        return {
          id: d.id,
          imageUrl: data.imageUrl || '',
          caption: data.caption || '',
          sortOrder: Number(data.sortOrder) || 0,
          createdAt,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'galleryImages');
  }
}

async function getSettingsFromFirestore(): Promise<{ exists: boolean; settings: SiteSettings }> {
  try {
    const snap = await getDoc(doc(db, 'site', 'settings'));
    if (!snap.exists()) {
      return { exists: false, settings: structuredClone(DEFAULT_SITE_SETTINGS) };
    }
    const raw = snap.data() as Partial<SiteSettings>;
    return {
      exists: true,
      settings: normalizeSiteSettings(raw, DEFAULT_SITE_SETTINGS),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'site/settings');
  }
}

// Public site payload (reads directly from Firestore; falls back to in-memory defaults before first admin seed)
export async function fetchSiteData(): Promise<SiteData> {
  const [settingsResult, decorativeSlots, categories, products, galleryImages] = await Promise.all([
    getSettingsFromFirestore(),
    listDecorativeSlotsFromFirestore(),
    listCategoriesFromFirestore(),
    listProductsFromFirestore(),
    listGalleryImagesFromFirestore(),
  ]);

  if (!settingsResult.exists) {
    return {
      settings: settingsResult.settings,
      decorativeSlots:
        decorativeSlots.length > 0 ? decorativeSlots : structuredClone(DEFAULT_DECORATIVE_SLOTS),
      categories: categories.length > 0 ? categories : structuredClone(DEFAULT_CATEGORIES),
      products: products.length > 0 ? products : structuredClone(DEFAULT_PRODUCTS),
      galleryImages,
    };
  }

  return {
    settings: settingsResult.settings,
    decorativeSlots,
    categories,
    products,
    galleryImages,
  };
}

// Guarded one-time admin initialization when site/settings has not yet been seeded into Firestore
export async function ensureAdminSeededInFirestore(): Promise<SiteData> {
  const uid = requireSignedInUid();
  let settingsSnap;
  try {
    settingsSnap = await getDoc(doc(db, 'site', 'settings'));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'site/settings');
  }

  if (settingsSnap.exists()) {
    return fetchSiteData();
  }

  const [existingSlots, existingCategories, existingProducts] = await Promise.all([
    listDecorativeSlotsFromFirestore(),
    listCategoriesFromFirestore(),
    listProductsFromFirestore(),
  ]);

  const batch = writeBatch(db);
  const initialSettings = normalizeSiteSettings(DEFAULT_SITE_SETTINGS, DEFAULT_SITE_SETTINGS);
  batch.set(doc(db, 'site', 'settings'), buildSettingsFirestorePayload(initialSettings, uid));

  if (existingSlots.length === 0) {
    for (const slot of DEFAULT_DECORATIVE_SLOTS) {
      batch.set(doc(db, 'decorativeSlots', slot.id), {
        slotKey: slot.slotKey,
        section: slot.section,
        label: slot.label,
        imageUrl: slot.imageUrl,
        caption: slot.caption,
        isCore: slot.isCore,
        sortOrder: slot.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  if (existingCategories.length === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  if (existingProducts.length === 0) {
    for (const prod of DEFAULT_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), {
        categoryId: prod.categoryId,
        subcategory: prod.subcategory,
        name: prod.name,
        description: prod.description,
        optionsNote: prod.optionsNote,
        prices: sanitizePrices(prod.prices),
        imageUrl: prod.imageUrl,
        featured: prod.featured,
        sortOrder: prod.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'site/settings');
  }

  return fetchSiteData();
}

// Admin settings & design
export async function updateSettingsApi(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const uid = requireSignedInUid();
  const { exists, settings: current } = await getSettingsFromFirestore();
  const next = normalizeSiteSettings(patch, current);
  const payload = buildSettingsFirestorePayload(next, uid);

  try {
    const ref = doc(db, 'site', 'settings');
    if (exists) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, exists ? OperationType.UPDATE : OperationType.CREATE, 'site/settings');
  }

  if (current.logoUrl && current.logoUrl !== next.logoUrl) {
    void deleteServerUploadIfLocal(current.logoUrl);
  }
  return next;
}

// Decorative image slots
export async function addDecorativeSlotApi(
  section: DecorativeSlotSection,
  label: string
): Promise<DecorativeSlot[]> {
  requireSignedInUid();
  if (!['hero', 'about', 'gallery', 'extra'].includes(section)) {
    throw new Error('Invalid section for decorative slot.');
  }
  const existing = await listDecorativeSlotsFromFirestore();
  const maxOrder = existing.reduce((max, s) => Math.max(max, s.sortOrder), 0);
  const id = makeSafeDocId('slot');
  const slotKey = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const cleanLabel = clampStr(label, 120, 'Additional Decorative Slot') || 'Additional Decorative Slot';

  try {
    await setDoc(doc(db, 'decorativeSlots', id), {
      slotKey,
      section,
      label: cleanLabel,
      imageUrl: null,
      caption: '',
      isCore: false,
      sortOrder: maxOrder + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `decorativeSlots/${id}`);
  }
  return listDecorativeSlotsFromFirestore();
}

export async function updateDecorativeSlotApi(
  slotId: string,
  patch: { imageUrl?: string | null; caption?: string; label?: string }
): Promise<DecorativeSlot[]> {
  requireSignedInUid();
  const ref = doc(db, 'decorativeSlots', slotId);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `decorativeSlots/${slotId}`);
  }
  if (!snap.exists()) {
    throw new Error('Decorative slot not found.');
  }

  const prev = snap.data() as DecorativeSlot;
  const nextLabel =
    patch.label !== undefined ? clampStr(patch.label, 120, prev.label) || prev.label : prev.label;
  const nextCaption =
    patch.caption !== undefined ? clampStr(patch.caption, 240) : prev.caption || '';
  const nextImageUrl =
    patch.imageUrl === undefined
      ? prev.imageUrl ?? null
      : isValidImageUrl(patch.imageUrl)
      ? patch.imageUrl || null
      : prev.imageUrl ?? null;

  try {
    await updateDoc(ref, {
      label: nextLabel,
      caption: nextCaption,
      imageUrl: nextImageUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `decorativeSlots/${slotId}`);
  }

  if (prev.imageUrl && prev.imageUrl !== nextImageUrl) {
    void deleteServerUploadIfLocal(prev.imageUrl);
  }
  return listDecorativeSlotsFromFirestore();
}

export async function deleteDecorativeSlotApi(
  slotId: string,
  removeSlot: boolean
): Promise<DecorativeSlot[]> {
  requireSignedInUid();
  const ref = doc(db, 'decorativeSlots', slotId);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `decorativeSlots/${slotId}`);
  }
  if (!snap.exists()) {
    throw new Error('Decorative slot not found.');
  }

  const prev = snap.data() as DecorativeSlot;
  try {
    if (!prev.isCore && removeSlot) {
      await deleteDoc(ref);
    } else {
      await updateDoc(ref, {
        imageUrl: null,
        caption: '',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, !prev.isCore && removeSlot ? OperationType.DELETE : OperationType.UPDATE, `decorativeSlots/${slotId}`);
  }

  if (prev.imageUrl) {
    void deleteServerUploadIfLocal(prev.imageUrl);
  }
  return listDecorativeSlotsFromFirestore();
}

export async function clearDecorativeGalleryApi(): Promise<DecorativeSlot[]> {
  requireSignedInUid();
  const all = await listDecorativeSlotsFromFirestore();
  const gallerySlots = all.filter((s) => s.section === 'gallery');
  if (gallerySlots.length === 0) return all;

  const batch = writeBatch(db);
  for (const slot of gallerySlots) {
    batch.update(doc(db, 'decorativeSlots', slot.id), {
      imageUrl: null,
      caption: '',
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'decorativeSlots');
  }

  for (const slot of gallerySlots) {
    if (slot.imageUrl) {
      void deleteServerUploadIfLocal(slot.imageUrl);
    }
  }
  return listDecorativeSlotsFromFirestore();
}

// Menu categories
export async function addCategoryApi(name: string, description: string): Promise<MenuCategory[]> {
  requireSignedInUid();
  const cleanName = clampStr(name, 120);
  if (!cleanName) {
    throw new Error('Category name is required.');
  }
  const cleanDesc = clampStr(description, 300);
  const existing = await listCategoriesFromFirestore();
  const maxOrder = existing.reduce((max, c) => Math.max(max, c.sortOrder), 0);
  const id = makeSafeDocId('cat');

  try {
    await setDoc(doc(db, 'categories', id), {
      name: cleanName,
      description: cleanDesc,
      sortOrder: maxOrder + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `categories/${id}`);
  }
  return listCategoriesFromFirestore();
}

export async function updateCategoryApi(
  catId: string,
  name: string,
  description: string
): Promise<MenuCategory[]> {
  requireSignedInUid();
  const ref = doc(db, 'categories', catId);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `categories/${catId}`);
  }
  if (!snap.exists()) {
    throw new Error('Category not found.');
  }
  const prev = snap.data() as MenuCategory;
  const cleanName = clampStr(name, 120) || prev.name;
  const cleanDesc = clampStr(description, 300);

  try {
    await updateDoc(ref, {
      name: cleanName,
      description: cleanDesc,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `categories/${catId}`);
  }
  return listCategoriesFromFirestore();
}

export async function deleteCategoryApi(
  catId: string
): Promise<{ categories: MenuCategory[]; products: MenuProduct[] }> {
  requireSignedInUid();
  let linkedProductsSnap;
  try {
    linkedProductsSnap = await getDocs(
      query(collection(db, 'products'), where('categoryId', '==', catId), limit(250))
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }

  const batch = writeBatch(db);
  const oldUrls: string[] = [];
  linkedProductsSnap.forEach((pDoc) => {
    const data = pDoc.data() as { imageUrl?: string | null };
    if (data.imageUrl) oldUrls.push(data.imageUrl);
    batch.delete(pDoc.ref);
  });
  batch.delete(doc(db, 'categories', catId));

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `categories/${catId}`);
  }

  for (const url of oldUrls) {
    void deleteServerUploadIfLocal(url);
  }

  const [categories, products] = await Promise.all([
    listCategoriesFromFirestore(),
    listProductsFromFirestore(),
  ]);
  return { categories, products };
}

export async function reorderCategoriesApi(orderedIds: string[]): Promise<MenuCategory[]> {
  requireSignedInUid();
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    if (typeof id === 'string' && id) {
      batch.update(doc(db, 'categories', id), {
        sortOrder: idx + 1,
        updatedAt: serverTimestamp(),
      });
    }
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'categories');
  }
  return listCategoriesFromFirestore();
}

// Menu products
export async function addProductApi(
  payload: Omit<MenuProduct, 'id' | 'sortOrder'>
): Promise<MenuProduct[]> {
  requireSignedInUid();
  const categoryId = clampStr(payload.categoryId, 128);
  const name = clampStr(payload.name, 160);
  if (!categoryId || !name) {
    throw new Error('Category and product name are required.');
  }

  const existing = await listProductsFromFirestore();
  const maxOrder = existing.reduce((max, p) => Math.max(max, p.sortOrder), 0);
  const id = makeSafeDocId('prod');

  try {
    await setDoc(doc(db, 'products', id), {
      categoryId,
      subcategory: clampStr(payload.subcategory, 120),
      name,
      description: clampStr(payload.description, 600),
      optionsNote: clampStr(payload.optionsNote, 240),
      prices: sanitizePrices(payload.prices),
      imageUrl: isValidImageUrl(payload.imageUrl) ? payload.imageUrl || null : null,
      featured: Boolean(payload.featured),
      sortOrder: maxOrder + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `products/${id}`);
  }
  return listProductsFromFirestore();
}

export async function updateProductApi(
  productId: string,
  patch: Partial<MenuProduct>
): Promise<MenuProduct[]> {
  requireSignedInUid();
  const ref = doc(db, 'products', productId);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `products/${productId}`);
  }
  if (!snap.exists()) {
    throw new Error('Product not found.');
  }

  const prev = snap.data() as MenuProduct;
  const nextCategoryId = patch.categoryId !== undefined ? clampStr(patch.categoryId, 128) : prev.categoryId;
  const nextName = patch.name !== undefined ? clampStr(patch.name, 160) || prev.name : prev.name;
  const nextImageUrl =
    patch.imageUrl === undefined
      ? prev.imageUrl ?? null
      : isValidImageUrl(patch.imageUrl)
      ? patch.imageUrl || null
      : prev.imageUrl ?? null;

  try {
    await updateDoc(ref, {
      categoryId: nextCategoryId,
      subcategory: patch.subcategory !== undefined ? clampStr(patch.subcategory, 120) : prev.subcategory,
      name: nextName,
      description: patch.description !== undefined ? clampStr(patch.description, 600) : prev.description,
      optionsNote: patch.optionsNote !== undefined ? clampStr(patch.optionsNote, 240) : prev.optionsNote,
      prices: patch.prices !== undefined ? sanitizePrices(patch.prices) : sanitizePrices(prev.prices),
      imageUrl: nextImageUrl,
      featured: patch.featured !== undefined ? Boolean(patch.featured) : Boolean(prev.featured),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
  }

  if (prev.imageUrl && prev.imageUrl !== nextImageUrl) {
    void deleteServerUploadIfLocal(prev.imageUrl);
  }
  return listProductsFromFirestore();
}

export async function deleteProductApi(productId: string): Promise<MenuProduct[]> {
  requireSignedInUid();
  const ref = doc(db, 'products', productId);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `products/${productId}`);
  }
  if (!snap.exists()) {
    throw new Error('Product not found.');
  }
  const prev = snap.data() as MenuProduct;

  try {
    await deleteDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
  }

  if (prev.imageUrl) {
    void deleteServerUploadIfLocal(prev.imageUrl);
  }
  return listProductsFromFirestore();
}

export async function reorderProductsApi(orderedIds: string[]): Promise<MenuProduct[]> {
  requireSignedInUid();
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    if (typeof id === 'string' && id) {
      batch.update(doc(db, 'products', id), {
        sortOrder: idx + 1,
        updatedAt: serverTimestamp(),
      });
    }
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'products');
  }
  return listProductsFromFirestore();
}

// Additional gallery images
export async function addGalleryImageApi(imageUrl: string, caption: string): Promise<GalleryImage[]> {
  requireSignedInUid();
  if (!isValidImageUrl(imageUrl) || !imageUrl) {
    throw new Error('Valid gallery image URL is required.');
  }
  const existing = await listGalleryImagesFromFirestore();
  const maxOrder = existing.reduce((max, g) => Math.max(max, g.sortOrder), 0);
  const id = makeSafeDocId('gal');

  try {
    await setDoc(doc(db, 'galleryImages', id), {
      imageUrl,
      caption: clampStr(caption, 240),
      sortOrder: maxOrder + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `galleryImages/${id}`);
  }
  return listGalleryImagesFromFirestore();
}

export async function updateGalleryImageApi(
  id: string,
  patch: { imageUrl?: string; caption?: string }
): Promise<GalleryImage[]> {
  requireSignedInUid();
  const ref = doc(db, 'galleryImages', id);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `galleryImages/${id}`);
  }
  if (!snap.exists()) {
    throw new Error('Gallery photo not found.');
  }
  const prev = snap.data() as GalleryImage;
  const nextImageUrl =
    patch.imageUrl && isValidImageUrl(patch.imageUrl) ? patch.imageUrl : prev.imageUrl;
  const nextCaption = patch.caption !== undefined ? clampStr(patch.caption, 240) : prev.caption || '';

  try {
    await updateDoc(ref, {
      imageUrl: nextImageUrl,
      caption: nextCaption,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `galleryImages/${id}`);
  }

  if (prev.imageUrl !== nextImageUrl) {
    void deleteServerUploadIfLocal(prev.imageUrl);
  }
  return listGalleryImagesFromFirestore();
}

export async function deleteGalleryImageApi(id: string): Promise<GalleryImage[]> {
  requireSignedInUid();
  const ref = doc(db, 'galleryImages', id);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `galleryImages/${id}`);
  }
  if (!snap.exists()) {
    throw new Error('Gallery photo not found.');
  }
  const prev = snap.data() as GalleryImage;

  try {
    await deleteDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `galleryImages/${id}`);
  }

  if (prev.imageUrl) {
    void deleteServerUploadIfLocal(prev.imageUrl);
  }
  return listGalleryImagesFromFirestore();
}

export async function clearGalleryImagesApi(): Promise<GalleryImage[]> {
  requireSignedInUid();
  const existing = await listGalleryImagesFromFirestore();
  if (existing.length === 0) return [];

  const batch = writeBatch(db);
  for (const img of existing) {
    batch.delete(doc(db, 'galleryImages', img.id));
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'galleryImages');
  }

  for (const img of existing) {
    void deleteServerUploadIfLocal(img.imageUrl);
  }
  return [];
}

export async function reorderGalleryImagesApi(orderedIds: string[]): Promise<GalleryImage[]> {
  requireSignedInUid();
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    if (typeof id === 'string' && id) {
      batch.update(doc(db, 'galleryImages', id), {
        sortOrder: idx + 1,
        updatedAt: serverTimestamp(),
      });
    }
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'galleryImages');
  }
  return listGalleryImagesFromFirestore();
}

// Client-side preview & upload preparation
const MAX_UPLOAD_BASE64_LENGTH = 4_500_000;

function extractMimeFromDataUrl(dataUrl: string, fallback: string): string {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/i);
  if (match && match[1]) {
    return match[1].toLowerCase();
  }
  return fallback || 'image/jpeg';
}

export function readFileAsDataUrl(file: File): Promise<{ dataBase64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Failed to read selected file.'));
        return;
      }
      resolve({
        dataBase64: result,
        mimeType: extractMimeFromDataUrl(result, file.type),
        previewUrl: result,
      });
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function renderCanvasToDataUrl(
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  keepAlpha: boolean,
  quality: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize image processor.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const outputMime = keepAlpha ? 'image/png' : 'image/jpeg';
  return keepAlpha ? canvas.toDataURL(outputMime) : canvas.toDataURL(outputMime, quality);
}

export async function optimizeImageFile(
  file: File,
  maxDimension = 1800
): Promise<{ dataBase64: string; mimeType: string; previewUrl: string }> {
  const directTypes = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
  ]);

  if (file.type === 'image/gif' && file.size <= 8 * 1024 * 1024) {
    return readFileAsDataUrl(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('Could not decode selected image. Please try JPG, PNG, WebP, GIF, or AVIF.'));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      if (directTypes.has(file.type.toLowerCase()) && file.size <= 8 * 1024 * 1024) {
        return readFileAsDataUrl(file);
      }
      throw new Error('Could not read image dimensions. Please choose a valid image file.');
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    if (scale === 1 && file.size <= 3 * 1024 * 1024 && directTypes.has(file.type.toLowerCase())) {
      const raw = await readFileAsDataUrl(file);
      if (raw.dataBase64.length <= MAX_UPLOAD_BASE64_LENGTH) {
        return raw;
      }
    }

    const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));
    const qualities = [0.9, 0.82, 0.72];

    for (const q of qualities) {
      const rendered = renderCanvasToDataUrl(img, targetW, targetH, keepAlpha, q);
      if (rendered.length <= MAX_UPLOAD_BASE64_LENGTH) {
        return {
          dataBase64: rendered,
          mimeType: extractMimeFromDataUrl(rendered, keepAlpha ? 'image/png' : 'image/jpeg'),
          previewUrl: rendered,
        };
      }
    }

    const fallback = renderCanvasToDataUrl(
      img,
      Math.min(targetW, 1400),
      Math.round((Math.min(targetW, 1400) * targetH) / targetW),
      false,
      0.8
    );
    return {
      dataBase64: fallback,
      mimeType: 'image/jpeg',
      previewUrl: fallback,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadScopedImage(
  file: File,
  scope: 'decorative' | 'products' | 'gallery' | 'branding'
): Promise<string> {
  requireSignedInUid();
  const user = auth.currentUser!;
  const idToken = await user.getIdToken();

  const maxDim = scope === 'branding' ? 1200 : 1800;
  const { dataBase64, mimeType } = await optimizeImageFile(file, maxDim);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ scope, mimeType, dataBase64 }),
  });

  const payload = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!res.ok || !payload?.url) {
    throw new Error(payload?.error || `Upload failed with status ${res.status}.`);
  }
  return payload.url;
}
