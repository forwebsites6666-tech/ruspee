export type Language = 'en' | 'fr' | 'ar';

export type SectionKey = 'hero' | 'about' | 'featured' | 'gallery' | 'fullMenu' | 'footer';

export type ReorderableHomeSection = 'about' | 'features' | 'featured' | 'reviews' | 'gallery';

export interface SectionColors {
  bg: string;
  text: string;
  accent: string;
  buttonBg: string;
  buttonText: string;
  cardBg: string;
  border: string;
}

export type ThemeColorsMap = Record<SectionKey, SectionColors>;

export interface DayHours {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  label: string;
}

export interface FeatureGroup {
  id: string;
  title: string;
  items: string[];
}

export interface ReviewHighlight {
  id: string;
  title: string;
  summary: string;
}

export interface SectionVisibility {
  about: boolean;
  features: boolean;
  featured: boolean;
  reviews: boolean;
  gallery: boolean;
}

export interface LocalizedSiteContent {
  heroEyebrow: string;
  heroTitle: string;
  heroIntro: string;
  heroPrimaryButtonText: string;
  heroSecondaryButtonText: string;
  aboutHeading: string;
  aboutSubheading: string;
  aboutText: string;
  featuredHeading: string;
  featuredSubheading: string;
  featuredButtonText: string;
  reviewsHeading: string;
  reviewsSubheading: string;
  galleryHeading: string;
  gallerySubheading: string;
  fullMenuHeading: string;
  fullMenuSubheading: string;
  fullMenuBackText: string;
  footerTagline: string;
  priceRange: string;
}

export interface SiteSettings {
  businessName: string;
  logoUrl?: string | null;
  locationLine: string;
  address: string;
  phone: string;
  instagramUrl: string;
  priceRange: string;
  heroEyebrow: string;
  heroTitle: string;
  heroIntro: string;
  heroPrimaryButtonText: string;
  heroSecondaryButtonText: string;
  aboutHeading: string;
  aboutSubheading: string;
  aboutText: string;
  featuredHeading: string;
  featuredSubheading: string;
  featuredButtonText: string;
  reviewsHeading: string;
  reviewsSubheading: string;
  galleryHeading: string;
  gallerySubheading: string;
  fullMenuHeading: string;
  fullMenuSubheading: string;
  fullMenuBackText: string;
  footerTagline: string;
  openingHours: DayHours[];
  featureGroups: FeatureGroup[];
  reviewHighlights: ReviewHighlight[];
  sectionVisibility: SectionVisibility;
  sectionOrder: ReorderableHomeSection[];
  colors: ThemeColorsMap;
  localizedContent?: {
    fr?: Partial<LocalizedSiteContent>;
    ar?: Partial<LocalizedSiteContent>;
  };
}

export type DecorativeSlotSection = 'hero' | 'about' | 'gallery' | 'extra';

export interface DecorativeSlot {
  id: string;
  slotKey: string;
  section: DecorativeSlotSection;
  label: string;
  imageUrl: string | null;
  caption: string;
  isCore: boolean;
  sortOrder: number;
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ProductPriceOption {
  label: string;
  priceDzd: number | null;
  note?: string;
}

export interface MenuProduct {
  id: string;
  categoryId: string;
  subcategory: string;
  name: string;
  description: string;
  optionsNote: string;
  prices: ProductPriceOption[];
  imageUrl: string | null;
  featured: boolean;
  sortOrder: number;
}

export interface GalleryImage {
  id: string;
  imageUrl: string;
  caption: string;
  sortOrder: number;
  createdAt: string;
}

export interface SiteData {
  settings: SiteDataSettings;
  decorativeSlots: DecorativeSlot[];
  categories: MenuCategory[];
  products: MenuProduct[];
  galleryImages: GalleryImage[];
}

export type SiteDataSettings = SiteSettings;

export interface AdminUserRecord {
  uid: string;
  email: string;
  addedBy: string;
  createdAt?: string;
}
