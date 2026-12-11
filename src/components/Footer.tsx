import React from 'react';
import { Clock, Instagram, MapPin, Phone } from 'lucide-react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, SiteSettings } from '../types.ts';
import { computeOpenStatus, sanitizeTelephoneHref } from '../utils/hours.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { LanguageSelector } from './LanguageSelector.tsx';

interface FooterProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  settings: SiteSettings;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateMenu: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  onChangeLang,
  settings,
  onNavigateHome,
  onNavigateMenu,
  onOpenAdmin,
}) => {
  const colors = settings.colors.footer;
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
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Contact */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              {settings.logoUrl && (
                <BrandLogo
                  src={settings.logoUrl}
                  alt={settings.businessName}
                  circleClassName="h-12 w-12"
                  customClassName="h-12 w-auto max-w-[160px] object-contain rounded-md"
                />
              )}
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {settings.businessName}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed opacity-75">
              {footerTagline}
            </p>

            <div className="space-y-3 pt-2 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                <div>
                  <p className="font-medium">{settings.address}</p>
                  <p className="text-xs opacity-70">{settings.locationLine}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                <a
                  href={sanitizeTelephoneHref(settings.phone)}
                  dir="ltr"
                  className="font-mono-tabular font-medium hover:underline"
                >
                  {settings.phone}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Instagram className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:underline"
                >
                  {t.footer.instagram}
                </a>
              </div>
            </div>
          </div>

          {/* Opening Hours */}
          <div className="md:col-span-4">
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
                  className="flex items-center justify-between border-b pb-1.5"
                  style={{ borderColor: colors.border }}
                >
                  <dt className="opacity-80">{t.days[day.day] || day.day}</dt>
                  <dd dir="ltr" className="font-mono-tabular text-xs font-medium">
                    {day.isOpen ? day.label : t.footer.closed}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Navigation & Language */}
          <div className="md:col-span-3 space-y-6">
            <div>
              <h3 className="text-sm font-semibold">{t.footer.navigation}</h3>
              <ul className="mt-4 space-y-2.5 text-sm opacity-80">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateHome()}
                    className="hover:opacity-100 hover:underline underline-offset-4"
                  >
                    {t.nav.home}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateHome('about')}
                    className="hover:opacity-100 hover:underline underline-offset-4"
                  >
                    {t.nav.about}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateHome('featured')}
                    className="hover:opacity-100 hover:underline underline-offset-4"
                  >
                    {t.nav.featured}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onNavigateMenu}
                    className="hover:opacity-100 hover:underline underline-offset-4"
                  >
                    {t.nav.fullMenu}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateHome('gallery')}
                    className="hover:opacity-100 hover:underline underline-offset-4"
                  >
                    {t.nav.gallery}
                  </button>
                </li>
              </ul>
            </div>

            <div className="pt-2">
              <LanguageSelector
                lang={lang}
                onChange={onChangeLang}
                variant="buttons"
                borderColor={colors.border}
                textColor={colors.text}
                accentColor={colors.accent}
              />
            </div>
          </div>
        </div>

        {/* Bottom bar with discreet Admin entry */}
        <div
          className="mt-12 flex flex-col gap-3 border-t pt-6 text-xs opacity-60 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: colors.border }}
        >
          <p>
            © {new Date().getFullYear()} {settings.businessName} · {settings.locationLine}
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="self-start sm:self-auto text-[11px] opacity-65 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {t.footer.admin}
          </button>
        </div>
      </div>
    </footer>
  );
};
