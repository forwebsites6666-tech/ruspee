import React, { useState } from 'react';
import { ArrowLeft, LogIn, LogOut, ShieldAlert } from 'lucide-react';
import { OFFICIAL_LOGO_URL } from '../data/defaultSiteData.ts';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import type { Language } from '../types.ts';
import { signInWithGoogleAdmin, signOutAdmin } from '../utils/api.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { LanguageSelector } from './LanguageSelector.tsx';

interface AdminLoginProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  businessName: string;
  logoUrl?: string | null;
  authReady: boolean;
  signedInUser: { uid: string; email: string | null } | null;
  onAuthenticated: () => void;
  onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  lang,
  onChangeLang,
  businessName,
  logoUrl,
  authReady,
  signedInUser,
  onAuthenticated,
  onCancel,
}) => {
  const t = UI_TRANSLATIONS[lang].adminLogin;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      const result = await signInWithGoogleAdmin();
      if (result.authorized) {
        onAuthenticated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loginFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signOutAdmin();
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
          ) : signedInUser ? (
            <div className="mt-6 space-y-5">
              <div className="rounded-xl border border-amber-500/35 bg-amber-950/35 p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <h1 className="font-display text-lg font-semibold">{t.unauthorizedTitle}</h1>
                </div>
                <p className="text-xs text-[#F5EFE6]/80 leading-relaxed">{t.unauthorizedDesc}</p>
                <div className="pt-1 space-y-1 text-[11px] text-[#F5EFE6]/70 break-all">
                  <p>
                    <span className="font-semibold text-[#F5EFE6]/90">{t.signedInAs}:</span>{' '}
                    {signedInUser.email || 'Unknown'}
                  </p>
                  <p dir="ltr" className="font-mono-tabular">
                    <span className="font-sans font-semibold text-[#F5EFE6]/90">{t.userUidLabel}:</span>{' '}
                    {signedInUser.uid}
                  </p>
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

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleSignIn}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-50"
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  <span>{submitting ? t.signingIn : t.switchAccount}</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSignOut}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#5C3D2B] px-5 py-2.5 text-xs font-medium text-[#F5EFE6]/85 hover:bg-[#22130B] disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.signOutBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight">
                  {businessName} {t.adminSuffix}
                </h1>
                <p className="mt-1.5 text-sm text-[#F5EFE6]/75 leading-relaxed">
                  {t.loginSubtitle}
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

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-50"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>{submitting ? t.signingIn : t.signInWithGoogle}</span>
              </button>

              <p className="text-[11px] text-[#F5EFE6]/55 text-center leading-relaxed">
                {t.authorizedNote}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
