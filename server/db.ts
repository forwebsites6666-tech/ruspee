import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import type {
  DecorativeSlot,
  GalleryImage,
  MenuCategory,
  MenuProduct,
  ProductPriceOption,
  SiteData,
  SiteSettings,
} from '../src/types.ts';

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const UPLOAD_SCOPES = ['decorative', 'products', 'gallery', 'branding'] as const;
export type UploadScope = (typeof UPLOAD_SCOPES)[number];

fs.mkdirSync(DATA_DIR, { recursive: true });
for (const scope of UPLOAD_SCOPES) {
  fs.mkdirSync(path.join(UPLOADS_DIR, scope), { recursive: true });
}

export const db = new DatabaseSync(path.join(DATA_DIR, 'ruspees.db'));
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

export const OFFICIAL_LOGO_URL = '/assets/aistudio/photo_5825834575811253107_y_fde62e38.jpg';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: "Ruspee's Ain Allah",
  logoUrl: OFFICIAL_LOGO_URL,
  locationLine: 'Dély Ibrahim, 16047, Algiers, Algeria',
  address: 'QX2R+CR, Dély Ibrahim',
  phone: '0554 80 03 03',
  instagramUrl: 'https://www.instagram.com/ruspees.ainallah/',
  priceRange: 'DZD 1–1,000 per person',
  heroEyebrow: 'Dély Ibrahim · Algiers',
  heroTitle: "Casual dining & bold flavors at Ruspee's Ain Allah.",
  heroIntro:
    'A cosy, family-friendly restaurant in Dély Ibrahim serving signature rice bowls, sautéed noodles, and non-fried spicy wings.',
  heroPrimaryButtonText: 'Explore Full Menu',
  heroSecondaryButtonText: 'Visit & Hours',
  aboutHeading: 'Warm hospitality in the heart of Dély Ibrahim',
  aboutSubheading: "About Ruspee's Ain Allah",
  aboutText:
    "Ruspee's Ain Allah brings together a thoughtfully crafted menu, cosy decor, and attentive table and counter service in Dély Ibrahim. Whether you stop by for solo dining, a relaxed family meal with kids, vegan and vegetarian plates, or late-night food, every visit is built around quality taste and welcoming care.\n\nGuests can enjoy dine-in seating, takeaway, on-site services, or delivery, with free Wi-Fi, free street and lot parking, high chairs for children, and outdoor space where dogs are welcome.",
  featuredHeading: 'Selected from our kitchen',
  featuredSubheading: 'Featured Menu',
  featuredButtonText: 'View Full Menu',
  reviewsHeading: 'What guests appreciate',
  reviewsSubheading: 'Guest Impressions',
  galleryHeading: 'Inside the space',
  gallerySubheading: 'Gallery',
  fullMenuHeading: "Ruspee's Ain Allah Complete Menu",
  fullMenuSubheading: 'Signature bowls, sautéed noodles, wings, sides & house sauces',
  fullMenuBackText: 'Back to Home',
  footerTagline: 'Dély Ibrahim, Algiers. Dine-in, takeaway & delivery.',
  openingHours: [
    { day: 'Monday', isOpen: true, openTime: '12:00', closeTime: '23:00', label: '12:00 PM – 11:00 PM' },
    { day: 'Tuesday', isOpen: true, openTime: '12:00', closeTime: '23:00', label: '12:00 PM – 11:00 PM' },
    { day: 'Wednesday', isOpen: true, openTime: '12:00', closeTime: '23:00', label: '12:00 PM – 11:00 PM' },
    { day: 'Thursday', isOpen: true, openTime: '12:00', closeTime: '23:00', label: '12:00 PM – 11:00 PM' },
    { day: 'Friday', isOpen: false, openTime: '12:00', closeTime: '23:00', label: 'Closed' },
    { day: 'Saturday', isOpen: false, openTime: '12:00', closeTime: '23:00', label: 'Closed' },
    { day: 'Sunday', isOpen: false, openTime: '12:00', closeTime: '23:00', label: 'Closed' },
  ],
  featureGroups: [
    {
      id: 'fg_service',
      title: 'Service & Dining',
      items: ['Dine-in', 'Takeaway', 'Delivery', 'On-site services', 'Counter service', 'Table service', 'Seating', 'Popular for solo dining'],
    },
    {
      id: 'fg_offerings',
      title: 'Offerings',
      items: ['Small plates', 'Vegetarian options', 'Vegan options', 'Happy-hour food', 'Happy-hour drinks', 'Late-night food'],
    },
    {
      id: 'fg_amenities',
      title: 'Space & Amenities',
      items: ['Cosy atmosphere', 'Family friendly', 'Free Wi-Fi', 'Toilet', 'Good for kids', 'High chairs', "Kids' menu"],
    },
    {
      id: 'fg_practical',
      title: 'Parking, Pets & Payment',
      items: ['Cash only', 'Free parking lot', 'Free street parking', 'Dogs allowed outside'],
    },
  ],
  reviewHighlights: [
    {
      id: 'rev_1',
      title: 'Decor & Atmosphere',
      summary: 'Beautiful decoration and a cosy, welcoming setting suited for solo dining and family visits.',
    },
    {
      id: 'rev_2',
      title: 'Signature Dishes',
      summary: 'Authentic Butter Chicken, healthier non-fried spicy wings, and a thoughtfully balanced variety of quick, delicious meals.',
    },
    {
      id: 'rev_3',
      title: 'Service & Value',
      summary: 'Friendly, professional staff delivering attentive customer service at accessible everyday prices.',
    },
  ],
  sectionVisibility: {
    about: true,
    features: true,
    featured: true,
    reviews: true,
    gallery: true,
  },
  sectionOrder: ['about', 'features', 'featured', 'reviews', 'gallery'],
  colors: {
    hero: {
      bg: '#FFFFFF',
      text: '#362115',
      accent: '#B91C1C',
      buttonBg: '#B91C1C',
      buttonText: '#FFFFFF',
      cardBg: '#F5EFE6',
      border: '#E5D8C6',
    },
    about: {
      bg: '#F5EFE6',
      text: '#362115',
      accent: '#B91C1C',
      buttonBg: '#362115',
      buttonText: '#FFFFFF',
      cardBg: '#FFFFFF',
      border: '#DFD1BD',
    },
    featured: {
      bg: '#FFFFFF',
      text: '#362115',
      accent: '#B91C1C',
      buttonBg: '#B91C1C',
      buttonText: '#FFFFFF',
      cardBg: '#F9F5EE',
      border: '#E5D8C6',
    },
    gallery: {
      bg: '#362115',
      text: '#FAF5EE',
      accent: '#F26B5E',
      buttonBg: '#B91C1C',
      buttonText: '#FFFFFF',
      cardBg: '#462C1D',
      border: '#5C3D2B',
    },
    fullMenu: {
      bg: '#FFFFFF',
      text: '#362115',
      accent: '#B91C1C',
      buttonBg: '#362115',
      buttonText: '#FFFFFF',
      cardBg: '#F8F3EB',
      border: '#E5D8C6',
    },
    footer: {
      bg: '#27170E',
      text: '#F5EFE6',
      accent: '#F26B5E',
      buttonBg: '#B91C1C',
      buttonText: '#FFFFFF',
      cardBg: '#341F13',
      border: '#442A1B',
    },
  },
  localizedContent: {
    fr: {
      heroEyebrow: 'Dély Ibrahim · Alger',
      heroTitle: "Cuisine conviviale et saveurs généreuses chez Ruspee's Ain Allah.",
      heroIntro:
        'Un lieu chaleureux et familial à Dély Ibrahim proposant des bols de riz signatures, des nouilles sautées et des ailes épicées non frites.',
      heroPrimaryButtonText: 'Voir le Menu Complet',
      heroSecondaryButtonText: 'Adresse & Horaires',
      aboutHeading: 'Une hospitalité chaleureuse au cœur de Dély Ibrahim',
      aboutSubheading: "À propos de Ruspee's Ain Allah",
      aboutText:
        "Ruspee's Ain Allah réunit une carte pensée avec soin, une décoration cosy et un service attentionné en salle et au comptoir à Dély Ibrahim. Que vous veniez pour un repas en solo, un moment en famille avec des enfants, des plats végétariens ou véganes, ou un repas tardif, chaque visite mise sur la qualité et l'accueil.\n\nProfitez du service sur place, à emporter ou en livraison, avec Wi-Fi gratuit, parking gratuit sur place et dans la rue, chaises hautes pour enfants et espace extérieur où les chiens sont acceptés.",
      featuredHeading: 'Sélection du chef',
      featuredSubheading: 'Menu Vedette',
      featuredButtonText: 'Voir le Menu Complet',
      reviewsHeading: 'Ce que nos clients apprécient',
      reviewsSubheading: 'Échos des visiteurs',
      galleryHeading: "À l'intérieur du lieu",
      gallerySubheading: 'Galerie',
      fullMenuHeading: "Menu Complet — Ruspee's Ain Allah",
      fullMenuSubheading: 'Bols signatures, nouilles sautées, poulet croustillant, frites & sauces maison',
      fullMenuBackText: "Retour à l'accueil",
      footerTagline: 'Dély Ibrahim, Alger. Sur place, à emporter & livraison.',
      priceRange: '1 – 1 000 DZD par personne',
    },
    ar: {
      heroEyebrow: 'دالي إبراهيم · الجزائر',
      heroTitle: "نكهات مميزة وأجواء دافئة في Ruspee's Ain Allah.",
      heroIntro:
        'مطعم عائلي ودافئ في دالي إبراهيم يقدم أطباق الأرز المميزة، النودلز المقلية، وأجنحة الدجاج المتبلة غير المقلية.',
      heroPrimaryButtonText: 'عرض القائمة الكاملة',
      heroSecondaryButtonText: 'الموقع وساعات العمل',
      aboutHeading: 'ضيافة دافئة في قلب دالي إبراهيم',
      aboutSubheading: "عن Ruspee's Ain Allah",
      aboutText:
        'يجمع Ruspee\'s Ain Allah بين قائمة طعام مدروسة بعناية، وديكور مريح، وخدمة ودودة على الطاولة وعند الكاونتر في دالي إبراهيم. سواء جئت لتناول وجبة بمفردك، أو لقضاء وقت عائلي مع الأطفال، أو للاستمتاع بالخيارات النباتية أو الوجبات الليلية، نضمن لك جودة عالية وحسن استقبال.\n\nاستمتع بتناول الطعام داخل المطعم، أو الطلبات الخارجية، أو التوصيل، مع توفر إنترنت مجاني، ومواقف سيارات مجانية، وكراسٍ للأطفال، ومساحة خارجية تسمح باصطحاب الكلاب.',
      featuredHeading: 'مختارات من مطبخنا',
      featuredSubheading: 'أطباق مختارة',
      featuredButtonText: 'عرض القائمة الكاملة',
      reviewsHeading: 'ما يقدّره ضيوفنا',
      reviewsSubheading: 'انطباعات الزوار',
      galleryHeading: 'جولة داخل المكان',
      gallerySubheading: 'معرض الصور',
      fullMenuHeading: "القائمة الكاملة — Ruspee's Ain Allah",
      fullMenuSubheading: 'أطباق الأرز المميزة، النودلز، الأجنحة، البطاطا والصلصات المنزلية',
      fullMenuBackText: 'العودة إلى الرئيسية',
      footerTagline: 'دالي إبراهيم، الجزائر. تناول الطعام في المكان، سفري وتوصيل.',
      priceRange: '1 – 1,000 دج للشخص',
    },
  },
};

