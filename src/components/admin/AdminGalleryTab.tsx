import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Image as ImageIcon, Plus, Trash2, Upload, X } from 'lucide-react';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type { GalleryImage, Language } from '../../types.ts';
import {
  addGalleryImageApi,
  clearGalleryImagesApi,
  deleteGalleryImageApi,
  optimizeImageFile,
  reorderGalleryImagesApi,
  updateGalleryImageApi,
  uploadScopedImage,
} from '../../utils/api.ts';
import { SmartImage } from '../SmartImage.tsx';

interface AdminGalleryTabProps {
  lang: Language;
  images: GalleryImage[];
  onUpdated: (images: GalleryImage[]) => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const AdminGalleryTab: React.FC<AdminGalleryTabProps> = ({
  lang,
  images,
  onUpdated,
  onError,
  onSuccess,
}) => {
  const t = UI_TRANSLATIONS[lang].admin.gallery;
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newPreview, setNewPreview] = useState<string | null>(null);
  const [newCaption, setNewCaption] = useState('');
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [pendingReplacements, setPendingReplacements] = useState<Record<string, { file: File; previewUrl: string }>>({});
  const [busy, setBusy] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const handleChooseNew = async (file: File | undefined) => {
    if (!file) return;
    onError('');
    try {
      const { previewUrl } = await optimizeImageFile(file, 1400);
      setNewFile(file);
      setNewPreview(previewUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to preview image.');
    }
  };

  const handleUploadNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFile) return;
    setBusy(true);
    onError('');
    try {
      const url = await uploadScopedImage(newFile, 'gallery');
      const updated = await addGalleryImageApi(url, newCaption.trim());
      onUpdated(updated);
      setNewFile(null);
      setNewPreview(null);
      setNewCaption('');
      onSuccess(t.addToGallery);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to upload gallery photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleChooseReplacement = async (imgId: string, file: File | undefined) => {
    if (!file) return;
    onError('');
    try {
      const { previewUrl } = await optimizeImageFile(file, 1400);
      setPendingReplacements((prev) => ({ ...prev, [imgId]: { file, previewUrl } }));
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to preview replacement image.');
    }
  };

  const handleClearReplacement = (imgId: string) => {
    setPendingReplacements((prev) => {
      const next = { ...prev };
      delete next[imgId];
      return next;
    });
  };

  const handleSaveCard = async (img: GalleryImage) => {
    setBusy(true);
    onError('');
    try {
      const pending = pendingReplacements[img.id];
      const nextUrl = pending ? await uploadScopedImage(pending.file, 'gallery') : undefined;
      const updated = await updateGalleryImageApi(img.id, {
        ...(nextUrl ? { imageUrl: nextUrl } : {}),
        caption: captions[img.id] ?? img.caption,
      });
      onUpdated(updated);
      if (pending) {
        handleClearReplacement(img.id);
      }
      onSuccess(pending ? t.replace : t.optionalCaption);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update gallery photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteOne = async (id: string) => {
    setBusy(true);
    onError('');
    try {
      const updated = await deleteGalleryImageApi(id);
      onUpdated(updated);
      handleClearReplacement(id);
      onSuccess(UI_TRANSLATIONS[lang].admin.menu.deleteBtn);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAll = async () => {
    setBusy(true);
    onError('');
    try {
      const updated = await clearGalleryImagesApi();
      onUpdated(updated);
      setPendingReplacements({});
      setConfirmClearAll(false);
      onSuccess(t.deleteAllBtn);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete gallery photographs.');
    } finally {
      setBusy(false);
    }
  };

  const movePhoto = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    try {
      const updated = await reorderGalleryImagesApi(next.map((g) => g.id));
      onUpdated(updated);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to reorder gallery.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-800 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">{t.title}</h2>
          <p className="text-sm text-neutral-400">{t.subtitle}</p>
        </div>

        {images.length > 0 &&
          (confirmClearAll ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-300">{t.deleteAllPrompt}</span>
              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteAll}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {t.confirmDeleteAll}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300"
              >
                {t.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-red-800/70 bg-red-950/30 px-4 py-2 text-xs font-medium text-red-300 hover:bg-red-950/60 shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.deleteAllBtn}</span>
            </button>
          ))}
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUploadNew}
        className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-4"
      >
        <h3 className="text-base font-semibold text-white">{t.uploadTitle}</h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
          <div className="sm:col-span-4">
            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-700 bg-neutral-950 px-4 py-3 text-xs font-medium text-neutral-200 hover:border-[#F26B5E]">
              <Upload className="h-4 w-4 text-[#F26B5E]" />
              <span className="truncate">{newFile ? newFile.name : t.selectPhoto}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  handleChooseNew(file);
                }}
              />
            </label>
          </div>
          <div className="sm:col-span-5">
            <input
              type="text"
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder={t.optionalCaption}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-3 flex items-center gap-2">
            <button
              type="submit"
              disabled={!newFile || busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              <span>{busy ? t.uploading : t.addToGallery}</span>
            </button>
          </div>
        </div>

        {newPreview && (
          <div className="relative w-56 aspect-[4/3] overflow-hidden rounded-lg border border-neutral-700">
            <img src={newPreview} alt="Upload preview" className="h-full w-full object-cover" />
            <span className="absolute top-2 left-2 rounded-md bg-amber-500/95 px-2 py-0.5 text-[10px] font-semibold text-black">
              {UI_TRANSLATIONS[lang].admin.decorative.previewUnsaved}
            </span>
            <button
              type="button"
              onClick={() => {
                setNewFile(null);
                setNewPreview(null);
              }}
              aria-label="Clear selected file"
              className="absolute top-2 right-2 rounded-full bg-black/75 p-1 text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </form>

      {/* Gallery Grid */}
      {images.length === 0 ? (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-12 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-neutral-600" />
          <p className="mt-3 text-sm font-medium text-neutral-300">{t.emptyTitle}</p>
          <p className="mt-1 text-xs text-neutral-500">{t.emptySub}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, idx) => {
            const pendingRep = pendingReplacements[img.id];
            const capVal = captions[img.id] !== undefined ? captions[img.id] : img.caption;
            const hasChanges = Boolean(pendingRep) || capVal !== img.caption;
            return (
              <div
                key={img.id}
                className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-3"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950">
                  <SmartImage
                    src={pendingRep ? pendingRep.previewUrl : img.imageUrl}
                    alt={img.caption || `Gallery photo ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {pendingRep && (
                    <span className="absolute top-2 left-2 rounded-md bg-amber-500/95 px-2 py-0.5 text-[10px] font-semibold text-black">
                      {UI_TRANSLATIONS[lang].admin.decorative.previewUnsaved}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={capVal}
                    onChange={(e) => setCaptions((p) => ({ ...p, [img.id]: e.target.value }))}
                    placeholder={t.optionalCaption}
                    className="flex-1 rounded border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-white"
                  />
                  {hasChanges && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSaveCard(img)}
                      aria-label="Save changes"
                      className="rounded bg-[#B91C1C] p-1.5 text-white hover:opacity-95 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => movePhoto(idx, -1)}
                      aria-label="Move photo up"
                      className="rounded border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => movePhoto(idx, 1)}
                      aria-label="Move photo down"
                      className="rounded border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-neutral-700 px-2.5 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800">
                      <Upload className="h-3 w-3" />
                      <span>{t.replace}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={busy}
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          handleChooseReplacement(img.id, file);
                        }}
                      />
                    </label>
                    {pendingRep && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleClearReplacement(img.id)}
                        aria-label="Cancel replacement preview"
                        className="rounded border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDeleteOne(img.id)}
                    aria-label="Delete photograph"
                    className="rounded border border-red-800/70 p-1.5 text-red-300 hover:bg-red-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
