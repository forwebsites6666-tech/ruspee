import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { OFFICIAL_LOGO_URL } from '../data/defaultSiteData.ts';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language } from '../types.ts';
import {
  getAuthStatusApi,
  loginWithPasswordApi,
  setupInitialPasswordApi,
} from '../utils/api.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { LanguageSelector } from './LanguageSelector.tsx';

interface AdminLoginProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  businessName: string;
  logoUrl?: string | null;
  onAuthenticated: () => void;
  onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  lang,
  onChangeLang,
  businessName,
  logoUrl,
  onAuthenticated,
  onCancel,
}) => {
  const t = UI_TRANSLATIONS[lang].adminLogin;
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setStatusLoading(true);
    getAuthStatusApi()
      .then((status) => {
        if (!active) return;
        setConfigured(status.configured);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : t.statusError);
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, [t.statusError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setError('');
    setSubmitting(true);
    try {
      if (!configured) {
        await setupInitialPasswordApi(password);
      } else {
        await loginWithPasswordApi(password);
      }
      setPassword('');
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loginFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#27170E] text-[#FAF5EE] flex flex-col justify-center px-4 py-12">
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

          {statusLoading ? (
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
                  {configured ? t.loginSubtitle : t.setupSubtitle}
                </p>
              </div>

              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-medium text-[#F5EFE6]/85 mb-2"
                >
                  {configured ? t.passwordLabel : t.newPasswordLabel}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#F5EFE6]/50" />
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={configured ? t.passwordPlaceholder : t.setupPlaceholder}
                    autoComplete={configured ? 'current-password' : 'new-password'}
                    autoFocus
                    required
                    minLength={6}
                    maxLength={128}
                    className="w-full rounded-lg border border-[#5C3D2B] bg-[#22130B] ps-10 pe-11 py-3 text-sm text-white placeholder:text-[#F5EFE6]/40 focus:border-[#F26B5E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.hidePassword : t.showPassword}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#F5EFE6]/60 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-400/35 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !password}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-50"
              >
                <span>
                  {submitting
                    ? configured
                      ? t.signingIn
                      : t.settingUp
                    : configured
                    ? t.signInButton
                    : t.setupButton}
                </span>
              </button>

              <p className="text-[11px] text-[#F5EFE6]/55 text-center">{t.authorizedNote}</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
