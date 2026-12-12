import React, { useState } from 'react';
import { ChevronDown, Expand } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { DecorativeSlot, GalleryImage, Language, SiteSettings } from '../types.ts';
import { getSectionThemeVars } from '../utils/colors.ts';
import type { LightboxItem } from './Lightbox.tsx';
import { EASE_SMOOTH, FadeSlideIn, ParallaxLayer, RevealItem } from './MotionPrimitives.tsx';
import { SmartImage } from './SmartImage.tsx';

interface GallerySectionProps {
  lang: Language;
  settings: SiteSettings;
  gallerySlots: DecorativeSlot[];
  extraDecorativeSlots: DecorativeSlot[];
  galleryImages: GalleryImage[];
  onOpenGalleryLightbox: (items: LightboxItem[], index: number) => void;
  previewMode?: boolean;
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  lang,
  settings,
  gallerySlots,
  extraDecorativeSlots,
  galleryImages,
  onOpenGalleryLightbox,
  previewMode = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const colors = getSectionThemeVars('gallery', settings.colors.gallery);
  const t = UI_TRANSLATIONS[lang].gallery;

  const gallerySubheading = getLocalizedField(settings, 'gallerySubheading', lang);
  const galleryHeading = getLocalizedField(settings, 'galleryHeading', lang);

  const filledSlots = [...gallerySlots, ...extraDecorativeSlots].filter(
    (s): s is DecorativeSlot & { imageUrl: string } => Boolean(s.imageUrl)
  );

  const isEmptyGallery = filledSlots.length === 0 && galleryImages.length === 0;

  // On the public website, omit the section cleanly if no images are uploaded
  if (isEmptyGallery && !previewMode) {
    return null;
  }

  // Collect all clickable uploaded images inside Gallery for seamless Lightbox browsing
  const lightboxItems: LightboxItem[] = [
    ...filledSlots.map((s) => ({
      url: s.imageUrl,
      title: s.caption || s.label,
    })),
    ...galleryImages.map((g) => ({
      url: g.imageUrl,
      title: g.caption || `${settings.businessName}`,
    })),
  ];

  const openByUrl = (url: string) => {
    const idx = lightboxItems.findIndex((item) => item.url === url);
    if (idx >= 0) {
      onOpenGalleryLightbox(lightboxItems, idx);
    }
  };

  const initialGridClass =
    filledSlots.length === 1
      ? 'grid-cols-1 max-w-sm'
      : filledSlots.length === 2
      ? 'grid-cols-2 max-w-3xl'
      : filledSlots.length === 3
      ? 'grid-cols-2 sm:grid-cols-3'
      : 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section
      id="gallery"
      className="border-b"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20 lg:py-24">
        <FadeSlideIn duration={0.68} className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-semibold tracking-wide" style={{ color: colors.accent }}>
              {gallerySubheading}
            </p>
            <h2 className="font-display headline-balance mt-2 text-2xl font-semibold tracking-tight sm:text-4xl">
              {galleryHeading}
            </h2>
          </div>
          {lightboxItems.length > 0 && (
            <p className="text-xs opacity-70 font-mono-tabular">
              {lightboxItems.length}{' '}
              {lightboxItems.length === 1 ? t.photographSingular : t.photographPlural} · {t.clickToExpand}
            </p>
          )}
        </FadeSlideIn>