function seedInitialData(): void {
  const now = new Date().toISOString();

  const existingSettings = db.prepare('SELECT id FROM site_settings WHERE id = 1').get();
  if (!existingSettings) {
    db.prepare('INSERT INTO site_settings (id, json_data, updated_at) VALUES (1, ?, ?)').run(
      JSON.stringify(DEFAULT_SITE_SETTINGS),
      now
    );
  }

  const slotCount = (db.prepare('SELECT COUNT(*) as c FROM decorative_slots').get() as { c: number }).c;
  if (slotCount === 0) {
    const initialSlots: Array<Omit<DecorativeSlot, 'imageUrl'> & { imageUrl: string | null }> = [
      { id: 'slot_hero_1', slotKey: 'hero_1', section: 'hero', label: 'Homepage Hero Photograph', imageUrl: null, caption: '', isCore: true, sortOrder: 1 },
      { id: 'slot_about_1', slotKey: 'about_1', section: 'about', label: 'About Section Photograph 1', imageUrl: null, caption: '', isCore: true, sortOrder: 2 },
      { id: 'slot_about_2', slotKey: 'about_2', section: 'about', label: 'About Section Photograph 2', imageUrl: null, caption: '', isCore: true, sortOrder: 3 },
      { id: 'slot_gallery_1', slotKey: 'gallery_1', section: 'gallery', label: 'Gallery Frame 1', imageUrl: null, caption: '', isCore: true, sortOrder: 4 },
      { id: 'slot_gallery_2', slotKey: 'gallery_2', section: 'gallery', label: 'Gallery Frame 2', imageUrl: null, caption: '', isCore: true, sortOrder: 5 },
      { id: 'slot_gallery_3', slotKey: 'gallery_3', section: 'gallery', label: 'Gallery Frame 3', imageUrl: null, caption: '', isCore: true, sortOrder: 6 },
      { id: 'slot_gallery_4', slotKey: 'gallery_4', section: 'gallery', label: 'Gallery Frame 4', imageUrl: null, caption: '', isCore: true, sortOrder: 7 },
    ];
    const insertSlot = db.prepare(
      'INSERT INTO decorative_slots (id, slot_key, section, label, image_url, caption, is_core, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const s of initialSlots) {
      insertSlot.run(s.id, s.slotKey, s.section, s.label, s.imageUrl, s.caption, s.isCore ? 1 : 0, s.sortOrder);
    }
  }

  const catCount = (db.prepare('SELECT COUNT(*) as c FROM menu_categories').get() as { c: number }).c;
  if (catCount === 0) {
    const categories: MenuCategory[] = [
      {
        id: 'cat_signatures',
        name: "SIGNATURES RUSPEE'S AIN ALLAH",
        description: 'RICE ZONE & NOUILLES',
        sortOrder: 1,
      },
      {
        id: 'cat_chicken',
        name: 'JUICY CHICKEN & WINGS',
        description: "CHICKEN POP'S, WINGS & FINGERS PANÉS",
        sortOrder: 2,
      },
      {
        id: 'cat_fries',
        name: 'FRIES & SIDES',
        description: 'NOS FRITES & CHICKEN BALLS',
        sortOrder: 3,
      },
      {
        id: 'cat_sauces',
        name: 'SAUCES',
        description: '1ER POT OFFERT · LE 2ÈME À 80 DA',
        sortOrder: 4,
      },
    ];
    const insertCat = db.prepare('INSERT INTO menu_categories (id, name, description, sort_order) VALUES (?, ?, ?, ?)');
    for (const c of categories) {
      insertCat.run(c.id, c.name, c.description, c.sortOrder);
    }

    const products: MenuProduct[] = [
      {
        id: 'prod_butter_chicken',
        categoryId: 'cat_signatures',
        subcategory: 'RICE ZONE',
        name: 'BUTTER CHICKEN',
        description: '',
        optionsNote: '',
        prices: [
          { label: 'L', priceDzd: 750 },
          { label: 'XL', priceDzd: 950 },
        ],
        imageUrl: null,
        featured: true,
        sortOrder: 1,
      },
      {
        id: 'prod_riz_croustys',
        categoryId: 'cat_signatures',
        subcategory: 'RICE ZONE',
        name: 'NOS RIZ CROUSTYS',
        description: 'CURRY · SWEET CHILI · SWEET & HOT · HOT CHILI',
        optionsNote: 'CURRY · SWEET CHILI · SWEET & HOT · HOT CHILI',
        prices: [
          { label: 'L', priceDzd: 750 },
          { label: 'XL', priceDzd: 950 },
        ],
        imageUrl: null,
        featured: true,
        sortOrder: 2,
      },
      {
        id: 'prod_riz_saute_veg',
        categoryId: 'cat_signatures',
        subcategory: 'RICE ZONE',
        name: 'RIZ SAUTÉ VÉGÉTARIEN',
        description: '',
        optionsNote: '',
        prices: [
          { label: 'L', priceDzd: 500 },
          { label: 'XL', priceDzd: 700 },
        ],
        imageUrl: null,
        featured: false,
        sortOrder: 3,
      },
      {
        id: 'prod_riz_saute_wings',
        categoryId: 'cat_signatures',
        subcategory: 'RICE ZONE',
        name: 'RIZ SAUTÉ WINGS',
        description: '4 PCS WINGS (L) · 6 PCS WINGS (XL)',
        optionsNote: '4 PCS WINGS · 6 PCS WINGS',
        prices: [
          { label: 'L (4 PCS WINGS)', priceDzd: 850 },
          { label: 'XL (6 PCS WINGS)', priceDzd: 1200 },
        ],
        imageUrl: null,
        featured: false,
        sortOrder: 4,
      },
      {
        id: 'prod_nouilles_veg',
        categoryId: 'cat_signatures',
        subcategory: 'NOUILLES',
        name: 'NOUILLES SAUTÉES VÉGÉTARIEN',
        description: '',
        optionsNote: '',
        prices: [
          { label: 'L', priceDzd: 500 },
          { label: 'XL', priceDzd: 700 },
        ],
        imageUrl: null,
        featured: false,
        sortOrder: 5,
      },
      {
        id: 'prod_nouilles_fingers',
        categoryId: 'cat_signatures',
        subcategory: 'NOUILLES',
        name: 'NOUILLES SAUTÉES FINGERS PANÉS',
        description: '3 PCS FINGERS PANÉS (L) · 5 PCS FINGERS PANÉS (XL)',
        optionsNote: '3 PCS FINGERS PANÉS · 5 PCS FINGERS PANÉS',
        prices: [
          { label: 'L (3 PCS FINGERS PANÉS)', priceDzd: 850 },
          { label: 'XL (5 PCS FINGERS PANÉS)', priceDzd: 1200 },
        ],
        imageUrl: null,
        featured: false,
        sortOrder: 6,
      },
      {
        id: 'prod_chicken_pops',
        categoryId: 'cat_chicken',
        subcategory: 'JUICY',
        name: "CHICKEN POP'S",
        description: 'NAPPAGE : NATURE · FUMÉ · SPICY · SUCRÉ',
        optionsNote: 'NAPPAGE : NATURE · FUMÉ · SPICY · SUCRÉ',
        prices: [
          { label: 'L', priceDzd: 400 },
          { label: 'XL', priceDzd: 600 },
        ],
        imageUrl: null,
        featured: true,
        sortOrder: 7,
      },
      {
        id: 'prod_wings',
        categoryId: 'cat_chicken',
        subcategory: 'WINGS',
        name: 'WINGS',
        description: 'NAPPAGE : NATURE · FUMÉ · SPICY · SUCRÉ',
        optionsNote: 'NAPPAGE : NATURE · FUMÉ · SPICY · SUCRÉ',
        prices: [
          { label: '6 PCS', priceDzd: 500 },
          { label: '10 PCS', priceDzd: 800 },
          { label: '15 PCS', priceDzd: 1150 },
        ],
        imageUrl: null,
        featured: true,
        sortOrder: 8,
      },
      {
        id: 'prod_fingers_panes',
        categoryId: 'cat_chicken',
        subcategory: 'TENDER HOT',
        name: 'FINGERS PANÉS',
        description: '',
        optionsNote: '',
        prices: [
          { label: '3 PCS', priceDzd: 350 },
          { label: '5 PCS', priceDzd: 500 },
          { label: '10 PCS', priceDzd: 850 },
        ],
        imageUrl: null,
        featured: false,
        sortOrder: 9,
      },
      {
        id: 'prod_chicken_balls',
        categoryId: 'cat_fries',
        subcategory: 'FRIES & SIDES',
        name: 'CHICKEN BALLS',
        description: '',
        optionsNote: '',
        prices: [{ label: '6 PCS', priceDzd: 650 }],
        imageUrl: null,
        featured: false,
        sortOrder: 10,
      },
      {
        id: 'prod_nos_frites',
        categoryId: 'cat_fries',
        subcategory: 'FRIES & SIDES',
        name: 'NOS FRITES',
        description: 'NATURE · PIRI-PIRI',
        optionsNote: 'NATURE · PIRI-PIRI',
        prices: [
          { label: 'NATURE', priceDzd: 200 },
          { label: 'PIRI-PIRI', priceDzd: 250 },
        ],
        imageUrl: null,
        featured: false,
        sortOrder: 11,
      },
      {
        id: 'prod_sauces_maison',
        categoryId: 'cat_sauces',
        subcategory: 'NOS SAUCES MAISON',
        name: 'NOS SAUCES MAISON',
        description: 'ALGÉRIENNE, FUMÉ, SPICY, VERTE',
        optionsNote: '1ER POT OFFERT · LE 2ÈME À 80 DA',
        prices: [
          { label: '1ER POT', priceDzd: 0, note: 'OFFERT' },
          { label: 'LE 2ÈME', priceDzd: 80 },
        ],
        imageUrl: null,
        featured: false,
        sortOrder: 12,
      },
      {
        id: 'prod_sauces_classiques',
        categoryId: 'cat_sauces',
        subcategory: 'LES SAUCES CLASSIQUES',
        name: 'LES SAUCES CLASSIQUES',
        description: 'MAYONNAISE, KETCHUP',
        optionsNote: '1ER POT OFFERT · LE 2ÈME À 80 DA',
        prices: [
          { label: '1ER POT', priceDzd: 0, note: 'OFFERT' },
          { label: 'LE 2ÈME', priceDzd: 80 },
        ],
        imageUrl: null,
        featured: false,
        sortOrder: 13,
      },
    ];
    const insertProd = db.prepare(
      'INSERT INTO menu_products (id, category_id, subcategory, name, description, options_note, prices_json, image_url, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const p of products) {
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

  const authRow = db.prepare('SELECT id FROM admin_auth WHERE id = 1').get();
  if (!authRow) {
    db.prepare('INSERT INTO admin_auth (id, password_hash, salt, pwd_version, updated_at) VALUES (1, NULL, NULL, 1, ?)').run(now);
  }
}

seedInitialData();

function applyBrandAndOfferingsMigration(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS db_migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const migrationId = 'v2_ain_allah_remove_coffee_halal';
  const already = db.prepare('SELECT id FROM db_migrations WHERE id = ?').get(migrationId);
  if (already) return;

  const row = db.prepare('SELECT json_data FROM site_settings WHERE id = 1').get() as { json_data: string } | undefined;
  if (row) {
    try {
      const current = JSON.parse(row.json_data) as Partial<SiteSettings>;
      const updated: SiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        ...current,
        businessName:
          !current.businessName || current.businessName === "Ruspee's"
            ? DEFAULT_SITE_SETTINGS.businessName
            : current.businessName.replace(/\bRuspee['’]s\b(?!\s+Ain Allah)/gi, "Ruspee's Ain Allah"),
        heroTitle:
          !current.heroTitle || current.heroTitle.includes('coffee') || !current.heroTitle.includes('Ain Allah')
            ? DEFAULT_SITE_SETTINGS.heroTitle
            : current.heroTitle,
        heroIntro:
          !current.heroIntro ||
          /\b(coffee|halal)\b/i.test(current.heroIntro)
            ? DEFAULT_SITE_SETTINGS.heroIntro
            : current.heroIntro,
        aboutSubheading:
          !current.aboutSubheading || /^About Ruspee['’]s$/i.test(current.aboutSubheading.trim())
            ? DEFAULT_SITE_SETTINGS.aboutSubheading
            : current.aboutSubheading,
        aboutText:
          !current.aboutText || /\b(coffee|halal)\b/i.test(current.aboutText) || !current.aboutText.includes('Ain Allah')
            ? DEFAULT_SITE_SETTINGS.aboutText
            : current.aboutText,
        fullMenuHeading:
          !current.fullMenuHeading || current.fullMenuHeading === "Ruspee's Complete Menu"
            ? DEFAULT_SITE_SETTINGS.fullMenuHeading
            : current.fullMenuHeading,
        fullMenuSubheading:
          !current.fullMenuSubheading || /\b(coffee|halal)\b/i.test(current.fullMenuSubheading)
            ? DEFAULT_SITE_SETTINGS.fullMenuSubheading
            : current.fullMenuSubheading,
        footerTagline:
          !current.footerTagline || /\b(coffee|halal)\b/i.test(current.footerTagline)
            ? DEFAULT_SITE_SETTINGS.footerTagline
            : current.footerTagline,
        featureGroups: Array.isArray(current.featureGroups)
          ? current.featureGroups.map((g) => ({
              ...g,
              items: g.items.filter((item) => !/^(coffee|halal food)$/i.test(item.trim())),
            }))
          : DEFAULT_SITE_SETTINGS.featureGroups,
      };
      db.prepare('UPDATE site_settings SET json_data = ?, updated_at = ? WHERE id = 1').run(
        JSON.stringify(updated),
        new Date().toISOString()
      );
    } catch {
      // Ignore malformed JSON
    }
  }

  db.prepare("UPDATE menu_categories SET name = ? WHERE id = 'cat_signatures' AND name = ?").run(
    "Signatures Ruspee's Ain Allah",
    "Signatures Ruspee's"
  );
  db.prepare("UPDATE menu_products SET description = ? WHERE id = 'prod_butter_chicken' AND description = ?").run(
    "Signature Ruspee's Ain Allah",
    "Signature Ruspee's"
  );

  db.prepare('INSERT INTO db_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

applyBrandAndOfferingsMigration();

function applyV3PaletteExactMenuAndI18nMigration(): void {
  const migrationId = 'v3_colors_exact_menu_i18n';
  const already = db.prepare('SELECT id FROM db_migrations WHERE id = ?').get(migrationId);
  if (already) return;

  const row = db.prepare('SELECT json_data FROM site_settings WHERE id = 1').get() as { json_data: string } | undefined;
  if (row) {
    try {
      const current = JSON.parse(row.json_data) as Partial<SiteSettings>;
      const updated: SiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        ...current,
        colors: DEFAULT_SITE_SETTINGS.colors,
        localizedContent: DEFAULT_SITE_SETTINGS.localizedContent,
      };
      db.prepare('UPDATE site_settings SET json_data = ?, updated_at = ? WHERE id = 1').run(
        JSON.stringify(updated),
        new Date().toISOString()
      );
    } catch {
      // Ignore malformed JSON
    }
  }

  // Ensure exact original menu wording across existing seeded products while preserving any custom owner-uploaded images/featured choices
  const catUpdates: Array<[string, string, string]> = [
    ['cat_signatures', "SIGNATURES RUSPEE'S AIN ALLAH", 'RICE ZONE & NOUILLES'],
    ['cat_chicken', 'JUICY CHICKEN & WINGS', "CHICKEN POP'S, WINGS & FINGERS PANÉS"],
    ['cat_fries', 'FRIES & SIDES', 'NOS FRITES & CHICKEN BALLS'],
    ['cat_sauces', 'SAUCES', '1ER POT OFFERT · LE 2ÈME À 80 DA'],
  ];
  const updCat = db.prepare('UPDATE menu_categories SET name = ?, description = ? WHERE id = ?');
  for (const [id, name, desc] of catUpdates) {
    updCat.run(name, desc, id);
  }

  const prodUpdates: Array<{
    id: string;
    categoryId: string;
    subcategory: string;
    name: string;
    description: string;
    optionsNote: string;
    prices: ProductPriceOption[];
  }> = [
    {
      id: 'prod_butter_chicken',
      categoryId: 'cat_signatures',
      subcategory: 'RICE ZONE',
      name: 'BUTTER CHICKEN',
      description: '',
      optionsNote: '',
      prices: [
        { label: 'L', priceDzd: 750 },
        { label: 'XL', priceDzd: 950 },
      ],
    },
    {
      id: 'prod_riz_croustys',
      categoryId: 'cat_signatures',
      subcategory: 'RICE ZONE',
      name: 'NOS RIZ CROUSTYS',
      description: 'CURRY · SWEET CHILI · SWEET & HOT · HOT CHILI',
      optionsNote: 'CURRY · SWEET CHILI · SWEET & HOT · HOT CHILI',
      prices: [
        { label: 'L', priceDzd: 750 },
        { label: 'XL', priceDzd: 950 },
      ],
    },
    {
      id: 'prod_riz_saute_veg',
      categoryId: 'cat_signatures',
      subcategory: 'RICE ZONE',
      name: 'RIZ SAUTÉ VÉGÉTARIEN',
      description: '',
      optionsNote: '',
      prices: [
        { label: 'L', priceDzd: 500 },
        { label: 'XL', priceDzd: 700 },
      ],
    },
    {
      id: 'prod_riz_saute_wings',
      categoryId: 'cat_signatures',
      subcategory: 'RICE ZONE',
      name: 'RIZ SAUTÉ WINGS',
      description: '4 PCS WINGS (L) · 6 PCS WINGS (XL)',
      optionsNote: '4 PCS WINGS · 6 PCS WINGS',
      prices: [
        { label: 'L (4 PCS WINGS)', priceDzd: 850 },
        { label: 'XL (6 PCS WINGS)', priceDzd: 1200 },
      ],
    },
    {
      id: 'prod_nouilles_veg',
      categoryId: 'cat_signatures',
      subcategory: 'NOUILLES',
      name: 'NOUILLES SAUTÉES VÉGÉTARIEN',
      description: '',
      optionsNote: '',
      prices: [
        { label: 'L', priceDzd: 500 },
        { label: 'XL', priceDzd: 700 },
      ],
    },
    {
      id: 'prod_nouilles_fingers',
      categoryId: 'cat_signatures',
      subcategory: 'NOUILLES',
      name: 'NOUILLES SAUTÉES FINGERS PANÉS',
      description: '3 PCS FINGERS PANÉS (L) · 5 PCS FINGERS PANÉS (XL)',
      optionsNote: '3 PCS FINGERS PANÉS · 5 PCS FINGERS PANÉS',
      prices: [
        { label: 'L (3 PCS FINGERS PANÉS)', priceDzd: 850 },
        { label: 'XL (5 PCS FINGERS PANÉS)', priceDzd: 1200 },
      ],
    },
    {
      id: 'prod_chicken_pops',
      categoryId: 'cat_chicken',
      subcategory: 'JUICY',
      name: "CHICKEN POP'S",
      description: 'NAPPAGE : NATURE · FUMÉ · SPICY · SUCRÉ',
      optionsNote: 'NAPPAGE : NATURE · FUMÉ · SPICY · SUCRÉ',
      prices: [
        { label: 'L', priceDzd: 400 },
        { label: 'XL', priceDzd: 600 },
      ],
    },
    {
      id: 'prod_wings',
      categoryId: 'cat_chicken',
      subcategory: 'WINGS',
      name: 'WINGS',
      description: 'NAPPAGE : NATURE · FUMÉ · SPICY · SUCRÉ',
      optionsNote: 'NAPPAGE : NATURE · FUMÉ · SPICY · SUCRÉ',
      prices: [
        { label: '6 PCS', priceDzd: 500 },
        { label: '10 PCS', priceDzd: 800 },
        { label: '15 PCS', priceDzd: 1150 },
      ],
    },
    {
      id: 'prod_fingers_panes',
      categoryId: 'cat_chicken',
      subcategory: 'TENDER HOT',
      name: 'FINGERS PANÉS',
      description: '',
      optionsNote: '',
      prices: [
        { label: '3 PCS', priceDzd: 350 },
        { label: '5 PCS', priceDzd: 500 },
        { label: '10 PCS', priceDzd: 850 },
      ],
    },
    {
      id: 'prod_chicken_balls',
      categoryId: 'cat_fries',
      subcategory: 'FRIES & SIDES',
      name: 'CHICKEN BALLS',
      description: '',
      optionsNote: '',
      prices: [{ label: '6 PCS', priceDzd: 650 }],
    },
    {
      id: 'prod_nos_frites',
      categoryId: 'cat_fries',
      subcategory: 'FRIES & SIDES',
      name: 'NOS FRITES',
      description: 'NATURE · PIRI-PIRI',
      optionsNote: 'NATURE · PIRI-PIRI',
      prices: [
        { label: 'NATURE', priceDzd: 200 },
        { label: 'PIRI-PIRI', priceDzd: 250 },
      ],
    },
    {
      id: 'prod_sauces_maison',
      categoryId: 'cat_sauces',
      subcategory: 'NOS SAUCES MAISON',
      name: 'NOS SAUCES MAISON',
      description: 'ALGÉRIENNE, FUMÉ, SPICY, VERTE',
      optionsNote: '1ER POT OFFERT · LE 2ÈME À 80 DA',
      prices: [
        { label: '1ER POT', priceDzd: 0, note: 'OFFERT' },
        { label: 'LE 2ÈME', priceDzd: 80 },
      ],
    },
    {
      id: 'prod_sauces_classiques',
      categoryId: 'cat_sauces',
      subcategory: 'LES SAUCES CLASSIQUES',
      name: 'LES SAUCES CLASSIQUES',
      description: 'MAYONNAISE, KETCHUP',
      optionsNote: '1ER POT OFFERT · LE 2ÈME À 80 DA',
      prices: [
        { label: '1ER POT', priceDzd: 0, note: 'OFFERT' },
        { label: 'LE 2ÈME', priceDzd: 80 },
      ],
    },
  ];
  const updProd = db.prepare(
    'UPDATE menu_products SET category_id = ?, subcategory = ?, name = ?, description = ?, options_note = ?, prices_json = ? WHERE id = ?'
  );
  for (const p of prodUpdates) {
    updProd.run(p.categoryId, p.subcategory, p.name, p.description, p.optionsNote, JSON.stringify(p.prices), p.id);
  }

  db.prepare('INSERT INTO db_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

applyV3PaletteExactMenuAndI18nMigration();

function applyV4PaletteAndLogoMigration(): void {
  const migrationId = 'v4_white_beige_brown_red_palette';
  const already = db.prepare('SELECT id FROM db_migrations WHERE id = ?').get(migrationId);
  if (already) return;

  const row = db.prepare('SELECT json_data FROM site_settings WHERE id = 1').get() as { json_data: string } | undefined;
  if (row) {
    try {
      const current = JSON.parse(row.json_data) as Partial<SiteSettings>;
      const updated: SiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        ...current,
        logoUrl: current.logoUrl ?? null,
        colors: DEFAULT_SITE_SETTINGS.colors,
      };
      db.prepare('UPDATE site_settings SET json_data = ?, updated_at = ? WHERE id = 1').run(
        JSON.stringify(updated),
        new Date().toISOString()
      );
    } catch {
      // Ignore malformed JSON
    }
  }

  db.prepare('INSERT INTO db_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

applyV4PaletteAndLogoMigration();

function applyV5OfficialLogoAndHeroLabelMigration(): void {
  const migrationId = 'v5_official_logo_default';
  const already = db.prepare('SELECT id FROM db_migrations WHERE id = ?').get(migrationId);
  if (already) return;

  const row = db.prepare('SELECT json_data FROM site_settings WHERE id = 1').get() as { json_data: string } | undefined;
  if (row) {
    try {
      const current = JSON.parse(row.json_data) as Partial<SiteSettings>;
      if (current.logoUrl === null || current.logoUrl === undefined) {
        const updated: SiteSettings = {
          ...DEFAULT_SITE_SETTINGS,
          ...current,
          logoUrl: OFFICIAL_LOGO_URL,
        };
        db.prepare('UPDATE site_settings SET json_data = ?, updated_at = ? WHERE id = 1').run(
          JSON.stringify(updated),
          new Date().toISOString()
        );
      }
    } catch {
      // Ignore malformed JSON
    }
  }

  db.prepare("UPDATE decorative_slots SET label = 'Homepage Hero Background' WHERE id = 'slot_hero_1' AND label = 'Homepage Hero Photograph'").run();

  db.prepare('INSERT INTO db_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

applyV5OfficialLogoAndHeroLabelMigration();

function applyV6HeroSlotLabelMigration(): void {
  const migrationId = 'v6_hero_slot_photograph_label';
  const already = db.prepare('SELECT id FROM db_migrations WHERE id = ?').get(migrationId);
  if (already) return;

  db.prepare(
    "UPDATE decorative_slots SET label = 'Homepage Hero Photograph' WHERE id = 'slot_hero_1' AND label = 'Homepage Hero Background'"
  ).run();

  db.prepare('INSERT INTO db_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

applyV6HeroSlotLabelMigration();

export function getSiteSettings(): SiteSettings {
  const row = db.prepare('SELECT json_data FROM site_settings WHERE id = 1').get() as { json_data: string } | undefined;
  if (!row) return DEFAULT_SITE_SETTINGS;
  try {
    const parsed = JSON.parse(row.json_data) as Partial<SiteSettings>;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed,
      sectionVisibility: {
        ...DEFAULT_SITE_SETTINGS.sectionVisibility,
        ...(parsed.sectionVisibility ?? {}),
      },
      colors: {
        hero: { ...DEFAULT_SITE_SETTINGS.colors.hero, ...(parsed.colors?.hero ?? {}) },
        about: { ...DEFAULT_SITE_SETTINGS.colors.about, ...(parsed.colors?.about ?? {}) },
        featured: { ...DEFAULT_SITE_SETTINGS.colors.featured, ...(parsed.colors?.featured ?? {}) },
        gallery: { ...DEFAULT_SITE_SETTINGS.colors.gallery, ...(parsed.colors?.gallery ?? {}) },
        fullMenu: { ...DEFAULT_SITE_SETTINGS.colors.fullMenu, ...(parsed.colors?.fullMenu ?? {}) },
        footer: { ...DEFAULT_SITE_SETTINGS.colors.footer, ...(parsed.colors?.footer ?? {}) },
      },
      localizedContent: {
        fr: { ...(DEFAULT_SITE_SETTINGS.localizedContent?.fr ?? {}), ...(parsed.localizedContent?.fr ?? {}) },
        ar: { ...(DEFAULT_SITE_SETTINGS.localizedContent?.ar ?? {}), ...(parsed.localizedContent?.ar ?? {}) },
      },
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function saveSiteSettings(settings: SiteSettings): SiteSettings {
  const now = new Date().toISOString();
  db.prepare('UPDATE site_settings SET json_data = ?, updated_at = ? WHERE id = 1').run(JSON.stringify(settings), now);
  return getSiteSettings();
}

export function listDecorativeSlots(): DecorativeSlot[] {
  const rows = db
    .prepare('SELECT id, slot_key, section, label, image_url, caption, is_core, sort_order FROM decorative_slots ORDER BY sort_order ASC, id ASC')
    .all() as Array<{
    id: string;
    slot_key: string;
    section: DecorativeSlot['section'];
    label: string;
    image_url: string | null;
    caption: string;
    is_core: number;
    sort_order: number;
  }>;
  return rows.map((r) => ({
    id: r.id,
    slotKey: r.slot_key,
    section: r.section,
    label: r.label,
    imageUrl: r.image_url,
    caption: r.caption,
    isCore: Boolean(r.is_core),
    sortOrder: r.sort_order,
  }));
}

export function listCategories(): MenuCategory[] {
  const rows = db.prepare('SELECT id, name, description, sort_order FROM menu_categories ORDER BY sort_order ASC, name ASC').all() as Array<{
    id: string;
    name: string;
    description: string;
    sort_order: number;
  }>;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    sortOrder: r.sort_order,
  }));
}

export function listProducts(): MenuProduct[] {
  const rows = db
    .prepare(
      'SELECT id, category_id, subcategory, name, description, options_note, prices_json, image_url, featured, sort_order FROM menu_products ORDER BY sort_order ASC, name ASC'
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
      prices = JSON.parse(r.prices_json) as ProductPriceOption[];
    } catch {
      prices = [];
    }
    return {
      id: r.id,
      categoryId: r.category_id,
      subcategory: r.subcategory,
      name: r.name,
      description: r.description,
      optionsNote: r.options_note,
      prices,
      imageUrl: r.image_url,
      featured: Boolean(r.featured),
      sortOrder: r.sort_order,
    };
  });
}

export function listGalleryImages(): GalleryImage[] {
  const rows = db
    .prepare('SELECT id, image_url, caption, sort_order, created_at FROM gallery_images ORDER BY sort_order ASC, created_at ASC')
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
    caption: r.caption,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
  }));
}

export function getFullSiteData(): SiteData {
  return {
    settings: getSiteSettings(),
    decorativeSlots: listDecorativeSlots(),
    categories: listCategories(),
    products: listProducts(),
    galleryImages: listGalleryImages(),
  };
}

export function saveMediaFile(filename: string, scope: UploadScope, mimeType: string, buffer: Buffer): void {
  const now = new Date().toISOString();
  db.prepare(
    'INSERT OR REPLACE INTO media_files (filename, scope, mime_type, data, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(filename, scope, mimeType, buffer, now);
}

export function getMediaFile(scope: UploadScope, filename: string): { mimeType: string; data: Buffer } | null {
  const row = db
    .prepare('SELECT mime_type, data FROM media_files WHERE filename = ? AND scope = ?')
    .get(filename, scope) as { mime_type: string; data: Uint8Array | Buffer } | undefined;
  if (!row) return null;
  return {
    mimeType: row.mime_type,
    data: Buffer.isBuffer(row.data) ? row.data : Buffer.from(row.data),
  };
}

export function deleteUploadedFileIfUnused(imageUrl: string | null | undefined, expectedScope: UploadScope): void {
  if (!imageUrl || !imageUrl.startsWith(`/uploads/${expectedScope}/`)) {
    return;
  }
  const relativeName = path.basename(imageUrl);
  const scopeDir = path.resolve(UPLOADS_DIR, expectedScope);
  const targetPath = path.resolve(scopeDir, relativeName);
  if (!targetPath.startsWith(scopeDir + path.sep)) {
    return;
  }

  // Verify no other record in the same scope references this file before unlinking
  if (expectedScope === 'decorative') {
    const count = (db.prepare('SELECT COUNT(*) as c FROM decorative_slots WHERE image_url = ?').get(imageUrl) as { c: number }).c;
    if (count > 0) return;
  } else if (expectedScope === 'products') {
    const count = (db.prepare('SELECT COUNT(*) as c FROM menu_products WHERE image_url = ?').get(imageUrl) as { c: number }).c;
    if (count > 0) return;
  } else if (expectedScope === 'gallery') {
    const count = (db.prepare('SELECT COUNT(*) as c FROM gallery_images WHERE image_url = ?').get(imageUrl) as { c: number }).c;
    if (count > 0) return;
  } else if (expectedScope === 'branding') {
    const settings = getSiteSettings();
    if (settings.logoUrl === imageUrl) return;
  }

  try {
    db.prepare('DELETE FROM media_files WHERE filename = ? AND scope = ?').run(relativeName, expectedScope);
  } catch {
    // Ignore SQLite cleanup errors
  }

  try {
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
  } catch {
    // Ignore filesystem unlink errors
  }
}
