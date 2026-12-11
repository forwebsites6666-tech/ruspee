import React from 'react';
import { ArrowRight, Clock, MapPin, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { DecorativeSlot, Language, SiteSettings } from '../types.ts';
import { computeOpenStatus, sanitizeTelephoneHref } from '../utils/hours.ts';
import { EASE_SMOOTH, FadeSlideIn, ParallaxLayer, RevealItem } from './MotionPrimitives.tsx';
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
  const colors = settings.colors.hero;
  const t = UI_TRANSLATIONS[lang].hero;
  const openStatus = computeOpenStatus(settings.openingHours, lang);
  const primarySlot = heroSlots[0];
  const filledExtraHeroSlots = heroSlots
    .slice(1)
    .filter((s): s is DecorativeSlot & { imageUrl: string } => Boolean(s.imageUrl));

  const resolvedBgUrl = primarySlot?.imageUrl || null;
  const hasBgImage = Boolean(resolvedBgUrl);
  const textColor = hasBgImage ? '#FAF5EE' : colors.text;
  const accentColor = hasBgImage ? '#F26B5E' : colors.accent;
  const dividerColor = hasBgImage ? 'rgba(255, 255, 255, 0.22)' : colors.border;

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
        color: textColor,
        borderColor: dividerColor,
      }}
    >
      {/* Smooth hero background reveal + subtle desktop parallax strictly when a background image is uploaded */}
      {hasBgImage && resolvedBgUrl && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <ParallaxLayer range={16}>
              <motion.div
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, ease: EASE_SMOOTH }}
                className="h-full w-full bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url("${resolvedBgUrl}")` }}
              />
            </ParallaxLayer>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1A0E08]/72 via-[#1A0E08]/58 to-[#1A0E08]/80"
          />
        </>
      )}

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-3xl">
          <FadeSlideIn immediate delay={0.06} duration={0.62} y={12}>
            <p
              className="text-xs sm:text-sm font-semibold tracking-wide"
              style={{ color: accentColor }}
            >
              {heroEyebrow}
            </p>
          </FadeSlideIn>

          <FadeSlideIn immediate delay={0.14} duration={0.72} y={16}>
            <h1
              className={`font-display headline-balance mt-4 text-4xl font-semibold tracking-tight leading-[1.08] sm:text-5xl lg:text-[3.75rem] ${
                hasBgImage ? 'drop-shadow-sm' : ''
              }`}
            >
              {settings.businessName}
            </h1>
          </FadeSlideIn>

          <FadeSlideIn immediate delay={0.22} duration={0.72} y={16}>
            <p
              className={`headline-balance mt-4 font-display text-xl sm:text-2xl font-normal leading-snug ${
                hasBgImage ? 'text-white/95 drop-shadow-sm' : 'opacity-90'
              }`}
            >
              {heroTitle}
            </p>
          </FadeSlideIn>

          <FadeSlideIn immediate delay={0.3} duration={0.7} y={14}>
            <p
              className={`mt-5 max-w-2xl text-base leading-relaxed ${
                hasBgImage ? 'text-[#F5EFE6]/90' : 'opacity-80'
              }`}
            >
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
                  borderColor: hasBgImage ? 'rgba(255, 255, 255, 0.38)' : colors.border,
                  backgroundColor: hasBgImage ? 'rgba(27, 16, 10, 0.35)' : 'transparent',
                  color: textColor,
                }}
              >
                {heroSecondaryButtonText}
              </button>
            </div>
          </FadeSlideIn>

          <FadeSlideIn immediate delay={0.46} duration={0.65} y={12}>
            <div
              className="mt-10 flex items-center gap-3 border-t pt-5 text-sm"
              style={{ borderColor: dividerColor }}
            >
              <Clock className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
              <div className="min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="font-semibold">{openStatus.headline}</span>
                {openStatus.detail && (
                  <>
                    <span aria-hidden="true" className="opacity-50">
                      ·
                    </span>
                    <span className={hasBgImage ? 'text-[#F5EFE6]/85' : 'opacity-75'}>
                      {openStatus.detail}
                    </span>
                  </>
                )}
              </div>
            </div>
          </FadeSlideIn>
        </div>

        {/* Optional additional slots added explicitly under hero section (rendered only when uploaded) */}
        {filledExtraHeroSlots.length > 0 && (
          <div
            className={`mt-8 grid gap-3 sm:gap-4 ${
              filledExtraHeroSlots.length === 1
                ? 'grid-cols-1 max-w-sm'
                : filledExtraHeroSlots.length === 2
                ? 'grid-cols-2 max-w-xl'
                : 'grid-cols-2 sm:grid-cols-3 max-w-3xl'
            }`}
          >
            {filledExtraHeroSlots.map((slot, idx) => (
              <RevealItem key={slot.id} immediate delay={0.48 + idx * 0.08} duration={0.7}>
                <div
                  className="group aspect-[16/10] overflow-hidden rounded-xl border"
                  style={{
                    backgroundColor: hasBgImage ? 'rgba(27, 16, 10, 0.45)' : colors.cardBg,
                    borderColor: dividerColor,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(slot.imageUrl, slot.caption || slot.label)}
                    className="block h-full w-full"
                  >
                    <SmartImage
                      src={slot.imageUrl}
                      alt={slot.caption || slot.label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out sm:group-hover:scale-[1.04]"
                    />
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
            style={{ borderColor: dividerColor }}
          >
          <div className="flex items-start gap-3 min-w-0">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accentColor }} />
            <div className="min-w-0">
              <p className={`text-xs ${hasBgImage ? 'text-[#F5EFE6]/75' : 'opacity-60'}`}>
                {t.locationLabel}
              </p>
              <p className="mt-0.5 text-sm font-medium break-words">{settings.address}</p>
              <p className={`text-xs break-words ${hasBgImage ? 'text-[#F5EFE6]/80' : 'opacity-70'}`}>
                {settings.locationLine}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 min-w-0">
            <Phone className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accentColor }} />
            <div className="min-w-0">
              <p className={`text-xs ${hasBgImage ? 'text-[#F5EFE6]/75' : 'opacity-60'}`}>
                {t.phoneLabel}
              </p>
              <a
                href={sanitizeTelephoneHref(settings.phone)}
                dir="ltr"
                className="mt-0.5 inline-block font-mono-tabular text-sm font-medium hover:underline break-all"
              >
                {settings.phone}
              </a>
              <p className={`text-xs break-words ${hasBgImage ? 'text-[#F5EFE6]/80' : 'opacity-70'}`}>
                {t.serviceSummary}
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <p className={`text-xs ${hasBgImage ? 'text-[#F5EFE6]/75' : 'opacity-60'}`}>
              {t.priceRangeLabel}
            </p>
            <p className="mt-0.5 font-mono-tabular text-sm font-medium break-words">{priceRange}</p>
            <p className={`text-xs break-words ${hasBgImage ? 'text-[#F5EFE6]/80' : 'opacity-70'}`}>
              {t.cashOnly}
            </p>
          </div>

          <div className="min-w-0">
            <p className={`text-xs ${hasBgImage ? 'text-[#F5EFE6]/75' : 'opacity-60'}`}>
              {t.kitchenServiceLabel}
            </p>
            <p className="mt-0.5 text-sm font-medium break-words">{t.kitchenServiceValue}</p>
            <p className={`text-xs break-words ${hasBgImage ? 'text-[#F5EFE6]/80' : 'opacity-70'}`}>
              {t.kitchenServiceSub}
            </p>
          </div>
        </div>
        </FadeSlideIn>
      </div>
    </section>
  );
};
