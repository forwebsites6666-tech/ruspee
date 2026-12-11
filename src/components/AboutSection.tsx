import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import {
  getLocalizedField,
  translateFeatureItem,
  translateFeatureTitle,
  translateReviewHighlight,
  UI_TRANSLATIONS,
} from '../i18n/translations.ts';
import type { DecorativeSlot, Language, SiteSettings } from '../types.ts';
import { SmartImage } from './SmartImage.tsx';

interface AboutSectionProps {
  lang: Language;
  settings: SiteSettings;
  aboutSlots: DecorativeSlot[];
  onOpenLightbox: (url: string, title?: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  lang,
  settings,
  aboutSlots,
  onOpenLightbox,
}) => {
  const colors = settings.colors.about;
  const t = UI_TRANSLATIONS[lang].about;
  const aboutText = getLocalizedField(settings, 'aboutText', lang);
  const aboutHeading = getLocalizedField(settings, 'aboutHeading', lang);
  const aboutSubheading = getLocalizedField(settings, 'aboutSubheading', lang);
  const paragraphs = aboutText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="about"
      className="border-b"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Narrative copy */}
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-semibold tracking-wide" style={{ color: colors.accent }}>
              {aboutSubheading}
            </p>
            <h2 className="font-display headline-balance mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {aboutHeading}
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed opacity-85">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Two reserved decorative image slots (+ any additional about slots) */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {aboutSlots.map((slot, index) => (
                <div
                  key={slot.id}
                  className={`depth-frame overflow-hidden rounded-2xl border ${
                    index === 1 ? 'sm:translate-y-6' : ''
                  }`}
                  style={{
                    backgroundColor: colors.cardBg,
                    borderColor: colors.border,
                  }}
                >
                  <div className="aspect-[4/5] w-full">
                    {slot.imageUrl ? (
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(slot.imageUrl!, slot.caption || slot.label)}
                        className="group relative block h-full w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        <SmartImage
                          src={slot.imageUrl}
                          alt={slot.caption || slot.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        {slot.caption && (
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4">
                            <p className="text-xs font-medium text-white">{slot.caption}</p>
                          </div>
                        )}
                      </button>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-xl border"
                          style={{ borderColor: colors.border, color: colors.accent }}
                        >
                          <ImageIcon className="h-5 w-5 opacity-75" />
                        </div>
                        <p className="mt-3 font-display text-base font-medium opacity-85">{slot.label}</p>
                        <p className="mt-1 max-w-[200px] text-xs opacity-55">
                          {t.reservedSlotHint}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const FeaturesSection: React.FC<{ lang: Language; settings: SiteSettings }> = ({ lang, settings }) => {
  const colors = settings.colors.about;
  const t = UI_TRANSLATIONS[lang].about;
  return (
    <section
      id="features"
      className="border-b"
      style={{
        backgroundColor: colors.cardBg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide" style={{ color: colors.accent }}>
              {t.practicalEyebrow}
            </p>
            <h2 className="font-display headline-balance mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {t.practicalHeading}
            </h2>
          </div>
          <p className="text-sm opacity-75">{t.practicalSub}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {settings.featureGroups.map((group, idx) => (
            <div
              key={group.id}
              className="rounded-xl border p-6"
              style={{
                backgroundColor: colors.bg,
                borderColor: colors.border,
              }}
            >
              <p className="font-mono-tabular text-xs opacity-55">0{idx + 1}</p>
              <h3 className="font-display mt-2 text-lg font-semibold">
                {translateFeatureTitle(group.title, lang)}
              </h3>
              <ul className="mt-4 space-y-2 text-sm opacity-85">
                {group.items.map((item, i) => (
                  <li key={i} className="flex items-baseline gap-2">
                    <span aria-hidden="true" style={{ color: colors.accent }}>
                      ·
                    </span>
                    <span>{translateFeatureItem(item, lang)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const ReviewsHighlightsSection: React.FC<{ lang: Language; settings: SiteSettings }> = ({
  lang,
  settings,
}) => {
  const colors = settings.colors.about;
  const reviewsHeading = getLocalizedField(settings, 'reviewsHeading', lang);
  const reviewsSubheading = getLocalizedField(settings, 'reviewsSubheading', lang);
  return (
    <section
      id="reviews"
      className="border-b"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide" style={{ color: colors.accent }}>
            {reviewsSubheading}
          </p>
          <h2 className="font-display headline-balance mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {reviewsHeading}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {settings.reviewHighlights.map((item, idx) => {
            const localized = translateReviewHighlight(item, lang);
            return (
              <article
                key={item.id}
                className="depth-card rounded-xl border p-6"
                style={{
                  backgroundColor: colors.cardBg,
                  borderColor: colors.border,
                }}
              >
                <span className="font-mono-tabular text-xs opacity-55">0{idx + 1}</span>
                <h3 className="font-display mt-2 text-xl font-semibold">{localized.title}</h3>
                <p className="mt-3 text-sm leading-relaxed opacity-85">{localized.summary}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
