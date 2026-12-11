import React from 'react';
import { Expand, Image as ImageIcon } from 'lucide-react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { DecorativeSlot, GalleryImage, Language, SiteSettings } from '../types.ts';
import type { LightboxItem } from './Lightbox.tsx';
import { SmartImage } from './SmartImage.tsx';

interface GallerySectionProps {
  lang: Language;
  settings: SiteSettings;
  gallerySlots: DecorativeSlot[];
  extraDecorativeSlots: DecorativeSlot[];
  galleryImages: GalleryImage[];
  onOpenGalleryLightbox: (items: LightboxItem[], index: number) => void;
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  lang,
  settings,
  gallerySlots,
  extraDecorativeSlots,
  galleryImages,
  onOpenGalleryLightbox,
}) => {
  const colors = settings.colors.gallery;
  const t = UI_TRANSLATIONS[lang].gallery;

  const gallerySubheading = getLocalizedField(settings, 'gallerySubheading', lang);
  const galleryHeading = getLocalizedField(settings, 'galleryHeading', lang);

  const allSlots = [...gallerySlots, ...extraDecorativeSlots];

  // Collect all clickable uploaded images inside Gallery for seamless Lightbox browsing
  const lightboxItems: LightboxItem[] = [
    ...allSlots
      .filter((s): s is DecorativeSlot & { imageUrl: string } => Boolean(s.imageUrl))
      .map((s) => ({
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
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-semibold tracking-wide" style={{ color: colors.accent }}>
              {gallerySubheading}
            </p>
            <h2 className="font-display headline-balance mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              {galleryHeading}
            </h2>
          </div>
          {lightboxItems.length > 0 && (
            <p className="text-xs opacity-70 font-mono-tabular">
              {lightboxItems.length}{' '}
              {lightboxItems.length === 1 ? t.photographSingular : t.photographPlural} · {t.clickToExpand}
            </p>
          )}
        </div>

        {/* Decorative Gallery Slots (4 initial slots + any added 8th+ decorative slots) */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {allSlots.map((slot) => (
            <div
              key={slot.id}
              className="depth-frame group relative aspect-[4/5] overflow-hidden rounded-2xl border"
              style={{
                backgroundColor: colors.cardBg,
                borderColor: colors.border,
              }}
            >
              {slot.imageUrl ? (
                <button
                  type="button"
                  onClick={() => openByUrl(slot.imageUrl!)}
                  className="relative block h-full w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <SmartImage
                    src={slot.imageUrl}
                    alt={slot.caption || slot.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 flex items-end justify-between p-4">
                    <span className="text-xs font-medium text-white truncate pr-2">
                      {slot.caption || slot.label}
                    </span>
                    <Expand className="h-4 w-4 text-white shrink-0" />
                  </div>
                </button>
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl border"
                    style={{ borderColor: colors.border, color: colors.accent }}
                  >
                    <ImageIcon className="h-5 w-5 opacity-75" />
                  </div>
                  <p className="mt-3 font-display text-base font-medium opacity-85">{slot.label}</p>
                  <p className="mt-1 text-xs opacity-55">{t.reservedGallerySlot}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Additional Gallery Photographs uploaded independently by owner */}
        {galleryImages.length > 0 && (
          <div className="mt-10 border-t pt-10" style={{ borderColor: colors.border }}>
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-xl font-medium">
                {t.moreFromPrefix} {settings.businessName}
              </h3>
              <span className="font-mono-tabular text-xs opacity-65">
                {galleryImages.length} {galleryImages.length === 1 ? t.photoSingular : t.photoPlural}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {galleryImages.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => openByUrl(img.imageUrl)}
                  className="depth-card group relative aspect-square overflow-hidden rounded-xl border text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    backgroundColor: colors.cardBg,
                    borderColor: colors.border,
                  }}
                >
                  <SmartImage
                    src={img.imageUrl}
                    alt={img.caption || `${settings.businessName}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 flex items-end justify-between p-3">
                    <span className="text-xs font-medium text-white truncate pr-2">
                      {img.caption || t.viewPhoto}
                    </span>
                    <Expand className="h-4 w-4 text-white shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
