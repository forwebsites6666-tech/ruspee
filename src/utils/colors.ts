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

export function getContrastTextColor(hexColor: string): string {
  const clean = hexColor.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#FFFFFF';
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
  adminFallbackBg = '#1B100A'
): void {
  if (typeof document === 'undefined') return;
  const rootEl = document.documentElement;
  const bodyEl = document.body;

  if (!colors) {
    for (const section of THEME_SECTION_KEYS) {
      for (const field of THEME_COLOR_FIELDS) {
        rootEl.style.removeProperty(`--ruspee-${SECTION_CSS_PREFIX[section]}-${FIELD_CSS_SUFFIX[field]}`);
      }
    }
    rootEl.style.backgroundColor = '';
    rootEl.style.color = '';
    bodyEl.style.backgroundColor = '';
    bodyEl.style.color = '';
    updateMetaThemeColor(adminFallbackBg);
    return;
  }

  for (const section of THEME_SECTION_KEYS) {
    const palette = colors[section];
    if (!palette) continue;
    for (const field of THEME_COLOR_FIELDS) {
      rootEl.style.setProperty(
        `--ruspee-${SECTION_CSS_PREFIX[section]}-${FIELD_CSS_SUFFIX[field]}`,
        palette[field]
      );
    }
  }

  rootEl.style.backgroundColor = colors.hero.bg;
  rootEl.style.color = colors.hero.text;
  bodyEl.style.backgroundColor = colors.hero.bg;
  bodyEl.style.color = colors.hero.text;
  updateMetaThemeColor(colors.hero.bg);
}
