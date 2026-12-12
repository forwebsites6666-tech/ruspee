import React, { useEffect, useState } from 'react';
import { CheckCircle2, LogOut, Plus, ShieldCheck, Trash2, UserCheck } from 'lucide-react';
import { PRIMARY_ADMIN_EMAIL, auth } from '../../firebase.ts';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type { AdminUserRecord, Language } from '../../types.ts';
import { addAdminUserApi, listAdminUsersApi, removeAdminUserApi } from '../../utils/api.ts';

interface AdminPasswordTabProps {
  lang: Language;
  onLogout: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const AdminPasswordTab: React.FC<AdminPasswordTabProps> = ({
  lang,
  onLogout,
  onError,
  onSuccess,
}) => {
  const t = UI_TRANSLATIONS[lang].admin.password;
  const user = auth.currentUser;
  const isPrimaryOwner = user?.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();

  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listAdminUsersApi()
      .then((list) => {
        if (active) setAdmins(list);
      })
      .catch((err) => {
        if (active) {
          onError(err instanceof Error ? err.message : 'Unable to load authorized admins.');
        }
      })
      .finally(() => {
        if (active) setLoadingAdmins(false);
      });
    return () => {
      active = false;
    };
  }, [onError]);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');
    setBusy(true);
    try {
      const updated = await addAdminUserApi(newUid, newEmail);
      setAdmins(updated);
      setNewUid('');
      setNewEmail('');
      onSuccess(t.addedSuccess);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to add authorized admin.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    onError('');
    setBusy(true);
    try {
      const updated = await removeAdminUserApi(uid);
      setAdmins(updated);
      onSuccess(t.removedSuccess);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to remove authorized admin.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border-b border-neutral-800 pb-4">
        <h2 className="font-display text-2xl font-semibold text-white">{t.title}</h2>
        <p className="text-sm text-neutral-400">{t.subtitle}</p>
      </div>

      {/* Connected Google Account */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 text-[#F26B5E]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">{t.accountSectionTitle}</h3>
              <p className="text-xs text-neutral-400">{t.accountSectionDesc}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user?.emailVerified && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-600/40 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-medium text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{t.verifiedBadge}</span>
              </span>
            )}
            {isPrimaryOwner && (
              <span className="inline-flex items-center rounded-md border border-[#B91C1C]/50 bg-[#B91C1C]/20 px-2.5 py-1 text-[11px] font-medium text-red-200">
                {t.primaryOwnerBadge}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-neutral-400">{t.signedInEmailLabel}:</span>
            <span dir="ltr" className="font-medium text-white break-all">
              {user?.email || '—'}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-800/80 pt-2">
            <span className="text-neutral-400">{t.accountUidLabel}:</span>
            <span dir="ltr" className="font-mono-tabular text-[11px] text-neutral-300 break-all">
              {user?.uid || '—'}
            </span>
          </div>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-4 py-2.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.signOutBtn}</span>
          </button>
        </div>
      </div>

      {/* Additional Co-Admins */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 text-[#F26B5E]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">{t.coAdminsTitle}</h3>
            <p className="text-xs text-neutral-400">{t.coAdminsDesc}</p>
          </div>
        </div>

        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            type="text"
            dir="ltr"
            value={newUid}
            onChange={(e) => setNewUid(e.target.value)}
            placeholder={t.uidPlaceholder}
            required
            className="sm:col-span-5 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-[#B91C1C] focus:outline-none"
          />
          <input
            type="email"
            dir="ltr"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder={t.emailPlaceholder}
            required
            className="sm:col-span-5 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-[#B91C1C] focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#B91C1C] px-3 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>{busy ? t.addingAdminBtn : t.addAdminBtn}</span>
          </button>
        </form>

        {loadingAdmins ? (
          <div className="h-20 rounded-lg bg-neutral-950/60 animate-pulse" />
        ) : admins.length === 0 ? (
          <p className="text-xs text-neutral-400">{t.noCoAdmins}</p>
        ) : (
          <div className="space-y-2">
            {admins.map((admin) => (
              <div
                key={admin.uid}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p dir="ltr" className="font-medium text-white break-all">
                    {admin.email}
                  </p>
                  <p dir="ltr" className="font-mono-tabular text-[11px] text-neutral-400 break-all">
                    {admin.uid}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRemoveAdmin(admin.uid)}
                  className="inline-flex items-center gap-1 rounded border border-red-500/40 px-2.5 py-1 text-[11px] text-red-200 hover:bg-red-950/50 disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>{t.removeBtn}</span>
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-neutral-400 leading-relaxed border-t border-neutral-800 pt-4">
          {t.storageNotice}
        </p>
      </div>
    </div>
  );
};
