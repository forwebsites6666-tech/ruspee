import React from 'react';
import { Globe } from 'lucide-react';
import type { Language } from '../types.ts';

interface LanguageSelectorProps {
  lang: Language;
  onChange: (lang: Language) => void;
  borderColor?: string;
  textColor?: string;
  bgColor?: string;
  accentColor?: string;
  variant?: 'compact' | 'buttons';
}

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
  { code: 'fr', label: 'Français' },
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  lang,
  onChange,
  borderColor = 'rgba(255,255,255,0.16)',
  textColor = '#FFFFFF',
  bgColor = 'transparent',
  accentColor = '#E07A2B',
  variant = 'buttons',
}) => {
  if (variant === 'compact') {
    return (
      <div
        className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shrink-0"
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
            <option key={item.code} value={item.code} className="bg-[#181512] text-white">
              {item.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center rounded-lg border p-0.5 shrink-0"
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
                ? { backgroundColor: accentColor, color: '#13110F', fontWeight: 600 }
                : { color: textColor, opacity: 0.78 }
            }
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};