        {/* Admin Live Preview layout sample when no gallery photos have been uploaded yet */}
        {isEmptyGallery && previewMode && (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {gallerySlots.slice(0, 4).map((slot, idx) => (
                <div
                  key={slot.id}
                  className="flex aspect-[4/5] flex-col justify-between rounded-xl sm:rounded-2xl border p-4"
                  style={{
                    backgroundColor: colors.cardBg,
                    borderColor: colors.border,
                  }}
                >
                  <span className="font-mono-tabular text-xs opacity-60" style={{ color: colors.accent }}>
                    0{idx + 1}
                  </span>
                  <div>
                    <p className="font-display text-sm font-semibold">{slot.label}</p>
                    <p className="mt-1 text-xs opacity-70">{UI_TRANSLATIONS[lang].admin.design.galleryEmptyPreview}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center">
              <span
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: colors.buttonBg,
                  color: colors.buttonText,
                }}
              >
                {t.showMorePhotos}
              </span>
            </div>
          </div>
        )}

        {/* Initial Gallery Decorative Images (only slots with uploaded images are rendered) */}
        {filledSlots.length > 0 && (
          <div className={`mt-8 sm:mt-10 grid gap-3 sm:gap-5 ${initialGridClass}`}>
            {filledSlots.map((slot, idx) => (
              <RevealItem
                key={slot.id}
                delay={(idx % 4) * 0.08}
                duration={0.72}
              >
                <div
                  className="depth-frame group relative aspect-[4/5] overflow-hidden rounded-xl sm:rounded-2xl border"
                  style={{
                    backgroundColor: colors.cardBg,
                    borderColor: colors.border,
                  }}
                >
                  <ParallaxLayer range={idx % 2 === 0 ? 10 : -10}>
                    <button
                      type="button"
                      onClick={() => openByUrl(slot.imageUrl)}
                      className="relative block h-full w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      <SmartImage
                        src={slot.imageUrl}
                        alt={slot.caption || slot.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out sm:group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 flex items-end justify-between p-2.5 sm:p-4">
                        <span className="text-[11px] sm:text-xs font-medium text-white truncate pr-2">
                          {slot.caption || slot.label}
                        </span>
                        <Expand className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white shrink-0" />
                      </div>
                    </button>
                  </ParallaxLayer>
                </div>
              </RevealItem>
            ))}
          </div>
        )}

        {/* Expandable Additional Gallery Photographs */}
        {galleryImages.length > 0 && (
          <div className="mt-8 sm:mt-10">
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                aria-expanded={isExpanded}
                aria-controls="gallery-additional-photos"
                className="btn-interactive group inline-flex items-center gap-3 rounded-full border px-5 py-2.5 text-xs sm:text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: colors.cardBg,
                  borderColor: colors.border,
                  color: colors.text,
                }}
              >
                <span>{isExpanded ? t.hideMorePhotos : t.showMorePhotos}</span>
                <span className="font-mono-tabular text-[11px] opacity-75">({galleryImages.length})</span>
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors"
                  style={{ backgroundColor: colors.bg, color: colors.accent }}
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ease-out ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>
            </div>

            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  id="gallery-additional-photos"
                  key="gallery-additional-photos"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                  className="overflow-hidden"
                >
                  <div className="mt-8 border-t pt-8" style={{ borderColor: colors.border }}>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg sm:text-xl font-medium">
                        {t.moreFromPrefix} {settings.businessName}
                      </h3>
                      <span className="font-mono-tabular text-xs opacity-65">
                        {galleryImages.length} {galleryImages.length === 1 ? t.photoSingular : t.photoPlural}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                      {galleryImages.map((img, idx) => (
                        <motion.div
                          key={img.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.45,
                            delay: Math.min(idx * 0.04, 0.24),
                            ease: EASE_SMOOTH,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => openByUrl(img.imageUrl)}
                            className="depth-card group relative aspect-square w-full overflow-hidden rounded-xl border text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                            style={{
                              backgroundColor: colors.cardBg,
                              borderColor: colors.border,
                            }}
                          >
                            <SmartImage
                              src={img.imageUrl}
                              alt={img.caption || `${settings.businessName}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-500 ease-out sm:group-hover:scale-[1.04]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 flex items-end justify-between p-2.5 sm:p-3">
                              <span className="text-[11px] sm:text-xs font-medium text-white truncate pr-2">
                                {img.caption || t.viewPhoto}
                              </span>
                              <Expand className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white shrink-0" />
                            </div>
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
};
