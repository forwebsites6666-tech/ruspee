import React, { useState } from 'react';
import { Eye, RotateCcw, Save } from 'lucide-react';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type { Language, SectionColors, SectionKey, SiteSettings, ThemeColorsMap } from '../../types.ts';
import { updateSettingsApi } from '../../utils/api.ts';

interface AdminDesignTabProps {
  lang: Language;
  settings: SiteSettings;
  onSaved: (updated: SiteSettings) => void;
  onLivePreview: (draftColors: ThemeColorsMap) => void;
  onPreviewSite: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

const SECTION_KEYS: SectionKey[] = ['hero', 'about', 'featured', 'gallery', 'fullMenu', 'footer'];

const COLOR_FIELD_KEYS: Array<keyof SectionColors> = [
  'bg',
  'text',
  'accent',
  'buttonBg',
  'buttonText',
  'cardBg',
  'border',
];

const DEFAULT_SECTION_PALETTE: ThemeColorsMap = {
  hero: {
    bg: '#FFFFFF',
    text: '#362115',
    accent: '#B91C1C',
    buttonBg: '#B91C1C',
    buttonText: '#FFFFFF',
    cardBg: '#F5EFE6',
    border: '#E5D8C6',
  },
  about: {
    bg: '#F5EFE6',
    text: '#362115',
    accent: '#B91C1C',
    buttonBg: '#362115',
    buttonText: '#FFFFFF',
    cardBg: '#FFFFFF',
    border: '#DFD1BD',
  },
  featured: {
    bg: '#FFFFFF',
    text: '#362115',
    accent: '#B91C1C',
    buttonBg: '#B91C1C',
    buttonText: '#FFFFFF',
    cardBg: '#F9F5EE',
    border: '#E5D8C6',
  },
  gallery: {
    bg: '#362115',
    text: '#FAF5EE',
    accent: '#F26B5E',
    buttonBg: '#B91C1C',
    buttonText: '#FFFFFF',
    cardBg: '#462C1D',
    border: '#5C3D2B',
  },
  fullMenu: {
    bg: '#FFFFFF',
    text: '#362115',
    accent: '#B91C1C',
    buttonBg: '#362115',
    buttonText: '#FFFFFF',
    cardBg: '#F8F3EB',
    border: '#E5D8C6',
  },
  footer: {
    bg: '#27170E',
    text: '#F5EFE6',
    accent: '#F26B5E',
    buttonBg: '#B91C1C',
    buttonText: '#FFFFFF',
    cardBg: '#341F13',
    border: '#442A1B',
  },
};

export const AdminDesignTab: React.FC<AdminDesignTabProps> = ({
  lang,
  settings,
  onSaved,
  onLivePreview,
  onPreviewSite,
  onError,
  onSuccess,
}) => {
  const t = UI_TRANSLATIONS[lang].admin.design;
  const [activeSection, setActiveSection] = useState<SectionKey>('hero');
  const [draftColors, setDraftColors] = useState<ThemeColorsMap>(() => structuredClone(settings.colors));
  const [saving, setSaving] = useState(false);

  const currentColors = draftColors[activeSection];

  const updateColor = (field: keyof SectionColors, rawValue: string) => {
    const next: ThemeColorsMap = {
      ...draftColors,
      [activeSection]: {
        ...draftColors[activeSection],
        [field]: rawValue,
      },
    };
    setDraftColors(next);
    onLivePreview(next);
  };

  const resetActiveSection = () => {
    const next: ThemeColorsMap = {
      ...draftColors,
      [activeSection]: { ...DEFAULT_SECTION_PALETTE[activeSection] },
    };
    setDraftColors(next);
    onLivePreview(next);
  };

  const handleSaveColors = async () => {
    for (const secKey of SECTION_KEYS) {
      const palette = draftColors[secKey];
      for (const field of COLOR_FIELD_KEYS) {
        if (!/^#[0-9a-fA-F]{6}$/.test(palette[field].trim())) {
          onError(`Invalid HEX color in ${t.sections[secKey].label} (${t.fields[field]}). Use format #RRGGBB.`);
          return;
        }
      }
    }

    setSaving(true);
    onError('');
    try {
      const updated = await updateSettingsApi({ colors: draftColors });
      onSaved(updated);
      setDraftColors(structuredClone(updated.colors));
      onSuccess(t.saveColorScheme);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save color customization.');
    } finally {
      setSaving(false);
    }
  };

  const activeMeta = t.sections[activeSection];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-800 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">{t.title}</h2>
          <p className="text-sm text-neutral-400">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPreviewSite}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t.previewOnSite}</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveColors}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? t.saving : t.saveColorScheme}</span>
          </button>
        </div>
      </div>

      {/* Section Selector */}
      <div className="flex flex-wrap gap-2">
        {SECTION_KEYS.map((secKey) => {
          const isActive = activeSection === secKey;
          return (
            <button
              key={secKey}
              type="button"
              onClick={() => setActiveSection(secKey)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#B91C1C] text-white font-semibold'
                  : 'border border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <span
                className="h-3 w-3 rounded-full border border-white/25"
                style={{ backgroundColor: draftColors[secKey].bg }}
              />
              <span>{t.sections[secKey].label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Color Controls */}
        <div className="lg:col-span-7 rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-white">{activeMeta.label}</h3>
              <p className="text-xs text-neutral-400">{activeMeta.desc}</p>
            </div>
            <button
              type="button"
              onClick={resetActiveSection}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800 shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.resetSection}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {COLOR_FIELD_KEYS.map((field) => {
              const label = t.fields[field];
              const val = currentColors[field];
              const pickerValue = /^#[0-9a-fA-F]{6}$/.test(val) ? val : '#000000';
              return (
                <div
                  key={field}
                  className="rounded-lg border border-neutral-800 bg-neutral-950 p-3.5 space-y-2"
                >
                  <label className="block text-xs font-medium text-neutral-300">{label}</label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={pickerValue}
                      onChange={(e) => updateColor(field, e.target.value.toUpperCase())}
                      aria-label={`${activeMeta.label} ${label} picker`}
                      className="h-9 w-11 cursor-pointer rounded border border-neutral-700 bg-transparent p-0.5"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={val}
                      onChange={(e) => updateColor(field, e.target.value)}
                      maxLength={7}
                      aria-label={`${activeMeta.label} ${label} hex`}
                      className="flex-1 rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 font-mono-tabular text-xs text-white uppercase"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Section Preview Card */}
        <div className="lg:col-span-5 rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            {t.livePreviewTitle} · {activeMeta.label}
          </p>

          <div
            className="rounded-xl border p-6 transition-colors"
            style={{
              backgroundColor: currentColors.bg,
              color: currentColors.text,
              borderColor: currentColors.border,
            }}
          >
            <p className="text-xs font-semibold" style={{ color: currentColors.accent }}>
              {settings.businessName} · {t.previewSampleHeading}
            </p>
            <h4 className="font-display mt-2 text-2xl font-semibold">{activeMeta.label}</h4>
            <p className="mt-2 text-sm opacity-80">{t.previewSampleBody}</p>

            <div
              dir="ltr"
              className="mt-5 rounded-lg border p-4 text-left"
              style={{
                backgroundColor: currentColors.cardBg,
                borderColor: currentColors.border,
              }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base font-semibold">BUTTER CHICKEN</p>
                  <p className="text-xs opacity-75">SIGNATURES RUSPEE&apos;S AIN ALLAH</p>
                </div>
                <span className="font-mono-tabular text-sm font-semibold" style={{ color: currentColors.accent }}>
                  750 DA
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <span
                className="inline-block rounded-lg px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: currentColors.buttonBg,
                  color: currentColors.buttonText,
                }}
              >
                {t.primaryBtnSample}
              </span>
              <span
                className="inline-block rounded-lg border px-4 py-2 text-xs font-medium"
                style={{
                  borderColor: currentColors.border,
                  color: currentColors.text,
                }}
              >
                {t.secondaryBtnSample}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
