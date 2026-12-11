import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, MenuCategory, MenuProduct, SiteSettings } from '../types.ts';
import { formatPriceOption } from '../utils/hours.ts';
import { SmartImage } from './SmartImage.tsx';

interface FullMenuPageProps {
  lang: Language;
  settings: SiteSettings;
  categories: MenuCategory[];
  products: MenuProduct[];
  onBackHome: () => void;
  onOpenLightbox: (url: string, title?: string, subtitle?: string) => void;
}

export const FullMenuPage: React.FC<FullMenuPageProps> = ({
  lang,
  settings,
  categories,
  products,
  onBackHome,
  onOpenLightbox,
}) => {
  const colors = settings.colors.fullMenu;
  const t = UI_TRANSLATIONS[lang].fullMenu;
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fullMenuBackText = getLocalizedField(settings, 'fullMenuBackText', lang);
  const fullMenuHeading = getLocalizedField(settings, 'fullMenuHeading', lang);
  const fullMenuSubheading = getLocalizedField(settings, 'fullMenuSubheading', lang);
  const priceRange = getLocalizedField(settings, 'priceRange', lang);

  const availableSubcategories = useMemo(() => {
    const relevantProducts =
      selectedCategoryId === 'all' ? products : products.filter((p) => p.categoryId === selectedCategoryId);
    const set = new Set<string>();
    relevantProducts.forEach((p) => {
      if (p.subcategory.trim()) set.add(p.subcategory.trim());
    });
    return Array.from(set);
  }, [products, selectedCategoryId]);

  const handleCategoryChange = (catId: string) => {
    setSelectedCategoryId(catId);
    setSelectedSubcategory('all');
  };

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories
      .filter((cat) => selectedCategoryId === 'all' || cat.id === selectedCategoryId)
      .map((cat) => {
        const items = products.filter((p) => {
          if (p.categoryId !== cat.id) return false;
          if (selectedSubcategory !== 'all' && p.subcategory.trim() !== selectedSubcategory) return false;
          if (!q) return true;
          return (
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.optionsNote.toLowerCase().includes(q) ||
            p.subcategory.toLowerCase().includes(q)
          );
        });
        return { category: cat, items };
      })
      .filter((group) => group.items.length > 0);
  }, [categories, products, selectedCategoryId, selectedSubcategory, searchQuery]);

  return (
    <main
      className="min-h-[80vh] border-b"
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium opacity-75 transition-opacity hover:opacity-100"
        >
          <ArrowLeft className={`h-4 w-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          <span>{fullMenuBackText}</span>
        </button>

        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs sm:text-sm font-semibold tracking-wide" style={{ color: colors.accent }}>
              {settings.businessName} · {priceRange}
            </p>
            <h1 className="font-display headline-balance mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
              {fullMenuHeading}
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base opacity-75">
              {fullMenuSubheading}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 opacity-50 ${
                lang === 'ar' ? 'right-3.5' : 'left-3.5'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchAria}
              className={`w-full rounded-lg border py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 ${
                lang === 'ar' ? 'pr-10 pl-9' : 'pl-10 pr-9'
              }`}
              style={{
                backgroundColor: colors.cardBg,
                borderColor: colors.border,
                color: colors.text,
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.clearSearch}
                className={`absolute top-1/2 -translate-y-1/2 rounded p-1 opacity-60 hover:opacity-100 ${
                  lang === 'ar' ? 'left-2.5' : 'right-2.5'
                }`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category filter bar — category names preserved verbatim */}
        <div
          className="mt-8 flex flex-wrap items-center gap-2 border-b pb-4"
          style={{ borderColor: colors.border }}
        >
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className="rounded-lg px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
            style={
              selectedCategoryId === 'all'
                ? { backgroundColor: colors.buttonBg, color: colors.buttonText }
                : { backgroundColor: colors.cardBg, color: colors.text, border: `1px solid ${colors.border}` }
            }
          >
            {t.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              dir="ltr"
              onClick={() => handleCategoryChange(cat.id)}
              className="rounded-lg px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
              style={
                selectedCategoryId === cat.id
                  ? { backgroundColor: colors.buttonBg, color: colors.buttonText }
                  : { backgroundColor: colors.cardBg, color: colors.text, border: `1px solid ${colors.border}` }
              }
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Subcategory filter bar — subcategories preserved verbatim */}
        {availableSubcategories.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs opacity-60 me-1">{t.subcategoryLabel}</span>
            <button
              type="button"
              onClick={() => setSelectedSubcategory('all')}
              className="rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
              style={
                selectedSubcategory === 'all'
                  ? { backgroundColor: colors.accent, color: '#FFFFFF' }
                  : { border: `1px solid ${colors.border}`, color: colors.text }
              }
            >
              {t.allSubcategories}
            </button>
            {availableSubcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                dir="ltr"
                onClick={() => setSelectedSubcategory(sub)}
                className="rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                style={
                  selectedSubcategory === sub
                    ? { backgroundColor: colors.accent, color: '#FFFFFF' }
                    : { border: `1px solid ${colors.border}`, color: colors.text }
                }
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {/* Menu Sections — all original menu wording preserved identically across EN/FR/AR */}
        {filteredCategories.length === 0 ? (
          <div
            className="mt-12 rounded-2xl border p-10 text-center"
            style={{ backgroundColor: colors.cardBg, borderColor: colors.border }}
          >
            <p className="font-display text-xl font-medium">{t.noMatchesTitle}</p>
            <p className="mt-2 text-sm opacity-70">{t.noMatchesSub}</p>
          </div>
        ) : (
          <div className="mt-10 space-y-14">
            {filteredCategories.map(({ category, items }) => {
              const subGroups: Array<{ sub: string; products: MenuProduct[] }> = [];
              for (const item of items) {
                const subKey = item.subcategory.trim();
                const existingGroup = subGroups.find((g) => g.sub === subKey);
                if (existingGroup) {
                  existingGroup.products.push(item);
                } else {
                  subGroups.push({ sub: subKey, products: [item] });
                }
              }

              return (
                <section key={category.id}>
                  <div dir="ltr" className="border-b pb-3 text-left" style={{ borderColor: colors.border }}>
                    <h2 className="font-display text-2xl font-semibold sm:text-3xl">{category.name}</h2>
                    {category.description && (
                      <p className="mt-1 text-sm opacity-75">{category.description}</p>
                    )}
                  </div>

                  <div className="mt-6 space-y-8">
                    {subGroups.map((sg, sgIdx) => (
                      <div key={sg.sub || `group_${sgIdx}`}>
                        {sg.sub && (
                          <h3
                            dir="ltr"
                            className="mb-4 text-left text-xs font-semibold tracking-wide"
                            style={{ color: colors.accent }}
                          >
                            {sg.sub}
                          </h3>
                        )}

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                          {sg.products.map((product) => (
                            <article
                              key={product.id}
                              className="depth-card flex flex-col overflow-hidden rounded-xl border"
                              style={{
                                backgroundColor: colors.cardBg,
                                borderColor: colors.border,
                              }}
                            >
                              {/* Render image ONLY if owner uploaded a product image */}
                              {product.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenLightbox(product.imageUrl!, product.name, category.name)
                                  }
                                  className="group aspect-[16/9] w-full overflow-hidden text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                  <SmartImage
                                    src={product.imageUrl}
                                    alt={product.name}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                  />
                                </button>
                              )}

                              <div dir="ltr" className="flex flex-1 flex-col justify-between p-5 sm:p-6 text-left">
                                <div>
                                  <div className="flex items-start justify-between gap-4">
                                    <h4 className="font-display text-xl font-semibold leading-snug">
                                      {product.name}
                                    </h4>
                                  </div>
                                  {product.description && (
                                    <p className="mt-2 text-sm leading-relaxed opacity-80">
                                      {product.description}
                                    </p>
                                  )}
                                  {product.optionsNote && product.optionsNote.trim() !== product.description.trim() && (
                                    <p className="mt-1.5 text-xs font-medium opacity-70">
                                      {product.optionsNote}
                                    </p>
                                  )}
                                </div>

                                {product.prices.length > 0 && (
                                  <div
                                    className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2 border-t pt-3.5"
                                    style={{ borderColor: colors.border }}
                                  >
                                    {product.prices.map((opt, idx) => (
                                      <div key={idx} className="flex items-baseline gap-1.5">
                                        {opt.label && (
                                          <span className="text-xs font-medium opacity-70">{opt.label}</span>
                                        )}
                                        <span
                                          className="font-mono-tabular text-sm font-semibold"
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
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};
