import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { getLocalizedField, UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, MenuCategory, MenuProduct, SiteSettings } from '../types.ts';
import { getContrastTextColor, getSectionThemeVars } from '../utils/colors.ts';
import { formatPriceOption } from '../utils/hours.ts';
import { FadeSlideIn, RevealItem } from './MotionPrimitives.tsx';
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
  const colors = getSectionThemeVars('fullMenu', settings.colors.fullMenu);
  const activeAccentText = getContrastTextColor(settings.colors.fullMenu.accent);
  const t = UI_TRANSLATIONS[lang].fullMenu;
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fullMenuBackText = getLocalizedField(settings, 'fullMenuBackText', lang);
  const fullMenuHeading = getLocalizedField(settings, 'fullMenuHeading', lang);
  const fullMenuSubheading = getLocalizedField(settings, 'fullMenuSubheading', lang);
  const priceRange = getLocalizedField(settings, 'priceRange', lang);

  const isFiltering =
    selectedCategoryId !== 'all' || selectedSubcategory !== 'all' || searchQuery.trim() !== '';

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
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
        <FadeSlideIn immediate delay={0.03} duration={0.55}>
          <button
            type="button"
            onClick={onBackHome}
            className="btn-interactive inline-flex items-center gap-2 text-sm font-medium opacity-75 transition-opacity hover:opacity-100"
            style={{ color: colors.text }}
          >
            <ArrowLeft className={`h-4 w-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            <span>{fullMenuBackText}</span>
          </button>
        </FadeSlideIn>

        <FadeSlideIn
          immediate
          delay={0.08}
          duration={0.65}
          className="mt-5 sm:mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold tracking-wide break-words" style={{ color: colors.accent }}>
              {settings.businessName} · {priceRange}
            </p>
            <h1 className="font-display headline-balance mt-2 text-2xl font-semibold tracking-tight sm:text-5xl">
              {fullMenuHeading}
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base opacity-75">
              {fullMenuSubheading}
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 opacity-50 ${
                lang === 'ar' ? 'right-3.5' : 'left-3.5'
              }`}
              style={{ color: colors.text }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchAria}
              className={`w-full rounded-lg border py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 ${
                lang === 'ar' ? 'pr-10 pl-9' : 'pl-10 pr-9'
              }`}
              style={{
                backgroundColor: colors.cardBg,
                borderColor: colors.border,
                color: colors.text,
                colorScheme: 'only light',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.clearSearch}
                className={`btn-interactive absolute top-1/2 -translate-y-1/2 rounded p-1 opacity-60 hover:opacity-100 ${
                  lang === 'ar' ? 'left-2.5' : 'right-2.5'
                }`}
                style={{ color: colors.text }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </FadeSlideIn>

        {/* Category filter bar — category names preserved verbatim */}
        <FadeSlideIn immediate delay={0.14} duration={0.62}>
          <div
            className="mt-6 sm:mt-8 flex flex-wrap items-center gap-2 border-b pb-4"
            style={{ borderColor: colors.border }}
          >
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className="btn-interactive max-w-full rounded-lg px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-start sm:whitespace-nowrap"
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
                className="btn-interactive max-w-full rounded-lg px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-left sm:whitespace-nowrap break-words"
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
        </FadeSlideIn>

        {/* Subcategory filter bar — subcategories preserved verbatim */}
        {availableSubcategories.length > 1 && (
          <FadeSlideIn immediate delay={0.18} duration={0.58}>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs opacity-60 me-1">{t.subcategoryLabel}</span>
              <button
                type="button"
                onClick={() => setSelectedSubcategory('all')}
                className="btn-interactive max-w-full rounded-md px-3 py-1 text-xs font-medium sm:whitespace-nowrap"
                style={
                  selectedSubcategory === 'all'
                    ? { backgroundColor: colors.accent, color: activeAccentText }
                    : { backgroundColor: colors.bg, border: `1px solid ${colors.border}`, color: colors.text }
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
                  className="btn-interactive max-w-full rounded-md px-3 py-1 text-xs font-medium text-left sm:whitespace-nowrap break-words"
                  style={
                    selectedSubcategory === sub
                      ? { backgroundColor: colors.accent, color: activeAccentText }
                      : { backgroundColor: colors.bg, border: `1px solid ${colors.border}`, color: colors.text }
                  }
                >
                  {sub}
                </button>
              ))}
            </div>
          </FadeSlideIn>
        )}

        {/* Menu Sections — all original menu wording preserved identically across EN/FR/AR */}
        {filteredCategories.length === 0 ? (
          <FadeSlideIn immediate duration={0.5}>
            <div
              className="mt-10 rounded-2xl border p-8 sm:p-10 text-center"
              style={{ backgroundColor: colors.cardBg, borderColor: colors.border }}
            >
              <p className="font-display text-xl font-medium">{t.noMatchesTitle}</p>
              <p className="mt-2 text-sm opacity-70">{t.noMatchesSub}</p>
            </div>
          </FadeSlideIn>
        ) : (
          <div className="mt-8 sm:mt-10 space-y-10 sm:space-y-12">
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
                  <FadeSlideIn immediate={isFiltering} duration={0.62}>
                    <div dir="ltr" className="border-b pb-3 text-left" style={{ borderColor: colors.border }}>
                      <h2 className="font-display text-xl font-semibold sm:text-3xl break-words">{category.name}</h2>
                      {category.description && (
                        <p className="mt-1 text-xs sm:text-sm opacity-75 break-words">{category.description}</p>
                      )}
                    </div>
                  </FadeSlideIn>

                  <div className="mt-5 sm:mt-6 space-y-6 sm:space-y-8">
                    {subGroups.map((sg, sgIdx) => (
                      <div key={sg.sub || `group_${sgIdx}`}>
                        {sg.sub && (
                          <h3
                            dir="ltr"
                            className="mb-3 text-left text-xs font-semibold tracking-wide break-words"
                            style={{ color: colors.accent }}
                          >
                            {sg.sub}
                          </h3>
                        )}

                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 lg:gap-4">
                          {sg.products.map((product, idx) => (
                            <RevealItem
                              key={product.id}
                              immediate={isFiltering}
                              delay={(idx % 4) * 0.055}
                              duration={0.62}
                              className="flex min-w-0"
                            >
                              <article
                                className="depth-card flex w-full min-w-0 flex-col overflow-hidden rounded-xl border"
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
                                    className="group aspect-[16/10] w-full overflow-hidden text-start focus-visible:outline-2 focus-visible:outline-offset-2"
                                  >
                                    <SmartImage
                                      src={product.imageUrl}
                                      alt={product.name}
                                      referrerPolicy="no-referrer"
                                      className="h-full w-full object-cover transition-transform duration-500 ease-out sm:group-hover:scale-[1.04]"
                                    />
                                  </button>
                                )}

                                <div dir="ltr" className="flex flex-1 flex-col justify-between p-2.5 sm:p-3.5 lg:p-4 text-left">
                                  <div className="min-w-0">
                                    <h4 className="font-display text-sm sm:text-base font-semibold leading-snug break-words">
                                      {product.name}
                                    </h4>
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
