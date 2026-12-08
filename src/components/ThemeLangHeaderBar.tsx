import React from 'react';
import { Sun, Moon, Globe, LogOut, ShieldCheck } from 'lucide-react';
import type { LangCode, ThemeMode, UserSession } from '../types/platform';
import { LANG_LABELS, TRANSLATIONS } from '../i18n/translations';

interface ThemeLangHeaderBarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: LangCode;
  onChangeLang: (next: LangCode) => void;
  user?: UserSession | null;
  onLogout?: () => void;
}

export const ThemeLangHeaderBar: React.FC<ThemeLangHeaderBarProps> = ({
  theme,
  onToggleTheme,
  lang,
  onChangeLang,
  user,
  onLogout,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 shrink-0">
      {/* Day / Night Theme Switcher */}
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'night' ? t.dayMode : t.nightMode}
        className="min-h-[42px] px-3 sm:px-3.5 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#3A4256] bg-white dark:bg-[#1E2330] text-[#1A1D24] dark:text-[#F1F5F9] hover:border-orange-500 dark:hover:border-orange-400 transition-colors flex items-center gap-2 text-sm font-semibold shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
      >
        {theme === 'night' ? (
          <>
            <Moon className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{t.nightMode}</span>
          </>
        ) : (
          <>
            <Sun className="w-4 h-4 text-orange-500 shrink-0" />
            <span>{t.dayMode}</span>
          </>
        )}
      </button>

      {/* Language Selector Dropdown (High-contrast in both Day & Night modes) */}
      <div className="relative flex items-center">
        <Globe className="w-4 h-4 text-slate-600 dark:text-slate-300 absolute left-3 pointer-events-none" />
        <select
          aria-label={t.languageLabel}
          value={lang}
          onChange={(e) => onChangeLang(e.target.value as LangCode)}
          className="min-h-[42px] pl-9 pr-7 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#3A4256] bg-white dark:bg-[#1E2330] text-[#1A1D24] dark:text-[#F1F5F9] focus:outline-none focus:border-orange-500 text-sm font-semibold cursor-pointer appearance-none shadow-sm"
        >
          {(Object.keys(LANG_LABELS) as LangCode[]).map((code) => (
            <option
              key={code}
              value={code}
              className="bg-white dark:bg-[#1B1F2A] text-[#1A1D24] dark:text-[#F1F5F9]"
            >
              {LANG_LABELS[code]}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-2.5 text-xs text-slate-500 dark:text-slate-400">
          ▼
        </span>
      </div>

      {/* Authenticated User + Prominent Logout Button */}
      {user && onLogout && (
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#1E2330] border border-[#DCE2EA] dark:border-[#2E3546] text-sm font-semibold text-[#1A1D24] dark:text-[#F1F5F9]">
            {user.role === 'superAdmin' && (
              <ShieldCheck className="w-4 h-4 text-orange-500 shrink-0" />
            )}
            <span className="max-w-[140px] truncate">
              {user.role === 'superAdmin' ? t.adminSuperDisplay : user.displayName}
            </span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t.logout}</span>
          </button>
        </div>
      )}
    </div>
  );
};
