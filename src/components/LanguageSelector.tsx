import React from 'react';
import { Globe } from 'lucide-react';
import type { Language } from '../types.ts';

interface LanguageSelectorProps {
  lang: Language;
  onChange: (lang: Language) => void;
  borderColor?: string;
  textColor?: string;
  bgColor?: string;
  optionBgColor?: string;
  accentColor?: string;
  variant?: 'compact' | 'buttons';
}

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
  { code: 'fr', label: 'Français' },
];

function getContrastTextColor(hexColor: string): string {
  const clean = hexColor.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#27170E' : '#FFFFFF';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  lang,
  onChange,
  borderColor = 'rgba(255,255,255,0.16)',
  textColor = '#FFFFFF',
  bgColor = 'transparent',
  optionBgColor,
  accentColor = '#B91C1C',
  variant = 'buttons',
}) => {
  const resolvedOptionBg = optionBgColor || (bgColor !== 'transparent' ? bgColor : '#FFFFFF');
  const activeTextColor = getContrastTextColor(accentColor);

  if (variant === 'compact') {
    return (
      <div
        className="inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs shrink-0"
        style={{ borderColor, color: textColor, backgroundColor: bgColor }}
      >
        <Globe className="h-3.5 w-3.5 opacity-75 shrink-0" />
        <select
          value={lang}
          onChange={(e) => onChange(e.target.value as Language)}
          aria-label="Language"
          className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
          style={{ color: textColor }}
        >
          {LANGUAGES.map((item) => (
            <option
              key={item.code}
              value={item.code}
              style={{ backgroundColor: resolvedOptionBg, color: textColor }}
            >
              {item.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div
      className="inline-flex max-w-full flex-wrap items-center rounded-lg border p-0.5"
      role="group"
      aria-label="Language"
      style={{ borderColor, backgroundColor: bgColor }}
    >
      {LANGUAGES.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => onChange(item.code)}
            className="rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            style={
              active
                ? { backgroundColor: accentColor, color: activeTextColor, fontWeight: 600 }
                : { color: textColor, opacity: 0.85 }
            }
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};
