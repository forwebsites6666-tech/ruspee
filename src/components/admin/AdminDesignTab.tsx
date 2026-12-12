import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, RotateCcw, Save } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type {
  Language,
  SectionColors,
  SectionKey,
  SiteData,
  SiteSettings,
  ThemeColorsMap,
} from '../../types.ts';
import { updateSettingsApi } from '../../utils/api.ts';
import { AboutSection, FeaturesSection, ReviewsHighlightsSection } from '../AboutSection.tsx';
import { FeaturedMenuSection } from '../FeaturedMenuSection.tsx';
import { Footer } from '../Footer.tsx';
import { FullMenuPage } from '../FullMenuPage.tsx';
import { GallerySection } from '../GallerySection.tsx';
import { HeroSection } from '../HeroSection.tsx';
import { InstantMotionProvider } from '../MotionPrimitives.tsx';
import { Navbar } from '../Navbar.tsx';

interface AdminDesignTabProps {
  lang: Language;
  siteData: SiteData;
  onSaved: (updated: SiteSettings) => void;
  onLivePreview: (draftColors: ThemeColorsMap | null) => void;
  onPreviewSite: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

const SECTION_KEYS: SectionKey[] = ['hero', 'about', 'featured', 'gallery', 'fullMenu', 'footer'];

const COLOR_FIELD_KEYS: Array<keyof SectionColors> = [
  'bg',
  'text',
  'accent',
  'buttonBg',
  'buttonText',
  'cardBg',
  'border',
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const DESKTOP_PREVIEW_WIDTH = 1120;

const DEFAULT_SECTION_PALETTE: ThemeColorsMap = {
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
};

function sanitizeThemeColors(draft: ThemeColorsMap, fallback: ThemeColorsMap): ThemeColorsMap {
  const result = {} as ThemeColorsMap;
  for (const sec of SECTION_KEYS) {
    const secColors = {} as SectionColors;
    for (const field of COLOR_FIELD_KEYS) {
      const candidate = (draft[sec]?.[field] || '').trim();
      if (HEX_COLOR_RE.test(candidate)) {
        secColors[field] = candidate.toUpperCase();
      } else {
        const fb = (fallback[sec]?.[field] || DEFAULT_SECTION_PALETTE[sec][field]).trim();
        secColors[field] = HEX_COLOR_RE.test(fb) ? fb.toUpperCase() : DEFAULT_SECTION_PALETTE[sec][field];
      }
    }
    result[sec] = secColors;
  }
  return result;
}

function areColorsEqual(a: ThemeColorsMap, b: ThemeColorsMap): boolean {
  for (const sec of SECTION_KEYS) {
    for (const field of COLOR_FIELD_KEYS) {
      if (a[sec][field].trim().toUpperCase() !== b[sec][field].trim().toUpperCase()) {
        return false;
      }
    }
  }
  return true;
}

export const AdminDesignTab: React.FC<AdminDesignTabProps> = ({
  lang,
  siteData,
  onSaved,
  onLivePreview,
  onPreviewSite,
  onError,
  onSuccess,
}) => {
  const t = UI_TRANSLATIONS[lang].admin.design;
  const { settings, decorativeSlots, categories, products, galleryImages } = siteData;

  const [activeSection, setActiveSection] = useState<SectionKey>('hero');
  const [draftColors, setDraftColors] = useState<ThemeColorsMap>(() => structuredClone(settings.colors));
  const [saving, setSaving] = useState(false);

  const previewViewportRef = useRef<HTMLDivElement>(null);
  const previewInnerRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [innerHeight, setInnerHeight] = useState(0);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  // Track responsive mode so mobile shows full-width mobile website layout and desktop shows scaled 1120px desktop layout
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const syncBreakpoint = () => setIsDesktopViewport(mq.matches);
    syncBreakpoint();
    mq.addEventListener('change', syncBreakpoint);
    return () => mq.removeEventListener('change', syncBreakpoint);
  }, []);

