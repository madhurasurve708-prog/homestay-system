import React from 'react';
import { Globe } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';

interface LanguageTogglePillProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const LanguageTogglePill: React.FC<LanguageTogglePillProps> = ({
  variant = 'light',
  compact = false,
}) => {
  const { language, setLanguage } = useTranslation();

  const shellClass =
    variant === 'dark'
      ? 'border-[#d8b775]/40 bg-[#0d211b]/90 text-white'
      : 'border-[#dfd5c4] bg-[#fbfaf7] text-[#102820]';

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center gap-1 rounded-xl border p-1 shadow-2xs ${shellClass}`}
    >
      {!compact && (
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-lg ${
            variant === 'dark' ? 'bg-[#183a31] text-[#e5c27b]' : 'bg-[#f0ede4] text-[#9b763f]'
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
        </span>
      )}
      {(['en', 'mr'] as const).map((lang) => {
        const active = language === lang;
        return (
          <button
            key={lang}
            type="button"
            onClick={() => setLanguage(lang)}
            aria-pressed={active}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              active
                ? 'bg-[#102820] text-[#e2c283] shadow-xs'
                : variant === 'dark'
                  ? 'text-white/80 hover:text-white'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-[#102820]'
            }`}
          >
            {lang === 'en' ? 'EN' : 'मराठी'}
          </button>
        );
      })}
    </div>
  );
};
