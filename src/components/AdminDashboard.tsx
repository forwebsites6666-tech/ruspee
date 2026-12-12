import React, { useState } from 'react';
import {
  ExternalLink,
  Image as ImageIcon,
  Images,
  Lock,
  LogOut,
  Palette,
  Settings,
  UtensilsCrossed,
} from 'lucide-react';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { AuthStatus, Language, SiteData, ThemeColorsMap } from '../types.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { LanguageSelector } from './LanguageSelector.tsx';
import { AdminDecorativeTab } from './admin/AdminDecorativeTab.tsx';
import { AdminDesignTab } from './admin/AdminDesignTab.tsx';
import { AdminGalleryTab } from './admin/AdminGalleryTab.tsx';
import { AdminGeneralTab } from './admin/AdminGeneralTab.tsx';
import { AdminMenuTab } from './admin/AdminMenuTab.tsx';
import { AdminPasswordTab } from './admin/AdminPasswordTab.tsx';

type AdminTab = 'general' | 'decorative' | 'menu' | 'gallery' | 'design' | 'password';

interface AdminDashboardProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  siteData: SiteData;
  authStatus: AuthStatus | null;
  onUpdateSiteData: (updater: (prev: SiteData) => SiteData) => void;
  onLiveColorsPreview: (colors: ThemeColorsMap | null) => void;
  onViewPublicHome: () => void;
  onViewPublicMenu: () => void;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  lang,
  onChangeLang,
  siteData,
  authStatus,
  onUpdateSiteData,
  onLiveColorsPreview,
  onViewPublicHome,
  onViewPublicMenu,
  onLogout,
}) => {
  const t = UI_TRANSLATIONS[lang].admin;
  const [activeTab, setActiveTab] = useState<AdminTab>('general');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'general', label: t.tabs.general, icon: Settings },
    { id: 'decorative', label: t.tabs.decorative, icon: ImageIcon },
    { id: 'menu', label: t.tabs.menu, icon: UtensilsCrossed },
    { id: 'gallery', label: t.tabs.gallery, icon: Images },
    { id: 'design', label: t.tabs.design, icon: Palette },
    { id: 'password', label: t.tabs.password, icon: Lock },
  ];

  const handleSuccess = (msg: string) => {
    setErrorMsg('');
    setSuccessMsg(msg);
  };

  const handleError = (msg: string) => {
    if (msg) setSuccessMsg('');
    setErrorMsg(msg);
  };

  return (
    <div className="admin-surface min-h-screen bg-[#1B100A] text-[#FAF5EE]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#3D2518] bg-[#27170E]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            {siteData.settings.logoUrl && (
              <BrandLogo
                src={siteData.settings.logoUrl}
                alt={siteData.settings.businessName}
                circleClassName="h-9 w-9"
                customClassName="h-8 w-auto max-w-[110px] object-contain"
              />
            )}
            <span className="font-display text-lg font-semibold text-white whitespace-nowrap shrink-0">
              {siteData.settings.businessName}
            </span>
            <span className="text-[#8A6751]" aria-hidden="true">
              /
            </span>
            <span className="text-xs sm:text-sm text-[#E5D8C6]/75 truncate">{t.ownerDashboard}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageSelector
              lang={lang}
              onChange={onChangeLang}
              variant="compact"
              surface="admin"
              optionBgColor="#27170E"
              borderColor="#4E3121"
              textColor="#FAF5EE"
              accentColor="#F26B5E"
            />
            <button
              type="button"
              onClick={onViewPublicHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#4E3121] bg-[#341F13] px-3 py-2 text-xs font-medium text-[#FAF5EE] hover:bg-[#462C1D] whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{t.viewWebsite}</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#4E3121] px-3 py-2 text-xs font-medium text-[#E5D8C6] hover:bg-[#341F13] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav className="flex flex-row gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className={`inline-flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-start text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#B91C1C] text-white font-semibold'
                        : 'text-[#E5D8C6]/80 hover:bg-[#27170E] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Workspace */}
          <main className="lg:col-span-9 min-w-0">
            {errorMsg && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
              >
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div
                role="status"
                className="mb-6 rounded-xl border border-emerald-600/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200"
              >
                {successMsg}
              </div>
            )}

            {activeTab === 'general' && (
              <AdminGeneralTab
                lang={lang}
                settings={siteData.settings}
                onSaved={(updated) => onUpdateSiteData((prev) => ({ ...prev, settings: updated }))}
                onError={handleError}
                onSuccess={handleSuccess}
              />
            )}

            {activeTab === 'decorative' && (
              <AdminDecorativeTab
                lang={lang}
                slots={siteData.decorativeSlots}
                onUpdated={(decorativeSlots) =>
                  onUpdateSiteData((prev) => ({ ...prev, decorativeSlots }))
                }
                onError={handleError}
                onSuccess={handleSuccess}
              />
            )}

            {activeTab === 'menu' && (
              <AdminMenuTab
                lang={lang}
                categories={siteData.categories}
                products={siteData.products}
                onUpdated={(patch) => onUpdateSiteData((prev) => ({ ...prev, ...patch }))}
                onPreviewFullMenu={onViewPublicMenu}
                onError={handleError}
                onSuccess={handleSuccess}
              />
            )}

            {activeTab === 'gallery' && (
              <AdminGalleryTab
                lang={lang}
                images={siteData.galleryImages}
                onUpdated={(galleryImages) =>
                  onUpdateSiteData((prev) => ({ ...prev, galleryImages }))
                }
                onError={handleError}
                onSuccess={handleSuccess}
              />
            )}

            {activeTab === 'design' && (
              <AdminDesignTab
                lang={lang}
                siteData={siteData}
                onSaved={(updated) => onUpdateSiteData((prev) => ({ ...prev, settings: updated }))}
                onLivePreview={onLiveColorsPreview}
                onPreviewSite={onViewPublicHome}
                onError={handleError}
                onSuccess={handleSuccess}
              />
            )}

            {activeTab === 'password' && (
              <AdminPasswordTab
                lang={lang}
                authStatus={authStatus}
                onLogout={onLogout}
                onError={handleError}
                onSuccess={handleSuccess}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
