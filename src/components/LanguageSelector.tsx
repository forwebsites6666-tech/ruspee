import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import type { Language } from '../types.ts';
import { getContrastTextColor } from '../utils/colors.ts';

interface LanguageSelectorProps {
  lang: Language;
  onChange: (lang: Language) => void;
  borderColor?: string;
  textColor?: string;
  bgColor?: string;
  optionBgColor?: string;
  accentColor?: string;
  variant?: 'compact' | 'buttons';
  surface?: 'public' | 'admin';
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
  optionBgColor,
  accentColor = '#B91C1C',
  variant = 'buttons',
  surface = 'public',
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const resolvedOptionBg = optionBgColor || (bgColor !== 'transparent' ? bgColor : '#FFFFFF');
  const activeTextColor = getContrastTextColor(accentColor);
  const currentLangLabel = LANGUAGES.find((item) => item.code === lang)?.label ?? 'English';

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (variant === 'compact') {
    return (
      <div
        ref={menuRef}
        className="relative inline-block shrink-0"
        style={{ colorScheme: surface === 'admin' ? 'dark' : 'only light' }}
      >
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label="Language"
          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            borderColor,
            color: textColor,
            backgroundColor: resolvedOptionBg,
          }}
        >
          <Globe className="h-3.5 w-3.5 opacity-80 shrink-0" style={{ color: textColor }} />
          <span>{currentLangLabel}</span>
          <ChevronDown
            className={`h-3 w-3 opacity-75 shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
            style={{ color: textColor }}
          />
        </button>

        {open && (
          <div
            role="listbox"
            aria-label="Language options"
            className="absolute end-0 mt-1.5 min-w-[132px] overflow-hidden rounded-lg border p-1 shadow-lg z-50"
            style={{
              backgroundColor: resolvedOptionBg,
              borderColor,
              color: textColor,
            }}
          >
            {LANGUAGES.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(item.code);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-start text-xs font-medium transition-colors"
                  style={
                    active
                      ? { backgroundColor: accentColor, color: activeTextColor, fontWeight: 600 }
                      : { backgroundColor: resolvedOptionBg, color: textColor }
                  }
                >
                  <span>{item.label}</span>
                  {active && <Check className="h-3 w-3 shrink-0" style={{ color: activeTextColor }} />}
                </button>
              );
            })}
          </div>
        )}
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
                : { backgroundColor: bgColor, color: textColor, opacity: 0.85 }
            }
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};
