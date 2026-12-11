import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { OFFICIAL_LOGO_URL } from '../../data/defaultSiteData.ts';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type { Language, LocalizedSiteContent, SiteSettings } from '../../types.ts';
import { optimizeImageFile, updateSettingsApi, uploadScopedImage } from '../../utils/api.ts';
import { BrandLogo } from '../BrandLogo.tsx';
import { formatTime12hFallback } from './adminHelpers.ts';

interface AdminGeneralTabProps {
  lang: Language;
  settings: SiteSettings;
  onSaved: (updated: SiteSettings) => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const AdminGeneralTab: React.FC<AdminGeneralTabProps> = ({
  lang,
  settings,
  onSaved,
  onError,
  onSuccess,
}) => {
  const t = UI_TRANSLATIONS[lang].admin.general;
  const decT = UI_TRANSLATIONS[lang].admin.decorative;
  const daysT = UI_TRANSLATIONS[lang].days;
  const [draft, setDraft] = useState<SiteSettings>(() => structuredClone(settings));
  const [copyLang, setCopyLang] = useState<Language>(lang);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [pendingLogo, setPendingLogo] = useState<{ file: File; previewUrl: string } | null>(null);

  const handleLogoChoose = async (file: File | undefined) => {
    if (!file) return;
    onError('');
    try {
      const { previewUrl } = await optimizeImageFile(file, 900);
      setPendingLogo({ file, previewUrl });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to preview logo.');
    }
  };

  const handleCommitPendingLogo = async () => {
    if (!pendingLogo) return;
    setUploadingLogo(true);
    onError('');
    try {
      const url = await uploadScopedImage(pendingLogo.file, 'branding');
      const updated = await updateSettingsApi({ logoUrl: url });
      onSaved(updated);
      setDraft((prev) => ({ ...prev, logoUrl: updated.logoUrl }));
      setPendingLogo(null);
      onSuccess(t.savedMsg);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to upload logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleLogoRemove = async () => {
    setUploadingLogo(true);
    onError('');
    try {
      const updated = await updateSettingsApi({ logoUrl: '' });
      onSaved(updated);
      setDraft((prev) => ({ ...prev, logoUrl: '' }));
      setPendingLogo(null);
      onSuccess(t.savedMsg);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to remove logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRestoreOfficialLogo = async () => {
    setUploadingLogo(true);
    onError('');
    try {
      const updated = await updateSettingsApi({ logoUrl: OFFICIAL_LOGO_URL });
      onSaved(updated);
      setDraft((prev) => ({ ...prev, logoUrl: OFFICIAL_LOGO_URL }));
      setPendingLogo(null);
      onSuccess(t.savedMsg);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to restore official logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    onError('');
    try {
      let nextDraft = draft;
      if (pendingLogo) {
        const uploadedLogoUrl = await uploadScopedImage(pendingLogo.file, 'branding');
        nextDraft = { ...draft, logoUrl: uploadedLogoUrl };
      }
      const updated = await updateSettingsApi(nextDraft);
      onSaved(updated);
      setDraft(structuredClone(updated));
      setPendingLogo(null);
      onSuccess(t.savedMsg);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.sectionOrder.length) return;
    const next = [...draft.sectionOrder];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setDraft({ ...draft, sectionOrder: next });
  };

  const updateHour = (idx: number, patch: Partial<SiteSettings['openingHours'][number]>) => {
    const next = draft.openingHours.map((h, i) => {
      if (i !== idx) return h;
      const merged = { ...h, ...patch };
      if (patch.isOpen === false) {
        merged.label = 'Closed';
      } else if (patch.openTime || patch.closeTime || patch.isOpen === true) {
        merged.label = `${formatTime12hFallback(merged.openTime)} – ${formatTime12hFallback(merged.closeTime)}`;
      }
      return merged;
    });
    setDraft({ ...draft, openingHours: next });
  };

  const getCopyValue = (field: keyof LocalizedSiteContent): string => {
    if (copyLang === 'en') return draft[field];
    return draft.localizedContent?.[copyLang]?.[field] ?? draft[field];
  };

  const setCopyValue = (field: keyof LocalizedSiteContent, value: string) => {
    if (copyLang === 'en') {
      setDraft({ ...draft, [field]: value });
      return;
    }
    setDraft({
      ...draft,
      localizedContent: {
        ...draft.localizedContent,
        [copyLang]: {
          ...draft.localizedContent?.[copyLang],
          [field]: value,
        },
      },
    });
  };

  const displayedLogo = pendingLogo ? pendingLogo.previewUrl : draft.logoUrl;

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-800 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">{t.title}</h2>
          <p className="text-sm text-neutral-400">{t.subtitle}</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 shrink-0"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? t.saving : t.saveAll}</span>
        </button>
      </div>

      {/* Business & Contact Details */}
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-5">
        <h3 className="text-base font-semibold text-white">{t.businessInfoTitle}</h3>

        {/* Official Logo */}
        <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {displayedLogo && (
              <div className="relative h-14 w-16 rounded-lg border border-neutral-800 bg-white p-1.5 flex items-center justify-center shrink-0">
                <BrandLogo
                  src={displayedLogo}
                  alt={draft.businessName}
                  circleClassName="h-11 w-11"
                  customClassName="max-h-full max-w-full object-contain"
                />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-white">{t.logoLabel}</p>
                {pendingLogo && (
                  <span className="rounded bg-amber-500/95 px-2 py-0.5 text-[10px] font-semibold text-black">
                    {decT.previewUnsaved}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-neutral-400 max-w-md">{t.logoHint}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingLogo ? t.uploadingLogo : displayedLogo ? t.replaceLogo : t.uploadLogo}</span>
              <input
                type="file"
                accept="image/*"
                disabled={uploadingLogo}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  handleLogoChoose(file);
                }}
              />
            </label>
            {pendingLogo && (
              <>
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={handleCommitPendingLogo}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#B91C1C] px-3 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{uploadingLogo ? t.uploadingLogo : decT.publish}</span>
                </button>
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => setPendingLogo(null)}
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 px-2.5 py-2 text-xs text-neutral-300 hover:bg-neutral-800"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{decT.cancelPreview}</span>
                </button>
              </>
            )}
            {draft.logoUrl !== OFFICIAL_LOGO_URL && (
              <button
                type="button"
                disabled={uploadingLogo}
                onClick={handleRestoreOfficialLogo}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-neutral-200 hover:bg-neutral-800"
              >
                <span>{t.restoreOfficialLogo}</span>
              </button>
            )}
            {draft.logoUrl && (
              <button
                type="button"
                disabled={uploadingLogo}
                onClick={handleLogoRemove}
                className="inline-flex items-center gap-1 rounded-lg border border-red-800/70 px-3 py-2 text-xs text-red-300 hover:bg-red-950/50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.removeLogo}</span>
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">{t.businessName}</label>
            <input
              type="text"
              value={draft.businessName}
              onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">{t.phone}</label>
            <input
              type="text"
              dir="ltr"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">{t.address}</label>
            <input
              type="text"
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">{t.locationLine}</label>
            <input
              type="text"
              value={draft.locationLine}
              onChange={(e) => setDraft({ ...draft, locationLine: e.target.value })}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">{t.instagramUrl}</label>
            <input
              type="url"
              dir="ltr"
              value={draft.instagramUrl}
              onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">{t.priceRange}</label>
            <input
              type="text"
              value={draft.priceRange}
              onChange={(e) => setDraft({ ...draft, priceRange: e.target.value })}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>
      </section>

      {/* Opening Hours */}
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-4">
        <h3 className="text-base font-semibold text-white">{t.openingHoursTitle}</h3>
        <div className="space-y-3">
          {draft.openingHours.map((day, idx) => (
            <div
              key={day.day}
              className="grid grid-cols-1 gap-3 rounded-lg border border-neutral-800 bg-neutral-950/70 p-3.5 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-3 font-medium text-sm text-white">
                {daysT[day.day] || day.day}
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={day.isOpen}
                    onChange={(e) => updateHour(idx, { isOpen: e.target.checked })}
                    className="h-4 w-4 accent-[#B91C1C]"
                  />
                  <span>{day.isOpen ? t.open : t.closed}</span>
                </label>
              </div>
              <div className="sm:col-span-3 flex items-center gap-2">
                <span className="text-xs text-neutral-500">{t.from}</span>
                <input
                  type="time"
                  disabled={!day.isOpen}
                  value={day.openTime}
                  onChange={(e) => updateHour(idx, { openTime: e.target.value })}
                  className="rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs text-white disabled:opacity-40"
                />
              </div>
              <div className="sm:col-span-4 flex items-center gap-2">
                <span className="text-xs text-neutral-500">{t.to}</span>
                <input
                  type="time"
                  disabled={!day.isOpen}
                  value={day.closeTime}
                  onChange={(e) => updateHour(idx, { closeTime: e.target.value })}
                  className="rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-xs text-white disabled:opacity-40"
                />
                <span dir="ltr" className="text-xs text-neutral-400 truncate">
                  {day.isOpen ? day.label : t.closed}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Website Headings, Texts & Buttons — Editable per language (EN / FR / AR) */}
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-white">{t.contentCopyTitle}</h3>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-neutral-400">{t.editingLangNotice}</span>
            <div className="inline-flex rounded-lg border border-neutral-700 bg-neutral-950 p-0.5">
              {(
                [
                  { code: 'en', label: t.langEnglish },
                  { code: 'fr', label: t.langFrench },
                  { code: 'ar', label: t.langArabic },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setCopyLang(opt.code)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    copyLang === opt.code
                      ? 'bg-[#B91C1C] text-white font-semibold'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div dir={copyLang === 'ar' ? 'rtl' : 'ltr'} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.heroEyebrow}</label>
              <input
                type="text"
                value={getCopyValue('heroEyebrow')}
                onChange={(e) => setCopyValue('heroEyebrow', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.heroTitle}</label>
              <input
                type="text"
                value={getCopyValue('heroTitle')}
                onChange={(e) => setCopyValue('heroTitle', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-neutral-400 mb-1.5">{t.heroIntro}</label>
              <textarea
                rows={3}
                value={getCopyValue('heroIntro')}
                onChange={(e) => setCopyValue('heroIntro', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.heroPrimaryBtn}</label>
              <input
                type="text"
                value={getCopyValue('heroPrimaryButtonText')}
                onChange={(e) => setCopyValue('heroPrimaryButtonText', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.heroSecondaryBtn}</label>
              <input
                type="text"
                value={getCopyValue('heroSecondaryButtonText')}
                onChange={(e) => setCopyValue('heroSecondaryButtonText', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.aboutSubheading}</label>
              <input
                type="text"
                value={getCopyValue('aboutSubheading')}
                onChange={(e) => setCopyValue('aboutSubheading', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.aboutHeading}</label>
              <input
                type="text"
                value={getCopyValue('aboutHeading')}
                onChange={(e) => setCopyValue('aboutHeading', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-neutral-400 mb-1.5">{t.aboutText}</label>
              <textarea
                rows={5}
                value={getCopyValue('aboutText')}
                onChange={(e) => setCopyValue('aboutText', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.featuredSubheading}</label>
              <input
                type="text"
                value={getCopyValue('featuredSubheading')}
                onChange={(e) => setCopyValue('featuredSubheading', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.featuredHeading}</label>
              <input
                type="text"
                value={getCopyValue('featuredHeading')}
                onChange={(e) => setCopyValue('featuredHeading', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.featuredBtn}</label>
              <input
                type="text"
                value={getCopyValue('featuredButtonText')}
                onChange={(e) => setCopyValue('featuredButtonText', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.gallerySubheading}</label>
              <input
                type="text"
                value={getCopyValue('gallerySubheading')}
                onChange={(e) => setCopyValue('gallerySubheading', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.galleryHeading}</label>
              <input
                type="text"
                value={getCopyValue('galleryHeading')}
                onChange={(e) => setCopyValue('galleryHeading', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.fullMenuHeading}</label>
              <input
                type="text"
                value={getCopyValue('fullMenuHeading')}
                onChange={(e) => setCopyValue('fullMenuHeading', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.fullMenuSubheading}</label>
              <input
                type="text"
                value={getCopyValue('fullMenuSubheading')}
                onChange={(e) => setCopyValue('fullMenuSubheading', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-neutral-400 mb-1.5">{t.footerTagline}</label>
              <input
                type="text"
                value={getCopyValue('footerTagline')}
                onChange={(e) => setCopyValue('footerTagline', e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section Visibility & Reordering */}
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-4">
        <h3 className="text-base font-semibold text-white">{t.sectionOrderTitle}</h3>
        <div className="space-y-2.5">
          {draft.sectionOrder.map((key, idx) => {
            const visible = draft.sectionVisibility[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-4 rounded-lg border border-neutral-800 bg-neutral-950 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-xs text-neutral-500">0{idx + 1}</span>
                  <span className="text-sm font-medium text-white">{t.sectionLabels[key]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        sectionVisibility: { ...draft.sectionVisibility, [key]: !visible },
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium border ${
                      visible
                        ? 'border-emerald-700/60 bg-emerald-950/50 text-emerald-300'
                        : 'border-neutral-700 bg-neutral-900 text-neutral-400'
                    }`}
                  >
                    {visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    <span>{visible ? t.visible : t.hidden}</span>
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    aria-label="Move section up"
                    className="rounded-md border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label="Move section down"
                    className="rounded-md border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Business Features Editor */}
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{t.featuresTitle}</h3>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                featureGroups: [
                  ...draft.featureGroups,
                  { id: `fg_${Date.now()}`, title: 'New Category', items: ['New Item'] },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.addGroup}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {draft.featureGroups.map((group, gIdx) => (
            <div key={group.id} className="rounded-lg border border-neutral-800 bg-neutral-950 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={group.title}
                  onChange={(e) => {
                    const next = draft.featureGroups.map((g, i) =>
                      i === gIdx ? { ...g, title: e.target.value } : g
                    );
                    setDraft({ ...draft, featureGroups: next });
                  }}
                  className="flex-1 rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      featureGroups: draft.featureGroups.filter((_, i) => i !== gIdx),
                    })
                  }
                  aria-label="Remove feature group"
                  className="rounded border border-neutral-700 p-1.5 text-red-400 hover:bg-red-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div>
                <label className="block text-[11px] text-neutral-400 mb-1">{t.itemsPerLine}</label>
                <textarea
                  rows={4}
                  value={group.items.join('\n')}
                  onChange={(e) => {
                    const items = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean);
                    const next = draft.featureGroups.map((g, i) => (i === gIdx ? { ...g, items } : g));
                    setDraft({ ...draft, featureGroups: next });
                  }}
                  className="w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-neutral-200"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Guest Highlights Editor */}
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">{t.reviewsTitle}</h3>
            <p className="text-xs text-neutral-400">{t.reviewsSub}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                reviewHighlights: [
                  ...draft.reviewHighlights,
                  { id: `rev_${Date.now()}`, title: 'New Highlight', summary: '' },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.addHighlight}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {draft.reviewHighlights.map((item, idx) => (
            <div key={item.id} className="rounded-lg border border-neutral-800 bg-neutral-950 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = draft.reviewHighlights.map((r, i) =>
                      i === idx ? { ...r, title: e.target.value } : r
                    );
                    setDraft({ ...draft, reviewHighlights: next });
                  }}
                  className="flex-1 rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      reviewHighlights: draft.reviewHighlights.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label="Remove highlight"
                  className="rounded border border-neutral-700 p-1.5 text-red-400 hover:bg-red-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={3}
                value={item.summary}
                onChange={(e) => {
                  const next = draft.reviewHighlights.map((r, i) =>
                    i === idx ? { ...r, summary: e.target.value } : r
                  );
                  setDraft({ ...draft, reviewHighlights: next });
                }}
                className="w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-neutral-200"
              />
            </div>
          ))}
        </div>
      </section>
    </form>
  );
};
