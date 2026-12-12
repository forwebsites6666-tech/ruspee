/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AboutSection, FeaturesSection, ReviewsHighlightsSection } from './components/AboutSection.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { AdminLogin } from './components/AdminLogin.tsx';
import { BrandLogo } from './components/BrandLogo.tsx';
import { FeaturedMenuSection } from './components/FeaturedMenuSection.tsx';
import { Footer } from './components/Footer.tsx';
import { FullMenuPage } from './components/FullMenuPage.tsx';
import { GallerySection } from './components/GallerySection.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { Lightbox, type LightboxItem } from './components/Lightbox.tsx';
import { Navbar } from './components/Navbar.tsx';
import { OFFICIAL_LOGO_URL } from './data/defaultSiteData.ts';
import { UI_TRANSLATIONS } from './i18n/translations.ts';
import type { AuthStatus, Language, SiteData, ThemeColorsMap } from './types.ts';
import {
  fetchSiteData,
  getAuthStatusApi,
  hasAdminSessionToken,
  signOutAdmin,
  subscribeToSiteUpdates,
} from './utils/api.ts';
import { applyPublicThemeVariables, themeVar } from './utils/colors.ts';

type AppRoute = 'home' | 'menu' | 'admin';

const LANG_STORAGE_KEY = 'ruspees_lang';

function resolveInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'fr' || saved === 'ar') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function resolveRouteFromPath(pathname: string): AppRoute {
  if (pathname.startsWith('/menu')) return 'menu';
  if (pathname.startsWith('/admin')) return 'admin';
  return 'home';
}

