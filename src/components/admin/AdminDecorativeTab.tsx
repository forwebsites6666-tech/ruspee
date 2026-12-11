import React, { useState } from 'react';
import { Check, Image as ImageIcon, Plus, Trash2, Upload, X } from 'lucide-react';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type { DecorativeSlot, DecorativeSlotSection, Language } from '../../types.ts';
import {
  addDecorativeSlotApi,
  clearDecorativeGalleryApi,
  deleteDecorativeSlotApi,
  optimizeImageFile,
  updateDecorativeSlotApi,
  uploadScopedImage,
} from '../../utils/api.ts';
import { SmartImage } from '../SmartImage.tsx';

interface AdminDecorativeTabProps {
  lang: Language;
  slots: DecorativeSlot[];
  onUpdated: (slots: DecorativeSlot[]) => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const AdminDecorativeTab: React.FC<AdminDecorativeTabProps> = ({
  lang,
  slots,
  onUpdated,
  onError,
  onSuccess,
}) => {
  const t = UI_TRANSLATIONS[lang].admin.decorative;
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [pendingUploads, setPendingUploads] = useState<Record<string, { file: File; previewUrl: string }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmClearGallery, setConfirmClearGallery] = useState(false);

  const [newSection, setNewSection] = useState<DecorativeSlotSection>('gallery');
  const [newLabel, setNewLabel] = useState('');
  const [creatingSlot, setCreatingSlot] = useState(false);

  const handleFileChoose = async (slot: DecorativeSlot, file: File | undefined) => {
    if (!file) return;
    onError('');
    try {
      const { previewUrl } = await optimizeImageFile(file, 1280);
      setPendingUploads((prev) => ({
        ...prev,
        [slot.id]: { file, previewUrl },
      }));
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to preview decorative image.');
    }
  };

