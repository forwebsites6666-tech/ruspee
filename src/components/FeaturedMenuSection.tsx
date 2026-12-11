import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, MenuCategory, MenuProduct, SiteSettings } from '../types.ts';
import { formatPriceOption } from '../utils/hours.ts';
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
  const colors = settings.colors.featured;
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
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-semibold tracking-wide" style={{ color: colors.accent }}>
              {featuredSubheading}
            </p>
            <h2 className="font-display headline-balance mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              {featuredHeading}
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenFullMenu}
            className="inline-flex items-center gap-2.5 self-start sm:self-auto rounded-lg px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 hover:-translate-y-0.5"
            style={{
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
            }}
          >
            <span>{featuredButtonText}</span>
            <ArrowRight className={`h-4 w-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {featuredProducts.length === 0 ? (
          <div
            className="mt-10 rounded-2xl border p-10 text-center"
            style={{ backgroundColor: colors.cardBg, borderColor: colors.border }}
          >
            <p className="font-display text-xl font-medium">{t.emptyTitle}</p>
            <p className="mt-2 text-sm opacity-75">{t.emptySub}</p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {featuredProducts.map((product) => {
              const catName = categoryMap.get(product.categoryId) || '';
              return (
                <article
                  key={product.id}
                  className="depth-card flex flex-col overflow-hidden rounded-2xl border"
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
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                  )}

                  {/* Original menu wording is preserved verbatim and isolated LTR */}
                  <div dir="ltr" className="flex flex-1 flex-col justify-between p-6 sm:p-7 text-left">
                    <div>
                      {(catName || product.subcategory) && (
                        <p className="text-xs opacity-65">
                          {[catName, product.subcategory].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <h3 className="font-display mt-1.5 text-2xl font-semibold tracking-tight">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="mt-2.5 text-sm leading-relaxed opacity-80">{product.description}</p>
                      )}
                      {product.optionsNote && product.optionsNote.trim() !== product.description.trim() && (
                        <p className="mt-1.5 text-xs font-medium opacity-70">{product.optionsNote}</p>
                      )}
                    </div>

                    {product.prices.length > 0 && (
                      <div
                        className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t pt-4"
                        style={{ borderColor: colors.border }}
                      >
                        {product.prices.map((opt, idx) => (
                          <div key={idx} className="flex items-baseline gap-2">
                            {opt.label && <span className="text-xs font-medium opacity-70">{opt.label}</span>}
                            <span
                              className="font-mono-tabular text-base font-semibold"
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
              );
            })}
          </div>
        )}

        <div className="mt-10 flex justify-center sm:hidden">
          <button
            type="button"
            onClick={onOpenFullMenu}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold"
            style={{
              backgroundColor: colors.buttonBg,
              color: colors.buttonText,
            }}
          >
            <span>{featuredButtonText}</span>
            <ArrowRight className={`h-4 w-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
    </section>
  );
};
