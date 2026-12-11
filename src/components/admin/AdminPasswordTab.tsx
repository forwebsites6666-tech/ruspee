import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type { Language } from '../../types.ts';
import { changePasswordApi, getAuthStatusApi } from '../../utils/api.ts';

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
  const [envManaged, setEnvManaged] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getAuthStatusApi()
      .then((status) => {
        if (active) setEnvManaged(status.envManaged);
      })
      .catch(() => {
        // Ignore status check error
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      onError(t.allFieldsRequired);
      return;
    }
    if (newPassword.length < 6) {
      onError(t.minLengthError);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      onError(t.mismatchError);
      return;
    }

    setSaving(true);
    try {
      await changePasswordApi(currentPassword, newPassword, confirmNewPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      onSuccess(t.updatedSuccess);
    } catch (err) {
      onError(err instanceof Error ? err.message : t.updateFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border-b border-neutral-800 pb-4">
        <h2 className="font-display text-2xl font-semibold text-white">{t.title}</h2>
        <p className="text-sm text-neutral-400">{t.subtitle}</p>
      </div>

      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 text-[#F26B5E]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">{t.changeSectionTitle}</h3>
              <p className="text-xs text-neutral-400">{t.changeSectionDesc}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
          >
            {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showPasswords ? t.hidePasswords : t.showPasswords}</span>
          </button>
        </div>

        {loadingStatus ? (
          <div className="h-36 rounded-lg bg-neutral-950/60 animate-pulse" />
        ) : envManaged ? (
          <div className="rounded-lg border border-amber-500/35 bg-amber-950/30 p-4 text-xs text-amber-200 leading-relaxed">
            {t.envManagedNotice}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="current-admin-password"
                className="block text-xs font-medium text-neutral-300 mb-1.5"
              >
                {t.currentPasswordLabel}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                <input
                  id="current-admin-password"
                  type={showPasswords ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-950 ps-9 pe-3 py-2.5 text-sm text-white focus:border-[#B91C1C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="new-admin-password"
                  className="block text-xs font-medium text-neutral-300 mb-1.5"
                >
                  {t.newPasswordLabel}
                </label>
                <input
                  id="new-admin-password"
                  type={showPasswords ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={128}
                  required
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm text-white focus:border-[#B91C1C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-admin-password"
                  className="block text-xs font-medium text-neutral-300 mb-1.5"
                >
                  {t.confirmPasswordLabel}
                </label>
                <input
                  id="confirm-admin-password"
                  type={showPasswords ? 'text' : 'password'}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={128}
                  required
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm text-white focus:border-[#B91C1C] focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{saving ? t.updatingBtn : t.updateBtn}</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-4 py-2.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t.signOutBtn}</span>
              </button>
            </div>
          </form>
        )}

        {envManaged && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-4 py-2.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.signOutBtn}</span>
            </button>
          </div>
        )}

        <p className="text-xs text-neutral-400 leading-relaxed border-t border-neutral-800 pt-4">
          {t.storageNotice}
        </p>
      </div>
    </div>
  );
};