  // Observe outer preview frame width & inner rendered content height
  useEffect(() => {
    const viewportEl = previewViewportRef.current;
    const innerEl = previewInnerRef.current;
    if (!viewportEl || !innerEl) return;

    const updateSizes = () => {
      setViewportWidth(viewportEl.clientWidth);
      setInnerHeight(innerEl.scrollHeight);
    };
    updateSizes();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSizes);
      return () => window.removeEventListener('resize', updateSizes);
    }

    const observer = new ResizeObserver(updateSizes);
    observer.observe(viewportEl);
    observer.observe(innerEl);
    return () => observer.disconnect();
  }, [activeSection, isDesktopViewport, lang]);

  const savedNormalizedColors = useMemo(
    () => sanitizeThemeColors(settings.colors, DEFAULT_SECTION_PALETTE),
    [settings.colors]
  );

  const resolvedPreviewColors = useMemo(
    () => sanitizeThemeColors(draftColors, savedNormalizedColors),
    [draftColors, savedNormalizedColors]
  );

  const hasUnsavedChanges = useMemo(
    () => !areColorsEqual(resolvedPreviewColors, savedNormalizedColors),
    [resolvedPreviewColors, savedNormalizedColors]
  );

  const previewSettings: SiteSettings = useMemo(
    () => ({
      ...settings,
      colors: resolvedPreviewColors,
    }),
    [settings, resolvedPreviewColors]
  );

  const heroSlots = useMemo(() => decorativeSlots.filter((s) => s.section === 'hero'), [decorativeSlots]);
  const aboutSlots = useMemo(() => decorativeSlots.filter((s) => s.section === 'about'), [decorativeSlots]);
  const gallerySlots = useMemo(() => decorativeSlots.filter((s) => s.section === 'gallery'), [decorativeSlots]);
  const extraSlots = useMemo(() => decorativeSlots.filter((s) => s.section === 'extra'), [decorativeSlots]);

  const hasGalleryImages =
    gallerySlots.some((s) => Boolean(s.imageUrl)) ||
    extraSlots.some((s) => Boolean(s.imageUrl)) ||
    galleryImages.length > 0;

  const currentColors = draftColors[activeSection];
  const currentResolvedColors = resolvedPreviewColors[activeSection];
  const savedSectionColors = savedNormalizedColors[activeSection];

  const updateColor = (field: keyof SectionColors, rawValue: string) => {
    const next: ThemeColorsMap = {
      ...draftColors,
      [activeSection]: {
        ...draftColors[activeSection],
        [field]: rawValue,
      },
    };
    setDraftColors(next);
    const sanitizedNext = sanitizeThemeColors(next, savedNormalizedColors);
    onLivePreview(areColorsEqual(sanitizedNext, savedNormalizedColors) ? null : sanitizedNext);
  };

  const resetActiveSection = () => {
    const next: ThemeColorsMap = {
      ...draftColors,
      [activeSection]: { ...DEFAULT_SECTION_PALETTE[activeSection] },
    };
    setDraftColors(next);
    const sanitizedNext = sanitizeThemeColors(next, savedNormalizedColors);
    onLivePreview(areColorsEqual(sanitizedNext, savedNormalizedColors) ? null : sanitizedNext);
  };

  const handleSaveColors = async () => {
    for (const secKey of SECTION_KEYS) {
      const palette = draftColors[secKey];
      for (const field of COLOR_FIELD_KEYS) {
        if (!HEX_COLOR_RE.test(palette[field].trim())) {
          onError(`Invalid HEX color in ${t.sections[secKey].label} (${t.fields[field]}). Use format #RRGGBB.`);
          return;
        }
      }
    }

    const normalizedToSave = sanitizeThemeColors(draftColors, DEFAULT_SECTION_PALETTE);
    setSaving(true);
    onError('');
    try {
      const updated = await updateSettingsApi({ colors: normalizedToSave });
      onSaved(updated);
      setDraftColors(structuredClone(updated.colors));
      onLivePreview(null);
      onSuccess(t.saveColorScheme);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save color customization.');
    } finally {
      setSaving(false);
    }
  };

  const activeMeta = t.sections[activeSection];
  const scale =
    isDesktopViewport && viewportWidth > 0 ? Math.min(1, viewportWidth / DESKTOP_PREVIEW_WIDTH) : 1;
  const scaledHeight = isDesktopViewport && innerHeight > 0 ? Math.ceil(innerHeight * scale) : undefined;

  const noop = () => {};

  const renderSectionPreview = () => {
    switch (activeSection) {
      case 'hero':
        return (
          <>
            <Navbar
              lang={lang}
              onChangeLang={noop}
              businessName={previewSettings.businessName}
              logoUrl={previewSettings.logoUrl}
              colors={previewSettings.colors.hero}
              activeView="home"
              showGallery={hasGalleryImages}
              onNavigateHome={noop}
              onNavigateMenu={noop}
            />
            <HeroSection
              lang={lang}
              settings={previewSettings}
              heroSlots={heroSlots}
              onOpenFullMenu={noop}
              onScrollToVisit={noop}
              onOpenLightbox={noop}
            />
          </>
        );
      case 'about':
        return (
          <>
            <AboutSection
              lang={lang}
              settings={previewSettings}
              aboutSlots={aboutSlots}
              onOpenLightbox={noop}
            />
            <FeaturesSection lang={lang} settings={previewSettings} />
            <ReviewsHighlightsSection lang={lang} settings={previewSettings} />
          </>
        );
      case 'featured':
        return (
          <FeaturedMenuSection
            lang={lang}
            settings={previewSettings}
            categories={categories}
            products={products}
            onOpenFullMenu={noop}
            onOpenLightbox={noop}
          />
        );
      case 'gallery':
        return (
          <GallerySection
            lang={lang}
            settings={previewSettings}
            gallerySlots={gallerySlots}
            extraDecorativeSlots={extraSlots}
            galleryImages={galleryImages}
            onOpenGalleryLightbox={noop}
            previewMode={true}
          />
        );
      case 'fullMenu':
        return (
          <FullMenuPage
            lang={lang}
            settings={previewSettings}
            categories={categories}
            products={products}
            onBackHome={noop}
            onOpenLightbox={noop}
          />
        );
      case 'footer':
        return (
          <Footer
            lang={lang}
            onChangeLang={noop}
            settings={previewSettings}
            showGallery={hasGalleryImages}
            onNavigateHome={noop}
            onNavigateMenu={noop}
            onOpenAdmin={noop}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-800 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">{t.title}</h2>
          <p className="text-sm text-neutral-400">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onLivePreview(hasUnsavedChanges ? resolvedPreviewColors : null);
              onPreviewSite();
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t.previewOnSite}</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveColors}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? t.saving : t.saveColorScheme}</span>
          </button>
        </div>
      </div>

      {/* Section Selector */}
      <div className="flex flex-wrap gap-2">
        {SECTION_KEYS.map((secKey) => {
          const isActive = activeSection === secKey;
          return (
            <button
              key={secKey}
              type="button"
              onClick={() => setActiveSection(secKey)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#B91C1C] text-white font-semibold'
                  : 'border border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded border border-white/30 shrink-0"
                style={{ backgroundColor: resolvedPreviewColors[secKey].bg }}
              />
              <span>{t.sections[secKey].label}</span>
            </button>
          );
        })}
      </div>

      {/* Side-by-side Color Controls & Live Website Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Color Editing Controls */}
        <div className="lg:col-span-5 rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-white">{activeMeta.label}</h3>
              <p className="text-xs text-neutral-400">{activeMeta.desc}</p>
            </div>
            <button
              type="button"
              onClick={resetActiveSection}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800 shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.resetSection}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {COLOR_FIELD_KEYS.map((field) => {
              const label = t.fields[field];
              const rawVal = currentColors[field];
              const liveValidHex = currentResolvedColors[field];
              const savedHex = savedSectionColors[field];
              const isModified = liveValidHex !== savedHex;

              return (
                <div
                  key={field}
                  className="rounded-lg border border-neutral-800 bg-neutral-950 p-3 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-medium text-neutral-200">{label}</label>
                    <div
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded border border-neutral-800 bg-neutral-900/90 px-2 py-0.5"
                    >
                      <span className="text-[10px] text-neutral-400">{t.currentColor}:</span>
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-sm border border-white/30 shrink-0"
                        style={{ backgroundColor: liveValidHex }}
                      />
                      <span className="font-mono-tabular text-[11px] font-semibold text-neutral-200">
                        {liveValidHex}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={liveValidHex}
                      onInput={(e) => updateColor(field, (e.target as HTMLInputElement).value.toUpperCase())}
                      onChange={(e) => updateColor(field, e.target.value.toUpperCase())}
                      aria-label={`${activeMeta.label} ${label} picker`}
                      className="h-9 w-11 shrink-0 cursor-pointer rounded border border-neutral-700 bg-transparent p-0.5"
                    />
                    <div
                      aria-label={`${label} ${liveValidHex}`}
                      title={`${t.currentColor}: ${liveValidHex}`}
                      className="h-9 w-9 shrink-0 rounded-md border border-white/25 shadow-inner"
                      style={{ backgroundColor: liveValidHex }}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={rawVal}
                      onChange={(e) => updateColor(field, e.target.value.toUpperCase())}
                      maxLength={7}
                      aria-label={`${activeMeta.label} ${label} hex`}
                      className="min-w-0 flex-1 rounded border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 font-mono-tabular text-xs text-white uppercase focus:border-[#B91C1C] focus:outline-none"
                    />
                  </div>

                  {isModified && (
                    <div dir="ltr" className="flex items-center gap-1.5 text-[10px] text-neutral-400">
                      <span>{t.savedBadge}:</span>
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-sm border border-white/25 shrink-0"
                        style={{ backgroundColor: savedHex }}
                      />
                      <span className="font-mono-tabular">{savedHex}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Real-Website Preview */}
        <div className="lg:col-span-7 lg:sticky lg:top-20 rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                {t.livePreviewTitle} · {activeMeta.label}
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-400">{t.liveSiteNotice}</p>
            </div>
            <span
              className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-medium shrink-0 ${
                hasUnsavedChanges
                  ? 'border border-amber-500/40 bg-amber-950/50 text-amber-200'
                  : 'border border-emerald-600/40 bg-emerald-950/40 text-emerald-200'
              }`}
            >
              {hasUnsavedChanges ? t.unsavedBadge : t.savedBadge}
            </span>
          </div>

          <div
            ref={previewViewportRef}
            className="w-full max-h-[65vh] sm:max-h-[75vh] overflow-y-auto overflow-x-hidden rounded-xl border border-neutral-700 bg-neutral-950"
          >
            <div
              dir="ltr"
              className="relative w-full overflow-hidden"
              style={scaledHeight ? { height: `${scaledHeight}px` } : undefined}
              onClickCapture={(e) => {
                const target = e.target as HTMLElement | null;
                if (target?.closest('a')) {
                  e.preventDefault();
                }
              }}
            >
              <div
                ref={previewInnerRef}
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className="public-site"
                style={
                  isDesktopViewport
                    ? {
                        width: `${DESKTOP_PREVIEW_WIDTH}px`,
                        transform: `scale(${scale})`,
                        transformOrigin: 'top left',
                      }
                    : { width: '100%' }
                }
              >
                <MotionConfig reducedMotion="user">
                  <InstantMotionProvider>{renderSectionPreview()}</InstantMotionProvider>
                </MotionConfig>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