export default function App() {
  const [lang, setLangState] = useState<Language>(() => resolveInitialLanguage());
  const [route, setRoute] = useState<AppRoute>(() => resolveRouteFromPath(window.location.pathname));
  const [siteData, setSiteData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [authReady, setAuthReady] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [previewColors, setPreviewColors] = useState<ThemeColorsMap | null>(null);

  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const refreshSiteSilent = useCallback(async () => {
    try {
      const data = await fetchSiteData();
      setSiteData(data);
    } catch {
      // Keep current rendered data on transient reconnect errors
    }
  }, []);

  const loadSite = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchSiteData();
      setSiteData(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load website data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSite();
    const unsubscribe = subscribeToSiteUpdates(() => {
      void refreshSiteSilent();
    });

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshSiteSilent();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [loadSite, refreshSiteSilent]);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const status = await getAuthStatusApi();
      setAuthStatus(status);
      setIsAdminAuthenticated(Boolean(status.authenticated) && hasAdminSessionToken());
    } catch {
      setAuthStatus(null);
      setIsAdminAuthenticated(false);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    if (route === 'admin') {
      setAuthReady(false);
      void refreshAuthStatus();
    }
  }, [route, refreshAuthStatus]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((nextRoute: AppRoute, sectionId?: string) => {
    const targetPath = nextRoute === 'home' ? '/' : nextRoute === 'menu' ? '/menu' : '/admin';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);

    if (nextRoute === 'home' && sectionId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openSingleLightbox = useCallback((url: string, title?: string, subtitle?: string) => {
    setLightboxItems([{ url, title, subtitle }]);
    setLightboxIndex(0);
  }, []);

  const openMultiLightbox = useCallback((items: LightboxItem[], index: number) => {
    setLightboxItems(items);
    setLightboxIndex(index);
  }, []);

  const effectiveColors = route === 'admin' ? null : (previewColors ?? siteData?.settings.colors ?? null);

  useLayoutEffect(() => {
    applyPublicThemeVariables(
      effectiveColors,
      route === 'admin' ? (isAdminAuthenticated ? '#1B100A' : '#27170E') : '#FFFFFF'
    );
  }, [effectiveColors, isAdminAuthenticated, route]);

  const tApp = UI_TRANSLATIONS[lang].app;

  if (loading) {
    return (
      <div
        className="public-site min-h-screen flex items-center justify-center p-6"
        style={{
          backgroundColor: themeVar('hero', 'bg', '#FFFFFF'),
          color: themeVar('hero', 'text', '#362115'),
        }}
      >
        <div className="text-center space-y-3">
          <BrandLogo src={OFFICIAL_LOGO_URL} alt="Ruspee's Ain Allah" circleClassName="h-14 w-14 mx-auto" />
          <p className="font-display text-2xl font-semibold">Ruspee&apos;s Ain Allah</p>
          <p className="text-xs opacity-65">{tApp.loading}</p>
        </div>
      </div>
    );
  }

  if (loadError || !siteData) {
    return (
      <div
        className="public-site min-h-screen flex items-center justify-center p-6"
        style={{
          backgroundColor: themeVar('about', 'bg', '#F5EFE6'),
          color: themeVar('about', 'text', '#362115'),
        }}
      >
        <div
          className="max-w-md rounded-2xl border p-8 text-center space-y-4"
          style={{
            backgroundColor: themeVar('about', 'cardBg', '#FFFFFF'),
            borderColor: themeVar('about', 'border', '#DFD1BD'),
          }}
        >
          <h1 className="font-display text-2xl font-semibold">{tApp.unableToLoad}</h1>
          <p className="text-sm opacity-75">{loadError || 'Database connection error.'}</p>
          <button
            type="button"
            onClick={loadSite}
            className="rounded-lg px-5 py-2.5 text-sm font-semibold"
            style={{
              backgroundColor: themeVar('hero', 'buttonBg', '#B91C1C'),
              color: themeVar('hero', 'buttonText', '#FFFFFF'),
            }}
          >
            {tApp.retry}
          </button>
        </div>
      </div>
    );
  }

  if (route === 'admin') {
    if (!authReady || !isAdminAuthenticated) {
      return (
        <AdminLogin
          lang={lang}
          onChangeLang={setLang}
          businessName={siteData.settings.businessName}
          logoUrl={siteData.settings.logoUrl}
          authReady={authReady}
          authStatus={authStatus}
          onAuthenticated={(nextStatus) => {
            setAuthStatus(nextStatus);
            setIsAdminAuthenticated(true);
            setAuthReady(true);
          }}
          onCancel={() => {
            setPreviewColors(null);
            navigateTo('home');
          }}
        />
      );
    }

    return (
      <AdminDashboard
        lang={lang}
        onChangeLang={setLang}
        siteData={siteData}
        authStatus={authStatus}
        onUpdateSiteData={(updater) => {
          setSiteData((prev) => (prev ? updater(prev) : prev));
        }}
        onLiveColorsPreview={(colors) => setPreviewColors(colors)}
        onViewPublicHome={() => navigateTo('home')}
        onViewPublicMenu={() => navigateTo('menu')}
        onLogout={() => {
          signOutAdmin();
          setIsAdminAuthenticated(false);
          setPreviewColors(null);
          navigateTo('home');
        }}
      />
    );
  }

  const effectiveSettings = previewColors
    ? { ...siteData.settings, colors: previewColors }
    : siteData.settings;

  const heroSlots = siteData.decorativeSlots.filter((s) => s.section === 'hero');
  const aboutSlots = siteData.decorativeSlots.filter((s) => s.section === 'about');
  const gallerySlots = siteData.decorativeSlots.filter((s) => s.section === 'gallery');
  const extraSlots = siteData.decorativeSlots.filter((s) => s.section === 'extra');
  const hasGalleryImages =
    gallerySlots.some((s) => Boolean(s.imageUrl)) ||
    extraSlots.some((s) => Boolean(s.imageUrl)) ||
    siteData.galleryImages.length > 0;
  const showGallery = effectiveSettings.sectionVisibility.gallery && hasGalleryImages;

  return (
    <MotionConfig reducedMotion="user">
      <div className="public-site min-h-screen flex flex-col">
        {isAdminAuthenticated && previewColors && (
          <div className="bg-[#362115] text-[#FAF5EE] px-4 py-2 text-xs font-semibold flex flex-wrap items-center justify-between gap-2 sm:gap-4">
            <span>{tApp.previewBanner}</span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigateTo('admin')}
                className="rounded bg-[#B91C1C] px-3 py-1 text-white"
              >
                {tApp.returnToAdmin}
              </button>
              <button
                type="button"
                onClick={() => setPreviewColors(null)}
                className="rounded border border-[#FAF5EE]/35 px-2.5 py-1"
              >
                {tApp.discardPreview}
              </button>
            </div>
          </div>
        )}

        <Navbar
          lang={lang}
          onChangeLang={setLang}
          businessName={effectiveSettings.businessName}
          logoUrl={effectiveSettings.logoUrl}
          colors={effectiveSettings.colors.hero}
          activeView={route === 'menu' ? 'menu' : 'home'}
          showGallery={showGallery}
          onNavigateHome={(sec) => navigateTo('home', sec)}
          onNavigateMenu={() => navigateTo('menu')}
        />

        {route === 'menu' ? (
          <FullMenuPage
            lang={lang}
            settings={effectiveSettings}
            categories={siteData.categories}
            products={siteData.products}
            onBackHome={() => navigateTo('home')}
            onOpenLightbox={openSingleLightbox}
          />
        ) : (
          <main className="flex-1">
            <HeroSection
              lang={lang}
              settings={effectiveSettings}
              heroSlots={heroSlots}
              onOpenFullMenu={() => navigateTo('menu')}
              onScrollToVisit={() => navigateTo('home', 'contact-footer')}
              onOpenLightbox={openSingleLightbox}
            />

            {effectiveSettings.sectionOrder.map((secKey) => {
              if (!effectiveSettings.sectionVisibility[secKey]) return null;
              if (secKey === 'about') {
                return (
                  <AboutSection
                    key="about"
                    lang={lang}
                    settings={effectiveSettings}
                    aboutSlots={aboutSlots}
                    onOpenLightbox={openSingleLightbox}
                  />
                );
              }
              if (secKey === 'features') {
                return <FeaturesSection key="features" lang={lang} settings={effectiveSettings} />;
              }
              if (secKey === 'featured') {
                return (
                  <FeaturedMenuSection
                    key="featured"
                    lang={lang}
                    settings={effectiveSettings}
                    categories={siteData.categories}
                    products={siteData.products}
                    onOpenFullMenu={() => navigateTo('menu')}
                    onOpenLightbox={openSingleLightbox}
                  />
                );
              }
              if (secKey === 'reviews') {
                return <ReviewsHighlightsSection key="reviews" lang={lang} settings={effectiveSettings} />;
              }
              if (secKey === 'gallery') {
                return (
                  <GallerySection
                    key="gallery"
                    lang={lang}
                    settings={effectiveSettings}
                    gallerySlots={gallerySlots}
                    extraDecorativeSlots={extraSlots}
                    galleryImages={siteData.galleryImages}
                    onOpenGalleryLightbox={openMultiLightbox}
                  />
                );
              }
              return null;
            })}
          </main>
        )}

        <Footer
          lang={lang}
          onChangeLang={setLang}
          settings={effectiveSettings}
          showGallery={showGallery}
          onNavigateHome={(sec) => navigateTo('home', sec)}
          onNavigateMenu={() => navigateTo('menu')}
          onOpenAdmin={() => navigateTo('admin')}
        />

        <Lightbox
          lang={lang}
          items={lightboxItems}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
        />
      </div>
    </MotionConfig>
  );
}
