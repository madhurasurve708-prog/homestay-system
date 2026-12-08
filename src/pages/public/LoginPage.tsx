import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChefHat,
  Copy,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  ReceiptIndianRupee,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LanguageTogglePill } from '../../components/LanguageTogglePill';
import { useAuth } from '../../context/AuthContext';
import { DEMO_CREDENTIALS, getRoleDashboardPath } from '../../data/demoCredentials';
import { PHOTO_ASSETS } from '../../data/photoAssets';
import { useTranslation } from '../../i18n/LanguageContext';

export const LoginPage: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const { language, t } = useTranslation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // If already authenticated, redirect directly to role dashboard to prevent accidental login screen exposure
  useEffect(() => {
    if (user) {
      navigate(getRoleDashboardPath(user.role), { replace: true });
    }
  }, [user, navigate]);

  if (user) {
    return (
      <div className="grid min-h-[50vh] place-items-center bg-[#f7f4ed] px-6 text-sm text-[#315447]">
        Redirecting to dashboard…
      </div>
    );
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError(t('login.errEmptyId'));
      return;
    }
    if (!password) {
      setError(t('login.errEmptyPw'));
      return;
    }

    try {
      const authenticated = login({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      navigate(getRoleDashboardPath(authenticated.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const fillCredential = (username: string, pass: string) => {
    setIdentifier(username);
    setPassword(pass);
    setError('');
  };

  const roleIcon = (role: string) => {
    if (role === 'admin') return ShieldCheck;
    if (role === 'kitchen') return ChefHat;
    return ReceiptIndianRupee;
  };

  const roleLabel = (role: string, fallback: string) => {
    if (language === 'en') return fallback;
    if (role === 'admin') return 'अ‍ॅडमिन (मालक / व्यवस्थापक)';
    if (role === 'kitchen') return 'किचन स्टाफ';
    if (role === 'checkout') return 'चेक-आऊट / फ्रंट डेस्क स्टाफ';
    return fallback;
  };

  return (
    <section className="grid min-h-[760px] bg-[#f4f0e7] lg:grid-cols-[1.05fr_.95fr]">
      <div className="relative hidden min-h-[760px] overflow-hidden lg:block">
        <img
          src={PHOTO_ASSETS['exterior-main']?.url ?? `${import.meta.env.BASE_URL}images/verified/photo-1.jpg`}
          alt="Sun Shine Home Stay in Malvan"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b211d]/92 via-[#0b211d]/40 to-[#0b211d]/20" />
        <div className="absolute bottom-14 left-12 right-12 text-white xl:left-20 xl:right-20">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e2c283]">
            {t('login.brandHeader')}
          </p>
          <h1 className="mt-5 max-w-xl font-display text-5xl leading-tight xl:text-6xl">
            {t('login.heroTitle')}
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-white/80">
            {t('login.heroDesc')}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-10 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[490px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#547066] hover:text-[#173a32]"
            >
              <ArrowLeft className="h-4 w-4" /> {t('login.backToSite')}
            </Link>
            <LanguageTogglePill />
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-[#ae8748]">
            {t('login.eyebrow')}
          </p>
          <h2 className="mt-2 font-display text-4xl text-[#18312d]">{t('login.title')}</h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">{t('login.subtitle')}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#42564d]">
              {t('login.loginIdLabel')}
              <span className="relative mt-2 block">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9b8c]" />
                <input
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError('');
                  }}
                  className="h-12 w-full rounded-xl border border-[#e1dacd] bg-white pl-11 pr-4 text-sm font-normal text-[#24352f] outline-none transition focus:border-[#b18a4d] focus:ring-4 focus:ring-[#b18a4d]/10"
                  placeholder={t('login.loginIdPlaceholder')}
                />
              </span>
            </label>

            <label className="block text-xs font-bold uppercase tracking-wider text-[#42564d]">
              {t('login.passwordLabel')}
              <span className="relative mt-2 block">
                <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9b8c]" />
                <input
                  required
                  autoComplete="current-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="h-12 w-full rounded-xl border border-[#e1dacd] bg-white pl-11 pr-12 text-sm font-normal text-[#24352f] outline-none transition focus:border-[#b18a4d] focus:ring-4 focus:ring-[#b18a4d]/10"
                  placeholder={t('login.passwordPlaceholder')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            <div className="flex items-center justify-between pt-1 text-xs">
              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#42564d]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-[#183a31]"
                />
                {t('login.rememberMe')}
              </label>
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  role="alert"
                  className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold leading-5 text-rose-800"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b58b4c] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#b58b4c]/15 transition hover:bg-[#a47b3f]"
            >
              {t('login.loginBtn')}
            </button>
          </form>

          {/* Discreet Demo Login Credentials Section */}
          <div className="mt-8 rounded-2xl border border-[#dfd5c4] bg-white/85 p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 border-b border-[#eee8dc] pb-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#183a31]">
                {t('login.demoTitle')}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f3efe6] px-2.5 py-0.5 text-[10px] font-semibold text-[#8c6b3b]">
                <Info className="h-3 w-3" /> {t('login.demoBadge')}
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {DEMO_CREDENTIALS.map((cred) => {
                const Icon = roleIcon(cred.role);
                return (
                  <div
                    key={cred.role}
                    className="rounded-xl border border-[#ebe4d7] bg-[#faf8f3] p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#18362e]">
                        <Icon className="h-3.5 w-3.5 text-[#b58b4c]" />
                        {roleLabel(cred.role, cred.label)}
                      </span>
                      <button
                        type="button"
                        onClick={() => fillCredential(cred.username, cred.password)}
                        className="rounded-lg border border-[#d6cbb7] bg-white px-2.5 py-1 text-[10px] font-bold text-[#183a31] hover:border-[#b58b4c]"
                      >
                        {t('login.useCredentials')}
                      </button>
                    </div>

                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5">
                        <span className="text-stone-500">
                          ID: <strong className="font-mono text-[#18362e]">{cred.username}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => copyValue(`${cred.role}-id`, cred.username)}
                          aria-label={`Copy ${cred.label} Login ID`}
                          className="text-stone-400 hover:text-[#183a31]"
                        >
                          {copiedKey === `${cred.role}-id` ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5">
                        <span className="text-stone-500">
                          PW: <strong className="font-mono text-[#18362e]">{cred.password}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => copyValue(`${cred.role}-pw`, cred.password)}
                          aria-label={`Copy ${cred.label} Password`}
                          className="text-stone-400 hover:text-[#183a31]"
                        >
                          {copiedKey === `${cred.role}-pw` ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-3 text-[10px] leading-4 text-stone-500">{t('login.demoFooter')}</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
