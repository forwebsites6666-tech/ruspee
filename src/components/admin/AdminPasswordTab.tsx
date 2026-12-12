import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { UI_TRANSLATIONS } from '../../i18n/translations.ts';
import type { AuthStatus, Language } from '../../types.ts';
import { changeAdminPasswordApi } from '../../utils/api.ts';

interface AdminPasswordTabProps {
  lang: Language;
  authStatus: AuthStatus | null;
  onLogout: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const AdminPasswordTab: React.FC<AdminPasswordTabProps> = ({
  lang,
  authStatus,
  onLogout,
  onError,
  onSuccess,
}) => {
  const t = UI_TRANSLATIONS[lang].admin.password;
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);

  const envManaged = Boolean(authStatus?.envManaged);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    onError('');

    if (newPassword.length < 8) {
      onError(t.minLengthError);
      return;
    }
    if (newPassword !== confirmPassword) {
      onError(t.mismatchError);
      return;
    }

    setSaving(true);
    try {
      await changeAdminPasswordApi(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onSuccess(t.changedSuccess);
    } catch (err) {
      onError(err instanceof Error ? err.message : t.changeFailed);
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

      {/* Password Management Card */}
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
            <span>{showPasswords ? t.hideBtn : t.showBtn}</span>
          </button>
        </div>

        {envManaged ? (
          <div className="rounded-lg border border-amber-600/40 bg-amber-950/35 p-4 text-xs text-amber-200 leading-relaxed">
            {t.envManagedNotice}
          </div>
        ) : (
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">{t.currentPasswordLabel}</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white focus:border-[#B91C1C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">{t.newPasswordLabel}</label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white focus:border-[#B91C1C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">{t.confirmPasswordLabel}</label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white focus:border-[#B91C1C] focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
              >
                <span>{saving ? t.updatingBtn : t.updatePasswordBtn}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Session & Storage Card */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 text-[#F26B5E]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">{t.sessionSectionTitle}</h3>
            <p className="text-xs text-neutral-400">{t.storageNotice}</p>
          </div>
        </div>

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
  );
};
