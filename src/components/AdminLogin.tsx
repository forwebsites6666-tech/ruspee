import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { OFFICIAL_LOGO_URL } from '../data/defaultSiteData.ts';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { AuthStatus, Language } from '../types.ts';
import { loginAdminPasswordApi, setupAdminPasswordApi } from '../utils/api.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { LanguageSelector } from './LanguageSelector.tsx';

interface AdminLoginProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  businessName: string;
  logoUrl?: string | null;
  authReady: boolean;
  authStatus: AuthStatus | null;
  onAuthenticated: (nextStatus: AuthStatus) => void;
  onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  lang,
  onChangeLang,
  businessName,
  logoUrl,
  authReady,
  authStatus,
  onAuthenticated,
  onCancel,
}) => {
  const t = UI_TRANSLATIONS[lang].adminLogin;
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isSetupMode = Boolean(authStatus && !authStatus.configured);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!password) {
      setError(t.passwordRequired);
      return;
    }
    if (isSetupMode && password.length < 8) {
      setError(t.passwordMinLength);
      return;
    }

    setSubmitting(true);
    try {
      const nextStatus = isSetupMode
        ? await setupAdminPasswordApi(password)
        : await loginAdminPasswordApi(password);
      setPassword('');
      onAuthenticated(nextStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loginFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-surface min-h-screen bg-[#27170E] text-[#FAF5EE] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#F5EFE6]/75 hover:text-white transition-colors"
          >
            <ArrowLeft className={`h-3.5 w-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            <span>
              {t.returnTo} {businessName}
            </span>
          </button>

          <LanguageSelector
            lang={lang}
            onChange={onChangeLang}
            variant="compact"
            surface="admin"
            bgColor="#27170E"
            optionBgColor="#27170E"
            borderColor="#4E3121"
            textColor="#FAF5EE"
            accentColor="#F26B5E"
          />
        </div>

        <div className="mt-6 rounded-2xl border border-[#4E3121] bg-[#341F13] p-7 sm:p-9 shadow-2xl">
          <div className="flex items-center gap-3">
            {logoUrl !== '' && (
              <BrandLogo
                src={logoUrl || OFFICIAL_LOGO_URL}
                alt={businessName}
                circleClassName="h-12 w-12"
                customClassName="h-12 w-auto max-w-[140px] object-contain"
              />
            )}
          </div>

          {!authReady ? (
            <div className="mt-6 space-y-3">
              <p className="text-sm text-[#F5EFE6]/75">{t.checkingSession}</p>
              <div className="h-11 w-full rounded-lg bg-white/10 animate-pulse" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight">
                  {businessName} {t.adminSuffix}
                </h1>
                <p className="mt-1.5 text-sm text-[#F5EFE6]/75 leading-relaxed">
                  {isSetupMode ? t.setupSubtitle : t.loginSubtitle}
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-400/35 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed"
                >
                  {error}
                </p>
              )}

              <div>
                <label htmlFor="admin-password-input" className="block text-xs font-medium text-[#F5EFE6]/85 mb-2">
                  {isSetupMode ? t.createPasswordLabel : t.passwordLabel}
                </label>
                <div className="relative">
                  <Lock
                    className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#F5EFE6]/45 ${
                      lang === 'ar' ? 'right-3.5' : 'left-3.5'
                    }`}
                  />
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                    autoFocus
                    required
                    minLength={isSetupMode ? 8 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSetupMode ? t.createPasswordPlaceholder : t.passwordPlaceholder}
                    className={`w-full rounded-lg border border-[#5C3D2B] bg-[#22130B] py-3 text-sm text-white placeholder-[#F5EFE6]/40 focus:border-[#F26B5E] focus:outline-none ${
                      lang === 'ar' ? 'pr-10 pl-10' : 'pl-10 pr-10'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.hidePassword : t.showPassword}
                    className={`absolute top-1/2 -translate-y-1/2 p-1 text-[#F5EFE6]/60 hover:text-white ${
                      lang === 'ar' ? 'left-2.5' : 'right-2.5'
                    }`}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-50"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>
                  {submitting
                    ? t.signingIn
                    : isSetupMode
                    ? t.createAndEnter
                    : t.signInBtn}
                </span>
              </button>

              <p className="text-[11px] text-[#F5EFE6]/55 text-center leading-relaxed">
                {t.authorizedNote}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
