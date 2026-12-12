import type React from 'react';
import type { SectionColors, SectionKey, ThemeColorsMap } from '../types.ts';

export const THEME_SECTION_KEYS: SectionKey[] = [
  'hero',
  'about',
  'featured',
  'gallery',
  'fullMenu',
  'footer',
];

export const THEME_COLOR_FIELDS: Array<keyof SectionColors> = [
  'bg',
  'text',
  'accent',
  'buttonBg',
  'buttonText',
  'cardBg',
  'border',
];

const SECTION_CSS_PREFIX: Record<SectionKey, string> = {
  hero: 'hero',
  about: 'about',
  featured: 'featured',
  gallery: 'gallery',
  fullMenu: 'full-menu',
  footer: 'footer',
};

const FIELD_CSS_SUFFIX: Record<keyof SectionColors, string> = {
  bg: 'bg',
  text: 'text',
  accent: 'accent',
  buttonBg: 'button-bg',
  buttonText: 'button-text',
  cardBg: 'card-bg',
  border: 'border',
};

export function themeCssVarName(section: SectionKey, field: keyof SectionColors): string {
  return `--ruspee-${SECTION_CSS_PREFIX[section]}-${FIELD_CSS_SUFFIX[field]}`;
}

export function themeVar(
  section: SectionKey,
  field: keyof SectionColors,
  fallbackHex?: string
): string {
  const varName = themeCssVarName(section, field);
  return fallbackHex ? `var(${varName}, ${fallbackHex})` : `var(${varName})`;
}

export function getSectionThemeVars(section: SectionKey, fallback?: SectionColors): SectionColors {
  return {
    bg: themeVar(section, 'bg', fallback?.bg),
    text: themeVar(section, 'text', fallback?.text),
    accent: themeVar(section, 'accent', fallback?.accent),
    buttonBg: themeVar(section, 'buttonBg', fallback?.buttonBg),
    buttonText: themeVar(section, 'buttonText', fallback?.buttonText),
    cardBg: themeVar(section, 'cardBg', fallback?.cardBg),
    border: themeVar(section, 'border', fallback?.border),
  };
}

export function buildThemeCssVarsStyle(colors: ThemeColorsMap): React.CSSProperties {
  const vars: Record<string, string> = {};
  for (const section of THEME_SECTION_KEYS) {
    const palette = colors[section];
    if (!palette) continue;
    for (const field of THEME_COLOR_FIELDS) {
      vars[themeCssVarName(section, field)] = palette[field];
    }
  }
  return vars as React.CSSProperties;
}

export function getContrastTextColor(colorValue: string): string {
  const match = colorValue.match(/#([0-9a-fA-F]{6})/);
  if (!match) return '#FFFFFF';
  const clean = match[1];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#27170E' : '#FFFFFF';
}

export function getColorSchemeForBg(hexColor: string): 'light' | 'dark' {
  return getContrastTextColor(hexColor) === '#27170E' ? 'light' : 'dark';
}

function updateMetaThemeColor(color: string): void {
  if (typeof document === 'undefined') return;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = color;
}

/**
 * Applies the active theme palette as a single CSS custom-property source of truth
 * on <html> and <body> so desktop, tablet, and mobile browsers render exact identical colors.
 * Pass `null` when inside the admin surface.
 */
export function applyPublicThemeVariables(
  colors: ThemeColorsMap | null,
  fallbackMetaColor = '#FFFFFF'
): void {
  if (typeof document === 'undefined') return;
  const rootEl = document.documentElement;
  const bodyEl = document.body;

  if (!colors) {
    for (const section of THEME_SECTION_KEYS) {
      for (const field of THEME_COLOR_FIELDS) {
        rootEl.style.removeProperty(themeCssVarName(section, field));
      }
    }
    rootEl.style.backgroundColor = '';
    rootEl.style.color = '';
    bodyEl.style.backgroundColor = '';
    bodyEl.style.color = '';
    updateMetaThemeColor(fallbackMetaColor);
    return;
  }

  for (const section of THEME_SECTION_KEYS) {
    const palette = colors[section];
    if (!palette) continue;
    for (const field of THEME_COLOR_FIELDS) {
      rootEl.style.setProperty(themeCssVarName(section, field), palette[field]);
    }
  }

  rootEl.style.backgroundColor = themeVar('hero', 'bg', colors.hero.bg);
  rootEl.style.color = themeVar('hero', 'text', colors.hero.text);
  bodyEl.style.backgroundColor = themeVar('hero', 'bg', colors.hero.bg);
  bodyEl.style.color = themeVar('hero', 'text', colors.hero.text);
  updateMetaThemeColor(colors.hero.bg);
}