  const handleCancelPreview = (slotId: string) => {
    setPendingUploads((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
  };

  const handlePublishSlot = async (slot: DecorativeSlot) => {
    setBusyId(slot.id);
    onError('');
    try {
      const pending = pendingUploads[slot.id];
      const finalImageUrl = pending ? await uploadScopedImage(pending.file, 'decorative') : slot.imageUrl;
      const nextCaption = captions[slot.id] !== undefined ? captions[slot.id] : slot.caption;
      const nextLabel = labels[slot.id] !== undefined ? labels[slot.id] : slot.label;

      const updated = await updateDecorativeSlotApi(slot.id, {
        imageUrl: finalImageUrl,
        caption: nextCaption,
        label: nextLabel,
      });
      onUpdated(updated);
      setPendingUploads((prev) => {
        const next = { ...prev };
        delete next[slot.id];
        return next;
      });
      onSuccess(`"${nextLabel}" — ${t.publish}`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save decorative image.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteImage = async (slot: DecorativeSlot, removeSlot = false) => {
    setBusyId(slot.id);
    onError('');
    try {
      const updated = await deleteDecorativeSlotApi(slot.id, removeSlot);
      onUpdated(updated);
      setPendingUploads((prev) => {
        const next = { ...prev };
        delete next[slot.id];
        return next;
      });
      onSuccess(slot.label);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete decorative image.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClearAllDecorativeGallery = async () => {
    setBusyId('clear-all');
    onError('');
    try {
      const updated = await clearDecorativeGalleryApi();
      onUpdated(updated);
      setConfirmClearGallery(false);
      onSuccess(t.clearAllBtn);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to clear decorative gallery slots.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    setCreatingSlot(true);
    onError('');
    try {
      const updated = await addDecorativeSlotApi(newSection, newLabel.trim());
      onUpdated(updated);
      setNewLabel('');
      onSuccess(t.addSlotBtn);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to create slot.');
    } finally {
      setCreatingSlot(false);
    }
  };

  const sectionTitle = (section: DecorativeSlotSection) => {
    if (section === 'hero') return t.secHero;
    if (section === 'about') return t.secAbout;
    if (section === 'gallery') return t.secGallery;
    return t.secExtra;
  };

  const groups: DecorativeSlotSection[] = ['hero', 'about', 'gallery', 'extra'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-800 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">{t.title}</h2>
          <p className="text-sm text-neutral-400">{t.subtitle}</p>
        </div>
        {confirmClearGallery ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-red-300">{t.clearAllPrompt}</span>
            <button
              type="button"
              disabled={busyId === 'clear-all'}
              onClick={handleClearAllDecorativeGallery}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
            >
              {t.confirmClear}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearGallery(false)}
              className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
            >
              {t.cancel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClearGallery(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-800/70 bg-red-950/30 px-4 py-2 text-xs font-medium text-red-300 hover:bg-red-950/60 shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.clearAllBtn}</span>
          </button>
        )}
      </div>

      {/* Add 8th+ decorative slot */}
      <form
        onSubmit={handleAddSlot}
        className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs text-neutral-400 mb-1.5">{t.addSlotLabel}</label>
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder={t.addSlotPlaceholder}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white"
            required
          />
        </div>
        <div className="sm:w-52">
          <label className="block text-xs text-neutral-400 mb-1.5">{t.sectionLabel}</label>
          <select
            value={newSection}
            onChange={(e) => setNewSection(e.target.value as DecorativeSlotSection)}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          >
            <option value="gallery">{t.secGallery}</option>
            <option value="about">{t.secAbout}</option>
            <option value="hero">{t.secHero}</option>
            <option value="extra">{t.secExtra}</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={creatingSlot}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span>{t.addSlotBtn}</span>
        </button>
      </form>

      {groups.map((groupSection) => {
        const groupSlots = slots.filter((s) => s.section === groupSection);
        if (groupSlots.length === 0) return null;

        return (
          <section key={groupSection} className="space-y-4">
            <h3 className="text-base font-semibold text-white">{sectionTitle(groupSection)}</h3>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {groupSlots.map((slot) => {
                const pending = pendingUploads[slot.id];
                const displayUrl = pending ? pending.previewUrl : slot.imageUrl;
                const currentLabel = labels[slot.id] !== undefined ? labels[slot.id] : slot.label;
                const currentCaption = captions[slot.id] !== undefined ? captions[slot.id] : slot.caption;
                const hasMetaChanges =
                  currentLabel !== slot.label || currentCaption !== slot.caption;
                const hasPendingChanges = Boolean(pending) || hasMetaChanges;
                const isUploading = busyId === slot.id;

                return (
                  <div
                    key={slot.id}
                    className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="text"
                        value={currentLabel}
                        onChange={(e) => setLabels((p) => ({ ...p, [slot.id]: e.target.value }))}
                        aria-label="Slot label"
                        className="flex-1 rounded border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm font-semibold text-white"
                      />
                      <span className="font-mono-tabular text-[11px] text-neutral-500 shrink-0">
                        {slot.isCore ? t.coreSlot : t.customSlot}
                      </span>
                    </div>

                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 flex items-center justify-center">
                      {displayUrl ? (
                        <SmartImage
                          src={displayUrl}
                          alt={currentLabel}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-neutral-500">
                          <ImageIcon className="h-7 w-7 opacity-50" />
                          <span className="mt-2 text-xs">{t.emptySlot}</span>
                        </div>
                      )}
                      {pending && (
                        <span className="absolute top-2 left-2 rounded-md bg-amber-500/95 px-2.5 py-1 text-[11px] font-semibold text-black shadow">
                          {t.previewUnsaved}
                        </span>
                      )}
                      {isUploading && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-xs font-semibold text-white">
                          {t.publishing}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">{t.optionalCaption}</label>
                      <input
                        type="text"
                        value={currentCaption}
                        onChange={(e) => setCaptions((p) => ({ ...p, [slot.id]: e.target.value }))}
                        placeholder={t.captionPlaceholder}
                        className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-white"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800">
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {displayUrl ? t.chooseReplacement : t.chooseImage}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isUploading}
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            handleFileChoose(slot, file);
                          }}
                        />
                      </label>

                      {pending && (
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => handleCancelPreview(slot.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 px-3 py-2 text-xs text-neutral-300 hover:bg-neutral-800"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>{t.cancelPreview}</span>
                        </button>
                      )}

                      {hasPendingChanges && (
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => handlePublishSlot(slot)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{isUploading ? t.publishing : t.publish}</span>
                        </button>
                      )}

                      {slot.imageUrl && (
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => handleDeleteImage(slot, false)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-800/70 px-3 py-2 text-xs text-red-300 hover:bg-red-950/50 ms-auto"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{t.deleteImage}</span>
                        </button>
                      )}

                      {!slot.isCore && (
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => handleDeleteImage(slot, true)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-800/70 px-3 py-2 text-xs text-red-300 hover:bg-red-950/50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{t.removeSlot}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
