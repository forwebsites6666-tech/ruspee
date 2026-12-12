import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, SectionColors } from '../types.ts';
import { getSectionThemeVars } from '../utils/colors.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { LanguageSelector } from './LanguageSelector.tsx';
import { EASE_SMOOTH } from './MotionPrimitives.tsx';

interface NavbarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  businessName: string;
  logoUrl?: string | null;
  colors: SectionColors;
  activeView: 'home' | 'menu';
  showGallery?: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onChangeLang,
  businessName,
  logoUrl,
  colors: rawColors,
  activeView,
  showGallery = true,
  onNavigateHome,
  onNavigateMenu,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const colors = getSectionThemeVars('hero', rawColors);
  const t = UI_TRANSLATIONS[lang];

  const handleLinkClick = (sectionId?: string) => {
    setMobileOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b transition-colors"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-6 sm:py-3.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Official Logo + brand wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick()}
            className="min-w-0 inline-flex items-center gap-2 sm:gap-2.5 font-display text-[15px] sm:text-xl font-semibold tracking-tight leading-tight text-start focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{ color: colors.text }}
          >
            {logoUrl && (
              <motion.span
                className="inline-flex shrink-0"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: EASE_SMOOTH }}
              >
                <BrandLogo
                  src={logoUrl}
                  alt={businessName}
                  circleClassName="h-8 w-8 sm:h-10 sm:w-10"
                  customClassName="h-8 sm:h-10 w-auto max-w-[110px] sm:max-w-[140px] object-contain"
                />
              </motion.span>
            )}
            <motion.span
              className="break-words sm:whitespace-nowrap"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE_SMOOTH }}
            >
              {businessName}
            </motion.span>
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => handleLinkClick('about')}
              className="nav-link-underline whitespace-nowrap shrink-0 opacity-85 hover:opacity-100"
              style={{ color: colors.text }}
            >
              {t.nav.about}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('featured')}
              className="nav-link-underline whitespace-nowrap shrink-0 opacity-85 hover:opacity-100"
              style={{ color: colors.text }}
            >
              {t.nav.featured}
            </button>
            {showGallery && (
              <button
                type="button"
                onClick={() => handleLinkClick('gallery')}
                className="nav-link-underline whitespace-nowrap shrink-0 opacity-85 hover:opacity-100"
                style={{ color: colors.text }}
              >
                {t.nav.gallery}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleLinkClick('contact-footer')}
              className="nav-link-underline whitespace-nowrap shrink-0 opacity-85 hover:opacity-100"
              style={{ color: colors.text }}
            >
              {t.nav.visit}
            </button>
          </nav>

          {/* Zone 3: Language selector + 1 primary action + mobile menu button */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden lg:block">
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
            <div className="hidden sm:block lg:hidden">
              <LanguageSelector
                lang={lang}
                onChange={onChangeLang}
                variant="compact"
                bgColor={colors.bg}
                optionBgColor={colors.bg}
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
              className="btn-interactive px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0"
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
              className="btn-interactive md:hidden inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border shrink-0"
              style={{ borderColor: colors.border, color: colors.text, backgroundColor: colors.bg }}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Always-visible language switcher row on small phones (< 640px) to avoid top-bar clipping */}
        <div
          className="mt-2 flex sm:hidden items-center justify-end border-t pt-2"
          style={{ borderColor: colors.border }}
        >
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
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="md:hidden overflow-hidden border-t"
            style={{ backgroundColor: colors.bg, color: colors.text, borderColor: colors.border }}
          >
            <div className="px-4 py-3 space-y-1.5">
              <button
                type="button"
                onClick={() => handleLinkClick('about')}
                className="block w-full text-start py-2.5 px-2 text-sm font-medium rounded-lg opacity-85 hover:opacity-100 transition-opacity"
                style={{ color: colors.text }}
              >
                {t.nav.about}
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('featured')}
                className="block w-full text-start py-2.5 px-2 text-sm font-medium rounded-lg opacity-85 hover:opacity-100 transition-opacity"
                style={{ color: colors.text }}
              >
                {t.nav.featured}
              </button>
              {showGallery && (
                <button
                  type="button"
                  onClick={() => handleLinkClick('gallery')}
                  className="block w-full text-start py-2.5 px-2 text-sm font-medium rounded-lg opacity-85 hover:opacity-100 transition-opacity"
                  style={{ color: colors.text }}
                >
                  {t.nav.gallery}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLinkClick('contact-footer')}
                className="block w-full text-start py-2.5 px-2 text-sm font-medium rounded-lg opacity-85 hover:opacity-100 transition-opacity"
                style={{ color: colors.text }}
              >
                {t.nav.visit}
              </button>
              <div className="hidden sm:block pt-2 border-t" style={{ borderColor: colors.border }}>
                <LanguageSelector
                  lang={lang}
                  onChange={(nextLang) => {
                    onChangeLang(nextLang);
                    setMobileOpen(false);
                  }}
                  variant="buttons"
                  bgColor={colors.bg}
                  optionBgColor={colors.bg}
                  borderColor={colors.border}
                  textColor={colors.text}
                  accentColor={colors.accent}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
