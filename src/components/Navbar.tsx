import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, SectionColors } from '../types.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { LanguageSelector } from './LanguageSelector.tsx';

interface NavbarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  businessName: string;
  logoUrl?: string | null;
  colors: SectionColors;
  activeView: 'home' | 'menu';
  onNavigateHome: (sectionId?: string) => void;
  onNavigateMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onChangeLang,
  businessName,
  logoUrl,
  colors,
  activeView,
  onNavigateHome,
  onNavigateMenu,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_TRANSLATIONS[lang];

  const handleLinkClick = (sectionId?: string) => {
    setMobileOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: `${colors.bg}EE`,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Official Logo + Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick()}
          className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 text-start focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ color: colors.text }}
        >
          {logoUrl && (
            <BrandLogo
              src={logoUrl}
              alt={businessName}
              circleClassName="h-9 w-9 sm:h-10 sm:w-10"
              customClassName="h-9 sm:h-10 w-auto max-w-[140px] object-contain"
            />
          )}
          <span>{businessName}</span>
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => handleLinkClick('about')}
            className="whitespace-nowrap shrink-0 opacity-80 transition-opacity hover:opacity-100 hover:underline underline-offset-4"
          >
            {t.nav.about}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('featured')}
            className="whitespace-nowrap shrink-0 opacity-80 transition-opacity hover:opacity-100 hover:underline underline-offset-4"
          >
            {t.nav.featured}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('gallery')}
            className="whitespace-nowrap shrink-0 opacity-80 transition-opacity hover:opacity-100 hover:underline underline-offset-4"
          >
            {t.nav.gallery}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('contact-footer')}
            className="whitespace-nowrap shrink-0 opacity-80 transition-opacity hover:opacity-100 hover:underline underline-offset-4"
          >
            {t.nav.visit}
          </button>
        </nav>

        {/* Zone 3: Language selector + 1 primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden lg:block">
            <LanguageSelector
              lang={lang}
              onChange={onChangeLang}
              variant="buttons"
              borderColor={colors.border}
              textColor={colors.text}
              accentColor={colors.accent}
            />
          </div>
          <div className="lg:hidden">
            <LanguageSelector
              lang={lang}
              onChange={onChangeLang}
              variant="compact"
              borderColor={colors.border}
              textColor={colors.text}
              accentColor={colors.accent}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              if (activeView === 'menu') {
                onNavigateHome();
              } else {
                onNavigateMenu();
              }
            }}
            className="px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
            }}
          >
            {activeView === 'menu' ? t.nav.backHome : t.nav.fullMenu}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border shrink-0"
            style={{ borderColor: colors.border, color: colors.text }}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="md:hidden border-t px-4 py-4 space-y-2"
          style={{ backgroundColor: colors.bg, borderColor: colors.border }}
        >
          <button
            type="button"
            onClick={() => handleLinkClick('about')}
            className="block w-full text-start py-2.5 px-2 text-sm font-medium rounded-lg"
          >
            {t.nav.about}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('featured')}
            className="block w-full text-start py-2.5 px-2 text-sm font-medium rounded-lg"
          >
            {t.nav.featured}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('gallery')}
            className="block w-full text-start py-2.5 px-2 text-sm font-medium rounded-lg"
          >
            {t.nav.gallery}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('contact-footer')}
            className="block w-full text-start py-2.5 px-2 text-sm font-medium rounded-lg"
          >
            {t.nav.visit}
          </button>
          <div className="pt-2 border-t" style={{ borderColor: colors.border }}>
            <LanguageSelector
              lang={lang}
              onChange={(nextLang) => {
                onChangeLang(nextLang);
                setMobileOpen(false);
              }}
              variant="buttons"
              borderColor={colors.border}
              textColor={colors.text}
              accentColor={colors.accent}
            />
          </div>
        </div>
      )}
    </header>
  );
};
