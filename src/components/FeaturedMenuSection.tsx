import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, MenuCategory, MenuProduct, SiteSettings } from '../types.ts';
import { getSectionThemeVars } from '../utils/colors.ts';
import { formatPriceOption } from '../utils/hours.ts';
import { FadeSlideIn, RevealItem } from './MotionPrimitives.tsx';
import { SmartImage } from './SmartImage.tsx';

interface FeaturedMenuSectionProps {
  lang: Language;
  settings: SiteSettings;
  categories: MenuCategory[];
  products: MenuProduct[];
  onOpenFullMenu: () => void;
  onOpenLightbox: (url: string, title?: string, subtitle?: string) => void;
}

export const FeaturedMenuSection: React.FC<FeaturedMenuSectionProps> = ({
  lang,
  settings,
  categories,
  products,
  onOpenFullMenu,
  onOpenLightbox,
}) => {
  const colors = getSectionThemeVars('featured', settings.colors.featured);
  const t = UI_TRANSLATIONS[lang].featured;
  const featuredProducts = products.filter((p) => p.featured);
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const featuredSubheading = getLocalizedField(settings, 'featuredSubheading', lang);
  const featuredHeading = getLocalizedField(settings, 'featuredHeading', lang);
  const featuredButtonText = getLocalizedField(settings, 'featuredButtonText', lang);

  return (
    <section
      id="featured"
      className="border-b"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <FadeSlideIn duration={0.68} className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-semibold tracking-wide" style={{ color: colors.accent }}>
              {featuredSubheading}
            </p>
            <h2 className="font-display headline-balance mt-2 text-2xl font-semibold tracking-tight sm:text-4xl">
              {featuredHeading}
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenFullMenu}
            className="btn-interactive inline-flex max-w-full items-center gap-2.5 self-start sm:self-auto rounded-lg px-5 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold sm:whitespace-nowrap shrink-0"
            style={{
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
            }}
          >
            <span>{featuredButtonText}</span>
            <ArrowRight className={`h-4 w-4 shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </button>
        </FadeSlideIn>

        {featuredProducts.length === 0 ? (
          <div
            className="mt-8 rounded-2xl border p-8 sm:p-10 text-center"
            style={{ backgroundColor: colors.cardBg, borderColor: colors.border }}
          >
            <p className="font-display text-xl font-medium">{t.emptyTitle}</p>
            <p className="mt-2 text-sm opacity-75">{t.emptySub}</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 lg:gap-4">
            {featuredProducts.map((product, idx) => {
              const catName = categoryMap.get(product.categoryId) || '';
              return (
                <RevealItem
                  key={product.id}
                  delay={(idx % 4) * 0.06}
                  duration={0.65}
                  className="flex min-w-0"
                >
                  <article
                    className="depth-card flex w-full min-w-0 flex-col overflow-hidden rounded-xl border"
                    style={{
                      backgroundColor: colors.cardBg,
                      borderColor: colors.border,
                    }}
                  >
                    {/* Strictly render image ONLY when uploaded by owner */}
                    {product.imageUrl && (
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(product.imageUrl!, product.name, catName)}
                        className="group relative aspect-[16/10] w-full overflow-hidden text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        <SmartImage
                          src={product.imageUrl}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out sm:group-hover:scale-[1.04]"
                        />
                      </button>
                    )}

                    {/* Original menu wording is preserved verbatim and isolated LTR */}
                    <div dir="ltr" className="flex flex-1 flex-col justify-between p-2.5 sm:p-3.5 lg:p-4 text-left">
                      <div className="min-w-0">
                        {(catName || product.subcategory) && (
                          <p className="text-[10px] sm:text-[11px] leading-tight opacity-65 break-words">
                            {[catName, product.subcategory].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        <h3 className="font-display mt-1 text-sm sm:text-base font-semibold tracking-tight leading-snug break-words">
                          {product.name}
                        </h3>
                        {product.description && (
                          <p className="mt-1 sm:mt-1.5 text-[11px] sm:text-xs leading-snug opacity-80 break-words">
                            {product.description}
                          </p>
                        )}
                        {product.optionsNote && product.optionsNote.trim() !== product.description.trim() && (
                          <p className="mt-1 text-[10px] sm:text-[11px] font-medium leading-snug opacity-70 break-words">
                            {product.optionsNote}
                          </p>
                        )}
                      </div>

                      {product.prices.length > 0 && (
                        <div
                          className="mt-2.5 sm:mt-3 flex flex-wrap items-baseline gap-x-2.5 sm:gap-x-3 gap-y-1 border-t pt-2 sm:pt-2.5"
                          style={{ borderColor: colors.border }}
                        >
                          {product.prices.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-baseline gap-1 min-w-0">
                              {opt.label && (
                                <span className="text-[10px] sm:text-[11px] font-medium opacity-70 break-words">
                                  {opt.label}
                                </span>
                              )}
                              <span
                                className="font-mono-tabular text-xs sm:text-sm font-semibold whitespace-nowrap"
                                style={{ color: colors.accent }}
                              >
                                {formatPriceOption(opt)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                </RevealItem>
              );
            })}
          </div>
        )}

        <div className="mt-8 flex justify-center sm:hidden">
          <button
            type="button"
            onClick={onOpenFullMenu}
            className="btn-interactive inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
            style={{
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
            }}
          >
            <span>{featuredButtonText}</span>
            <ArrowRight className={`h-4 w-4 shrink-0 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
    </section>
  );
};
