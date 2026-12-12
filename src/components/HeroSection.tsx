import React from 'react';
import { ArrowRight, Clock, MapPin, Phone } from 'lucide-react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { DecorativeSlot, Language, SiteSettings } from '../types.ts';
import { getSectionThemeVars } from '../utils/colors.ts';
import { computeOpenStatus, sanitizeTelephoneHref } from '../utils/hours.ts';
import { FadeSlideIn, ParallaxLayer, RevealItem } from './MotionPrimitives.tsx';
import { SmartImage } from './SmartImage.tsx';

interface HeroSectionProps {
  lang: Language;
  settings: SiteSettings;
  heroSlots: DecorativeSlot[];
  onOpenFullMenu: () => void;
  onScrollToVisit: () => void;
  onOpenLightbox: (url: string, title?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  settings,
  heroSlots,
  onOpenFullMenu,
  onScrollToVisit,
  onOpenLightbox,
}) => {
  const colors = getSectionThemeVars('hero', settings.colors.hero);
  const t = UI_TRANSLATIONS[lang].hero;
  const openStatus = computeOpenStatus(settings.openingHours, lang);
  const filledHeroSlots = heroSlots.filter(
    (s): s is DecorativeSlot & { imageUrl: string } => Boolean(s.imageUrl)
  );
  const primaryHeroSlot = filledHeroSlots[0] ?? null;
  const extraHeroSlots = filledHeroSlots.slice(1);
  const hasPrimaryImage = Boolean(primaryHeroSlot);

  const heroEyebrow = getLocalizedField(settings, 'heroEyebrow', lang);
  const heroTitle = getLocalizedField(settings, 'heroTitle', lang);
  const heroIntro = getLocalizedField(settings, 'heroIntro', lang);
  const heroPrimaryButtonText = getLocalizedField(settings, 'heroPrimaryButtonText', lang);
  const heroSecondaryButtonText = getLocalizedField(settings, 'heroSecondaryButtonText', lang);
  const priceRange = getLocalizedField(settings, 'priceRange', lang);

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
        <div
          className={
            hasPrimaryImage
              ? 'grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center lg:gap-12'
              : 'max-w-3xl'
          }
        >
          {/* Hero text content */}
          <div className="min-w-0">
            <FadeSlideIn immediate delay={0.06} duration={0.62} y={12}>
              <p
                className="text-xs sm:text-sm font-semibold tracking-wide"
                style={{ color: colors.accent }}
              >
                {heroEyebrow}
              </p>
            </FadeSlideIn>

            <FadeSlideIn immediate delay={0.14} duration={0.72} y={16}>
              <h1 className="font-display headline-balance mt-4 text-4xl font-semibold tracking-tight leading-[1.08] sm:text-5xl lg:text-[3.5rem] xl:text-[3.75rem]">
                {settings.businessName}
              </h1>
            </FadeSlideIn>

            <FadeSlideIn immediate delay={0.22} duration={0.72} y={16}>
              <p className="headline-balance mt-4 font-display text-xl sm:text-2xl font-normal leading-snug opacity-90">
                {heroTitle}
              </p>
            </FadeSlideIn>

            <FadeSlideIn immediate delay={0.3} duration={0.7} y={14}>
              <p className="mt-5 max-w-2xl text-base leading-relaxed opacity-80">
                {heroIntro}
              </p>
            </FadeSlideIn>

            <FadeSlideIn immediate delay={0.38} duration={0.68} y={14}>
              <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={onOpenFullMenu}
                  className="btn-interactive inline-flex max-w-full items-center justify-center gap-2.5 rounded-lg px-5 sm:px-6 py-3 text-sm font-semibold text-center sm:whitespace-nowrap"
                  style={{
                    backgroundColor: colors.buttonBg,
                    color: colors.buttonText,
                  }}
                >
                  <span>{heroPrimaryButtonText}</span>
                  <ArrowRight className={`h-4 w-4 shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={onScrollToVisit}
                  className="btn-interactive inline-flex max-w-full items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-medium text-center sm:whitespace-nowrap"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.bg,
                    color: colors.text,
                  }}
                >
                  {heroSecondaryButtonText}
                </button>
              </div>
            </FadeSlideIn>

            <FadeSlideIn immediate delay={0.46} duration={0.65} y={12}>
              <div
                className="mt-10 flex items-center gap-3 border-t pt-5 text-sm"
                style={{ borderColor: colors.border }}
              >
                <Clock className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                <div className="min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="font-semibold">{openStatus.headline}</span>
                  {openStatus.detail && (
                    <>
                      <span aria-hidden="true" className="opacity-50">
                        ·
                      </span>
                      <span className="opacity-75">
                        {openStatus.detail}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </FadeSlideIn>
          </div>

          {/* Primary decorative hero image with consistent dimensions & 4:5 proportions across all viewports */}
          {primaryHeroSlot && (
            <RevealItem
              immediate
              delay={0.18}
              duration={0.82}
              className="min-w-0 flex justify-center lg:justify-end"
            >
              <div
                className="depth-frame w-full max-w-[380px] sm:w-[380px] shrink-0 overflow-hidden rounded-xl sm:rounded-2xl border"
                style={{
                  backgroundColor: colors.cardBg,
                  borderColor: colors.border,
                }}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <ParallaxLayer range={10} className="absolute inset-0">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox(
                          primaryHeroSlot.imageUrl,
                          primaryHeroSlot.caption || primaryHeroSlot.label
                        )
                      }
                      className="group relative block h-full w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      <SmartImage
                        src={primaryHeroSlot.imageUrl}
                        alt={primaryHeroSlot.caption || primaryHeroSlot.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out sm:group-hover:scale-[1.03]"
                      />
                      {primaryHeroSlot.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 sm:p-4">
                          <p className="text-xs font-medium text-white break-words">
                            {primaryHeroSlot.caption}
                          </p>
                        </div>
                      )}
                    </button>
                  </ParallaxLayer>
                </div>
              </div>
            </RevealItem>
          )}
        </div>

        {/* Additional hero decorative image slots when multiple hero slots are uploaded */}
        {extraHeroSlots.length > 0 && (
          <div
            className={`mt-8 grid gap-3 sm:gap-4 ${
              extraHeroSlots.length === 1
                ? 'grid-cols-1 max-w-sm'
                : extraHeroSlots.length === 2
                ? 'grid-cols-2 max-w-xl'
                : 'grid-cols-2 sm:grid-cols-3 max-w-3xl'
            }`}
          >
            {extraHeroSlots.map((slot, idx) => (
              <RevealItem key={slot.id} immediate delay={0.48 + idx * 0.08} duration={0.7}>
                <div
                  className="group aspect-[16/10] overflow-hidden rounded-xl border"
                  style={{
                    backgroundColor: colors.cardBg,
                    borderColor: colors.border,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(slot.imageUrl, slot.caption || slot.label)}
                    className="relative block h-full w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <SmartImage
                      src={slot.imageUrl}
                      alt={slot.caption || slot.label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out sm:group-hover:scale-[1.04]"
                    />
                    {slot.caption && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2.5 sm:p-4">
                        <p className="text-[11px] sm:text-xs font-medium text-white break-words">{slot.caption}</p>
                      </div>
                    )}
                  </button>
                </div>
              </RevealItem>
            ))}
          </div>
        )}

        {/* Full-width 4-column practical info strip */}
        <FadeSlideIn immediate delay={0.54} duration={0.68} y={14}>
          <div
            className="mt-10 sm:mt-12 grid grid-cols-1 gap-4 border-t pt-6 sm:pt-8 sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: colors.border }}
          >
          <div className="flex items-start gap-3 min-w-0">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: colors.accent }} />
            <div className="min-w-0">
              <p className="text-xs opacity-60">
                {t.locationLabel}
              </p>
              <p className="mt-0.5 text-sm font-medium break-words">{settings.address}</p>
              <p className="text-xs opacity-70 break-words">
                {settings.locationLine}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 min-w-0">
            <Phone className="mt-0.5 h-4 w-4 shrink-0" style={{ color: colors.accent }} />
            <div className="min-w-0">
              <p className="text-xs opacity-60">
                {t.phoneLabel}
              </p>
              <a
                href={sanitizeTelephoneHref(settings.phone)}
                dir="ltr"
                className="mt-0.5 inline-block font-mono-tabular text-sm font-medium hover:underline break-all"
                style={{ color: colors.text }}
              >
                {settings.phone}
              </a>
              <p className="text-xs opacity-70 break-words">
                {t.serviceSummary}
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-xs opacity-60">
              {t.priceRangeLabel}
            </p>
            <p className="mt-0.5 font-mono-tabular text-sm font-medium break-words">{priceRange}</p>
            <p className="text-xs opacity-70 break-words">
              {t.cashOnly}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-xs opacity-60">
              {t.kitchenServiceLabel}
            </p>
            <p className="mt-0.5 text-sm font-medium break-words">{t.kitchenServiceValue}</p>
            <p className="text-xs opacity-70 break-words">
              {t.kitchenServiceSub}
            </p>
          </div>
        </div>
        </FadeSlideIn>
      </div>
    </section>
  );
};
