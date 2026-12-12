import React from 'react';
import { Clock, Instagram, MapPin, Phone } from 'lucide-react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, SiteSettings } from '../types.ts';
import { getSectionThemeVars } from '../utils/colors.ts';
import { computeOpenStatus, sanitizeTelephoneHref } from '../utils/hours.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { LanguageSelector } from './LanguageSelector.tsx';
import { FadeSlideIn } from './MotionPrimitives.tsx';

interface FooterProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  settings: SiteSettings;
  showGallery?: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateMenu: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  onChangeLang,
  settings,
  showGallery = true,
  onNavigateHome,
  onNavigateMenu,
  onOpenAdmin,
}) => {
  const colors = getSectionThemeVars('footer', settings.colors.footer);
  const t = UI_TRANSLATIONS[lang];
  const openStatus = computeOpenStatus(settings.openingHours, lang);
  const footerTagline = getLocalizedField(settings, 'footerTagline', lang);

  return (
    <footer
      id="contact-footer"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Contact */}
          <FadeSlideIn delay={0.04} duration={0.65} className="md:col-span-5 space-y-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0">
              {settings.logoUrl && (
                <BrandLogo
                  src={settings.logoUrl}
                  alt={settings.businessName}
                  circleClassName="h-12 w-12"
                  customClassName="h-12 w-auto max-w-[160px] object-contain rounded-md"
                />
              )}
              <h2 className="font-display text-2xl font-semibold tracking-tight break-words min-w-0">
                {settings.businessName}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed opacity-75 break-words">
              {footerTagline}
            </p>

            <div className="space-y-3 pt-2 text-sm">
              <div className="flex items-start gap-3 min-w-0">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                <div className="min-w-0">
                  <p className="font-medium break-words">{settings.address}</p>
                  <p className="text-xs opacity-70 break-words">{settings.locationLine}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 min-w-0">
                <Phone className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                <a
                  href={sanitizeTelephoneHref(settings.phone)}
                  dir="ltr"
                  className="nav-link-underline font-mono-tabular font-medium break-all"
                  style={{ color: colors.text }}
                >
                  {settings.phone}
                </a>
              </div>

              <div className="flex items-center gap-3 min-w-0">
                <Instagram className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-link-underline font-medium"
                  style={{ color: colors.text }}
                >
                  {t.footer.instagram}
                </a>
              </div>
            </div>
          </FadeSlideIn>

          {/* Opening Hours */}
          <FadeSlideIn delay={0.1} duration={0.65} className="md:col-span-4 min-w-0">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
              <h3 className="text-sm font-semibold">{t.footer.openingHours}</h3>
            </div>
            <p className="mt-1.5 text-xs opacity-75">
              {openStatus.headline}
              {openStatus.detail ? ` · ${openStatus.detail}` : ''}
            </p>

            <dl className="mt-4 space-y-2 text-sm">
              {settings.openingHours.map((day) => (
                <div
                  key={day.day}
                  className="flex items-center justify-between gap-3 border-b pb-1.5"
                  style={{ borderColor: colors.border }}
                >
                  <dt className="opacity-80 min-w-0 break-words">{t.days[day.day] || day.day}</dt>
                  <dd dir="ltr" className="font-mono-tabular text-xs font-medium shrink-0">
                    {day.isOpen ? day.label : t.footer.closed}
                  </dd>
                </div>
              ))}
            </dl>
          </FadeSlideIn>

          {/* Navigation & Language */}
          <FadeSlideIn delay={0.16} duration={0.65} className="md:col-span-3 space-y-6 min-w-0">
            <div>
              <h3 className="text-sm font-semibold">{t.footer.navigation}</h3>
              <ul className="mt-4 space-y-2.5 text-sm opacity-80">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateHome()}
                    className="nav-link-underline hover:opacity-100"
                    style={{ color: colors.text }}
                  >
                    {t.nav.home}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateHome('about')}
                    className="nav-link-underline hover:opacity-100"
                    style={{ color: colors.text }}
                  >
                    {t.nav.about}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateHome('featured')}
                    className="nav-link-underline hover:opacity-100"
                    style={{ color: colors.text }}
                  >
                    {t.nav.featured}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onNavigateMenu}
                    className="nav-link-underline hover:opacity-100"
                    style={{ color: colors.text }}
                  >
                    {t.nav.fullMenu}
                  </button>
                </li>
                {showGallery && (
                  <li>
                    <button
                      type="button"
                      onClick={() => onNavigateHome('gallery')}
                      className="nav-link-underline hover:opacity-100"
                      style={{ color: colors.text }}
                    >
                      {t.nav.gallery}
                    </button>
                  </li>
                )}
              </ul>
            </div>

            <div className="pt-2">
              <LanguageSelector
                lang={lang}
                onChange={onChangeLang}
                variant="buttons"
                bgColor={colors.bg}
                optionBgColor={colors.bg}
                borderColor={colors.border}
                textColor={colors.text}
                accentColor={colors.accent}
              />
            </div>
          </FadeSlideIn>
        </div>

        {/* Bottom bar with discreet Admin entry */}
        <FadeSlideIn delay={0.2} duration={0.6}>
          <div
            className="mt-10 sm:mt-12 flex flex-col gap-3 border-t pt-6 text-xs opacity-60 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: colors.border }}
          >
            <p className="break-words">
              © {new Date().getFullYear()} {settings.businessName} · {settings.locationLine}
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="btn-interactive self-start sm:self-auto text-[11px] opacity-65 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ color: colors.text }}
            >
              {t.footer.admin}
            </button>
          </div>
        </FadeSlideIn>
      </div>
    </footer>
  );
};
