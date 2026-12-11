import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type { Language, MenuCategory, MenuProduct, ProductPriceOption } from '../../types.ts';
import {
  addCategoryApi,
  addProductApi,
  deleteCategoryApi,
  deleteProductApi,
  optimizeImageFile,
  reorderCategoriesApi,
  reorderProductsApi,
  updateCategoryApi,
  updateProductApi,
  uploadScopedImage,
} from '../../utils/api.ts';
import { formatPriceOption } from '../../utils/hours.ts';
import { SmartImage } from '../SmartImage.tsx';

interface AdminMenuTabProps {
  lang: Language;
  categories: MenuCategory[];
  products: MenuProduct[];
  onUpdated: (payload: { categories?: MenuCategory[]; products?: MenuProduct[] }) => void;
  onPreviewFullMenu: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

interface ProductFormState {
  id: string | null;
  categoryId: string;
  subcategory: string;
  name: string;
  description: string;
  optionsNote: string;
  prices: ProductPriceOption[];
  featured: boolean;
  imageUrl: string | null;
  pendingFile: File | null;
  pendingPreview: string | null;
}

export const AdminMenuTab: React.FC<AdminMenuTabProps> = ({
  lang,
  categories,
  products,
  onUpdated,
  onPreviewFullMenu,
  onError,
  onSuccess,
}) => {
  const t = UI_TRANSLATIONS[lang].admin.menu;
  const [selectedCatFilter, setSelectedCatFilter] = useState<string>('all');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [editingCatDesc, setEditingCatDesc] = useState('');
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState<ProductFormState | null>(null);

  useEffect(() => {
    if (!form) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        setForm(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [form, busy]);

  const openNewProductForm = () => {
    onError('');
    setForm({
      id: null,
      categoryId: categories[0]?.id || '',
      subcategory: '',
      name: '',
      description: '',
      optionsNote: '',
      prices: [{ label: 'L', priceDzd: 500 }],
      featured: false,
      imageUrl: null,
      pendingFile: null,
      pendingPreview: null,
    });
  };

  const openEditProductForm = (p: MenuProduct) => {
    onError('');
    setForm({
      id: p.id,
      categoryId: p.categoryId || categories[0]?.id || '',
      subcategory: p.subcategory || '',
      name: p.name || '',
      description: p.description || '',
      optionsNote: p.optionsNote || '',
      prices:
        Array.isArray(p.prices) && p.prices.length > 0
          ? p.prices.map((pr) => ({ ...pr }))
          : [{ label: '', priceDzd: 0 }],
      featured: Boolean(p.featured),
      imageUrl: p.imageUrl ?? null,
      pendingFile: null,
      pendingPreview: null,
    });
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setBusy(true);
    onError('');
    try {
      const updated = await addCategoryApi(newCatName.trim(), newCatDesc.trim());
      onUpdated({ categories: updated });
      setNewCatName('');
      setNewCatDesc('');
      onSuccess('Category added.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to add category.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCategoryEdit = async (catId: string) => {
    if (!editingCatName.trim()) return;
    setBusy(true);
    onError('');
    try {
      const updated = await updateCategoryApi(catId, editingCatName.trim(), editingCatDesc.trim());
      onUpdated({ categories: updated });
      setEditingCatId(null);
      onSuccess('Category updated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update category.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    setBusy(true);
    onError('');
    try {
      const res = await deleteCategoryApi(catId);
      onUpdated({ categories: res.categories, products: res.products });
      setConfirmDeleteCatId(null);
      onSuccess('Category removed.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete category.');
    } finally {
      setBusy(false);
    }
  };

  const moveCategory = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    try {
      const updated = await reorderCategoriesApi(next.map((c) => c.id));
      onUpdated({ categories: updated });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to reorder categories.');
    }
  };

  const handleToggleFeatured = async (p: MenuProduct) => {
    onError('');
    try {
      const updated = await updateProductApi(p.id, { featured: !p.featured });
      onUpdated({ products: updated });
      onSuccess(!p.featured ? `"${p.name}" added to Featured Menu.` : `"${p.name}" removed from Featured Menu.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update featured status.');
    }
  };

  const handleDeleteProduct = async (prodId: string) => {
    setBusy(true);
    onError('');
    try {
      const updated = await deleteProductApi(prodId);
      onUpdated({ products: updated });
      setConfirmDeleteProdId(null);
      onSuccess('Product deleted.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete product.');
    } finally {
      setBusy(false);
    }
  };

  const filteredProducts = useMemo(() => {
    return selectedCatFilter === 'all'
      ? products
      : products.filter((p) => p.categoryId === selectedCatFilter);
  }, [products, selectedCatFilter]);

  const moveProduct = async (product: MenuProduct, dir: -1 | 1) => {
    const idxInFull = products.findIndex((p) => p.id === product.id);
    const sameCatItems = products.filter((p) => p.categoryId === product.categoryId);
    const idxInCat = sameCatItems.findIndex((p) => p.id === product.id);
    const swapIdxInCat = idxInCat + dir;
    if (idxInFull < 0 || swapIdxInCat < 0 || swapIdxInCat >= sameCatItems.length) return;

    const neighbor = sameCatItems[swapIdxInCat];
    const neighborIdxInFull = products.findIndex((p) => p.id === neighbor.id);

    const next = [...products];
    next[idxInFull] = neighbor;
    next[neighborIdxInFull] = product;

    try {
      const updated = await reorderProductsApi(next.map((p) => p.id));
      onUpdated({ products: updated });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to reorder products.');
    }
  };

  const handleFormImageChoose = async (file: File | undefined) => {
    if (!file || !form) return;
    try {
      const { previewUrl } = await optimizeImageFile(file, 1280);
      setForm({ ...form, pendingFile: file, pendingPreview: previewUrl });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to preview product image.');
    }
  };

  const handleSaveProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.name.trim()) {
      onError('Product name is required.');
      return;
    }

    setBusy(true);
    onError('');
    try {
      let finalImageUrl = form.imageUrl;
      if (form.pendingFile) {
        finalImageUrl = await uploadScopedImage(form.pendingFile, 'products');
      }

      const payload = {
        categoryId: form.categoryId,
        subcategory: form.subcategory.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        optionsNote: form.optionsNote.trim(),
        prices: form.prices.filter((pr) => pr.label.trim() || pr.priceDzd !== null),
        featured: form.featured,
        imageUrl: finalImageUrl,
      };

      const wasEditing = Boolean(form.id);
      const updated = form.id
        ? await updateProductApi(form.id, payload)
        : await addProductApi(payload);
      onUpdated({ products: updated });
      const savedName = payload.name;
      setForm(null);
      onSuccess(wasEditing ? `"${savedName}" updated and saved.` : `"${savedName}" created and saved.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setBusy(false);
    }
  };

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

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
            onClick={onPreviewFullMenu}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{t.previewFullMenu}</span>
          </button>
          <button
            type="button"
            onClick={openNewProductForm}
            disabled={categories.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addProduct}</span>
          </button>
        </div>
      </div>

      {/* Category Manager */}
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-5">
        <h3 className="text-base font-semibold text-white">{t.categoriesTitle}</h3>
        <form onSubmit={handleAddCategory} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder={t.newCatPlaceholder}
            className="flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
            required
          />
          <input
            type="text"
            value={newCatDesc}
            onChange={(e) => setNewCatDesc(e.target.value)}
            placeholder={t.newCatDescPlaceholder}
            className="flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-700 shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.addCategory}</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="flex flex-col gap-3 rounded-lg border border-neutral-800 bg-neutral-950 p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              {editingCatId === cat.id ? (
                <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={editingCatName}
                    onChange={(e) => setEditingCatName(e.target.value)}
                    className="flex-1 rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={editingCatDesc}
                    onChange={(e) => setEditingCatDesc(e.target.value)}
                    placeholder={t.newCatDescPlaceholder}
                    className="flex-1 rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm text-white"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveCategoryEdit(cat.id)}
                      className="rounded bg-[#B91C1C] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {t.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCatId(null)}
                      className="rounded border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300"
                    >
                      {t.cancel}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-sm font-semibold text-white">{cat.name}</p>
                    {cat.description && <p className="text-xs text-neutral-400">{cat.description}</p>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveCategory(idx, -1)}
                      aria-label="Move category up"
                      className="rounded border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === categories.length - 1}
                      onClick={() => moveCategory(idx, 1)}
                      aria-label="Move category down"
                      className="rounded border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setEditingCatName(cat.name);
                        setEditingCatDesc(cat.description);
                      }}
                      aria-label="Edit category"
                      className="rounded border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    {confirmDeleteCatId === cat.id ? (
                      <div className="flex items-center gap-1.5 ml-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white"
                        >
                          {t.delete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCatId(null)}
                          className="rounded border border-neutral-700 px-2 py-1 text-xs text-neutral-300"
                        >
                          {t.no}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCatId(cat.id)}
                        aria-label="Delete category"
                        className="rounded border border-neutral-700 p-1.5 text-red-400 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Products List */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-white">
            {t.productsCount} ({filteredProducts.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCatFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                selectedCatFilter === 'all'
                  ? 'bg-[#B91C1C] text-white'
                  : 'border border-neutral-700 text-neutral-300'
              }`}
            >
              {t.all}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatFilter(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  selectedCatFilter === cat.id
                    ? 'bg-[#B91C1C] text-white'
                    : 'border border-neutral-700 text-neutral-300'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="flex flex-col gap-4 rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4 min-w-0">
                {product.imageUrl && (
                  <SmartImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-16 w-20 rounded-lg object-cover border border-neutral-800 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p dir="ltr" className="text-sm font-semibold text-white">{product.name}</p>
                    <span dir="ltr" className="text-xs text-neutral-400">
                      {[categoryMap.get(product.categoryId), product.subcategory].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  {product.description && (
                    <p dir="ltr" className="mt-1 text-xs text-neutral-400 line-clamp-2">{product.description}</p>
                  )}
                  <div dir="ltr" className="mt-1.5 flex flex-wrap gap-3 text-xs font-mono-tabular text-[#F26B5E]">
                    {product.prices.map((pr, i) => (
                      <span key={i}>
                        {pr.label ? `${pr.label}: ` : ''}
                        {formatPriceOption(pr)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleFeatured(product)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    product.featured
                      ? 'border-[#B91C1C] bg-[#B91C1C]/20 text-[#FCA5A5]'
                      : 'border-neutral-700 bg-neutral-950 text-neutral-400 hover:text-white'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${product.featured ? 'fill-current' : ''}`} />
                  <span>{product.featured ? t.featuredBadge : t.featureBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => moveProduct(product, -1)}
                  aria-label="Move product up"
                  className="rounded-lg border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveProduct(product, 1)}
                  aria-label="Move product down"
                  className="rounded-lg border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => openEditProductForm(product)}
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{t.editBtn}</span>
                </button>

                {confirmDeleteProdId === product.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white"
                    >
                      {t.deleteBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteProdId(null)}
                      className="rounded-lg border border-neutral-700 px-2 py-1.5 text-xs text-neutral-300"
                    >
                      {t.cancel}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteProdId(product.id)}
                    aria-label="Delete product"
                    className="rounded-lg border border-neutral-700 p-1.5 text-red-400 hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Fixed Modal Dialog for Adding / Editing a Product */}
      {form && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={form.id ? t.editProductTitle : t.newProductTitle}
          onClick={() => !busy && setForm(null)}
        >
          <form
            onSubmit={handleSaveProductForm}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-neutral-700 bg-neutral-900 shadow-2xl"
          >
            {/* Sticky Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
              <h3 className="font-display text-xl font-semibold text-white truncate">
                {form.id ? `${t.editProductTitle}: ${form.name}` : t.newProductTitle}
              </h3>
              <button
                type="button"
                disabled={busy}
                onClick={() => setForm(null)}
                aria-label="Close product form"
                className="rounded-lg border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">{t.productName}</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">{t.category}</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">{t.subcategoryOptional}</label>
                  <input
                    type="text"
                    value={form.subcategory}
                    onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                    placeholder={t.subcategoryPlaceholder}
                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">{t.descriptionOptional}</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder={t.descriptionPlaceholder}
                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">{t.optionsNoteOptional}</label>
                  <textarea
                    rows={2}
                    value={form.optionsNote}
                    onChange={(e) => setForm({ ...form, optionsNote: e.target.value })}
                    placeholder={t.optionsNotePlaceholder}
                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              {/* Prices / Sizes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-neutral-300">{t.pricesLabel}</label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        prices: [...form.prices, { label: '', priceDzd: 0 }],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded border border-neutral-700 px-2.5 py-1 text-xs text-neutral-200 hover:bg-neutral-800"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{t.addPriceOption}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {form.prices.map((pr, idx) => (
                    <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                      <input
                        type="text"
                        value={pr.label}
                        onChange={(e) => {
                          const next = form.prices.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          );
                          setForm({ ...form, prices: next });
                        }}
                        placeholder={t.sizePlaceholder}
                        className="sm:col-span-5 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-white"
                      />
                      <input
                        type="number"
                        min={0}
                        value={pr.priceDzd ?? ''}
                        onChange={(e) => {
                          const val = e.target.value === '' ? null : Number(e.target.value);
                          const next = form.prices.map((item, i) =>
                            i === idx ? { ...item, priceDzd: val } : item
                          );
                          setForm({ ...form, prices: next });
                        }}
                        placeholder={t.pricePlaceholder}
                        className="sm:col-span-3 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-mono-tabular text-white"
                      />
                      <input
                        type="text"
                        value={pr.note ?? ''}
                        onChange={(e) => {
                          const next = form.prices.map((item, i) =>
                            i === idx ? { ...item, note: e.target.value } : item
                          );
                          setForm({ ...form, prices: next });
                        }}
                        placeholder={t.notePlaceholder}
                        className="sm:col-span-3 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, prices: form.prices.filter((_, i) => i !== idx) })
                        }
                        aria-label="Remove price row"
                        className="sm:col-span-1 inline-flex justify-center rounded border border-neutral-700 p-1.5 text-red-400 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Independent Product Image Upload */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4 space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-white">{t.productImageTitle}</p>
                    <p className="text-[11px] text-neutral-400">{t.productImageHint}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{form.imageUrl || form.pendingPreview ? t.replaceImage : t.uploadImage}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          handleFormImageChoose(file);
                        }}
                      />
                    </label>
                    {(form.imageUrl || form.pendingPreview) && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, imageUrl: null, pendingFile: null, pendingPreview: null })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-red-800/70 px-3 py-1.5 text-xs text-red-300 hover:bg-red-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.removeImage}</span>
                      </button>
                    )}
                  </div>
                </div>

                {(form.pendingPreview || form.imageUrl) && (
                  <div className="relative w-48 aspect-[16/10] overflow-hidden rounded-lg border border-neutral-800">
                    <SmartImage
                      src={form.pendingPreview || form.imageUrl || ''}
                      alt={form.name || 'Product preview'}
                      className="h-full w-full object-cover"
                    />
                    {form.pendingPreview && (
                      <span className="absolute top-2 left-2 rounded-md bg-amber-500/95 px-2 py-0.5 text-[10px] font-semibold text-black">
                        {UI_TRANSLATIONS[lang].admin.decorative.previewUnsaved}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2.5 text-sm text-neutral-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="h-4 w-4 accent-[#B91C1C]"
                />
                <span>{t.featuredToggle}</span>
              </label>
            </div>

            {/* Sticky Modal Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-neutral-800 bg-neutral-950/70 px-6 py-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => setForm(null)}
                className="rounded-lg border border-neutral-700 px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#B91C1C] px-5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
              >
                {busy ? t.saving : form.id ? t.saveProduct : t.createProduct}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
