import React from 'react';
import {
  getLocalizedField,
  translateFeatureItem,
  translateFeatureTitle,
  translateReviewHighlight,
  UI_TRANSLATIONS,
} from '../i18n/translations.ts';
import type { DecorativeSlot, Language, SiteSettings } from '../types.ts';
import { getSectionThemeVars } from '../utils/colors.ts';
import { FadeSlideIn, ParallaxLayer, RevealItem } from './MotionPrimitives.tsx';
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
  const colors = getSectionThemeVars('about', settings.colors.about);
  const aboutText = getLocalizedField(settings, 'aboutText', lang);
  const aboutHeading = getLocalizedField(settings, 'aboutHeading', lang);
  const aboutSubheading = getLocalizedField(settings, 'aboutSubheading', lang);
  const paragraphs = aboutText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const filledAboutSlots = aboutSlots.filter(
    (s): s is DecorativeSlot & { imageUrl: string } => Boolean(s.imageUrl)
  );
  const hasImages = filledAboutSlots.length > 0;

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
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20 lg:py-24">
        <div
          className={
            hasImages
              ? 'grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12 lg:items-center'
              : 'max-w-3xl'
          }
        >
          {/* Narrative copy */}
          <FadeSlideIn
            delay={0.05}
            duration={0.7}
            className={hasImages ? 'lg:col-span-5 min-w-0' : 'min-w-0'}
          >
            <p className="text-xs sm:text-sm font-semibold tracking-wide" style={{ color: colors.accent }}>
              {aboutSubheading}
            </p>
            <h2 className="font-display headline-balance mt-3 text-2xl font-semibold tracking-tight sm:text-4xl">
              {aboutHeading}
            </h2>
            <div className="mt-5 sm:mt-6 space-y-4 text-sm sm:text-base leading-relaxed opacity-85 break-words">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </FadeSlideIn>

          {/* Uploaded decorative image slots only (empty slots are completely omitted) */}
          {hasImages && (
            <div className="lg:col-span-7 min-w-0">
              <div
                className={
                  filledAboutSlots.length === 1
                    ? 'grid grid-cols-1 max-w-md lg:ms-auto'
                    : 'grid grid-cols-2 gap-3 sm:gap-6'
                }
              >
                {filledAboutSlots.map((slot, index) => (
                  <RevealItem
                    key={slot.id}
                    delay={0.1 + index * 0.1}
                    duration={0.76}
                    className={filledAboutSlots.length > 1 && index === 1 ? 'sm:translate-y-6' : ''}
                  >
                    <div
                      className="depth-frame overflow-hidden rounded-xl sm:rounded-2xl border"
                      style={{
                        backgroundColor: colors.cardBg,
                        borderColor: colors.border,
                      }}
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden">
                        <ParallaxLayer range={index % 2 === 0 ? 12 : -12}>
                          <button
                            type="button"
                            onClick={() => onOpenLightbox(slot.imageUrl, slot.caption || slot.label)}
                            className="group relative block h-full w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                          >
                            <SmartImage
                              src={slot.imageUrl}
                              alt={slot.caption || slot.label}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-500 ease-out sm:group-hover:scale-[1.03]"
                            />
                            {slot.caption && (
                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2.5 sm:p-4">
                                <p className="text-[11px] sm:text-xs font-medium text-white break-words">{slot.caption}</p>
                              </div>
                            )}
                          </button>
                        </ParallaxLayer>
                      </div>
                    </div>
                  </RevealItem>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export const FeaturesSection: React.FC<{ lang: Language; settings: SiteSettings }> = ({ lang, settings }) => {
  const colors = getSectionThemeVars('about', settings.colors.about);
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
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-18">
        <FadeSlideIn duration={0.68} className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide" style={{ color: colors.accent }}>
              {t.practicalEyebrow}
            </p>
            <h2 className="font-display headline-balance mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {t.practicalHeading}
            </h2>
          </div>
          <p className="text-sm opacity-75">{t.practicalSub}</p>
        </FadeSlideIn>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {settings.featureGroups.map((group, idx) => (
            <FadeSlideIn
              key={group.id}
              delay={(idx % 4) * 0.07}
              duration={0.65}
              className="flex min-w-0"
            >
              <div
                className="w-full rounded-xl border p-4 sm:p-6 min-w-0"
                style={{
                  backgroundColor: colors.bg,
                  borderColor: colors.border,
                }}
              >
                <p className="font-mono-tabular text-xs opacity-55">0{idx + 1}</p>
                <h3 className="font-display mt-1.5 sm:mt-2 text-base sm:text-lg font-semibold break-words">
                  {translateFeatureTitle(group.title, lang)}
                </h3>
                <ul className="mt-3 sm:mt-4 space-y-1.5 sm:space-y-2 text-sm opacity-85">
                  {group.items.map((item, i) => (
                    <li key={i} className="flex items-baseline gap-2 min-w-0">
                      <span aria-hidden="true" className="shrink-0" style={{ color: colors.accent }}>
                        ·
                      </span>
                      <span className="break-words">{translateFeatureItem(item, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </FadeSlideIn>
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
  const colors = getSectionThemeVars('about', settings.colors.about);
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
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-18">
        <FadeSlideIn duration={0.68} className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide" style={{ color: colors.accent }}>
            {reviewsSubheading}
          </p>
          <h2 className="font-display headline-balance mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {reviewsHeading}
          </h2>
        </FadeSlideIn>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
          {settings.reviewHighlights.map((item, idx) => {
            const localized = translateReviewHighlight(item, lang);
            return (
              <FadeSlideIn
                key={item.id}
                delay={(idx % 3) * 0.08}
                duration={0.68}
                className="flex min-w-0"
              >
                <article
                  className="depth-card w-full rounded-xl border p-5 sm:p-6 min-w-0"
                  style={{
                    backgroundColor: colors.cardBg,
                    borderColor: colors.border,
                  }}
                >
                  <span className="font-mono-tabular text-xs opacity-55">0{idx + 1}</span>
                  <h3 className="font-display mt-2 text-lg sm:text-xl font-semibold break-words">{localized.title}</h3>
                  <p className="mt-2.5 sm:mt-3 text-sm leading-relaxed opacity-85 break-words">{localized.summary}</p>
                </article>
              </FadeSlideIn>
            );
          })}
        </div>
      </div>
    </section>
  );
};
