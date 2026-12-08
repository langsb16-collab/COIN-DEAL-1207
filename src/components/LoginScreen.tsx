import React, { useState } from 'react';
import {
  Shield,
  Mail,
  UserPlus,
  Sparkles,
  ArrowRight,
  Lock,
  User,
  MessageCircle,
  Send,
  Globe,
  Compass,
  TrendingUp,
  Cpu,
  Layers,
} from 'lucide-react';
import type { LangCode, ThemeMode, UserSession } from '../types/platform';
import { TRANSLATIONS } from '../i18n/translations';
import { ThemeLangHeaderBar } from './ThemeLangHeaderBar';

interface LoginScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: LangCode;
  onChangeLang: (next: LangCode) => void;
  onAuthenticated: (token: string, user: UserSession) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  onToggleTheme,
  lang,
  onChangeLang,
  onAuthenticated,
}) => {
  const t = TRANSLATIONS[lang];
  const [activeTab, setActiveTab] = useState<'member' | 'signup' | 'admin'>('member');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [adminId, setAdminId] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleMemberSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const endpoint = activeTab === 'signup' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        activeTab === 'signup'
          ? { email, password, displayName }
          : { provider: 'email', email, password };
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await resp.json()) as { token?: string; user?: UserSession; error?: string };
      if (!resp.ok || !data.token || !data.user) {
        setErrorMsg(data.error || t.loginErrorGeneric);
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg(t.loginErrorGeneric);
    } finally {
      setLoading(false);
    }
  }

  async function handleProviderLogin(provider: string) {
    setErrorMsg('');
    setLoading(true);
    try {
      const resp = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          handle: provider === 'guest' ? 'guest_explorer' : `${provider}_member`,
        }),
      });
      const data = (await resp.json()) as { token?: string; user?: UserSession; error?: string };
      if (!resp.ok || !data.token || !data.user) {
        setErrorMsg(data.error || t.loginErrorGeneric);
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg(t.loginErrorGeneric);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const resp = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminId, password: adminPass }),
      });
      const data = (await resp.json()) as { token?: string; user?: UserSession; error?: string };
      if (!resp.ok || !data.token || !data.user) {
        setErrorMsg(data.error || t.loginErrorGeneric);
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setErrorMsg(t.loginErrorGeneric);
    } finally {
      setLoading(false);
    }
  }

  const socialButtons = [
    {
      id: 'google',
      label: t.googleLogin,
      className:
        'bg-white hover:bg-slate-50 text-[#1A1D24] border border-[#CBD5E1] dark:border-[#3A4256]',
      icon: <Globe className="w-6 h-6 text-[#EA4335] shrink-0" />,
    },
    {
      id: 'naver',
      label: t.naverLogin,
      className: 'bg-[#03C75A] hover:bg-[#02b351] text-white border border-transparent',
      icon: <span className="w-6 h-6 flex items-center justify-center font-black text-lg shrink-0">N</span>,
    },
    {
      id: 'kakao',
      label: t.kakaoLogin,
      className: 'bg-[#FEE500] hover:bg-[#f2da00] text-[#191919] border border-transparent',
      icon: <MessageCircle className="w-6 h-6 text-[#191919] shrink-0" />,
    },
    {
      id: 'telegram',
      label: t.telegramLogin,
      className: 'bg-[#26A5E4] hover:bg-[#1f96d2] text-white border border-transparent',
      icon: <Send className="w-6 h-6 text-white shrink-0" />,
    },
    {
      id: 'instagram',
      label: t.instagramLogin,
      className:
        'bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] hover:opacity-95 text-white border border-transparent',
      icon: <Sparkles className="w-6 h-6 text-white shrink-0" />,
    },
    {
      id: 'x',
      label: t.xLogin,
      className:
        'bg-[#11141A] hover:bg-[#1E232E] text-white border border-[#3A4256]',
      icon: <span className="w-6 h-6 flex items-center justify-center font-black text-lg shrink-0">𝕏</span>,
    },
    {
      id: 'wechat',
      label: t.wechatLogin,
      className: 'bg-[#07C160] hover:bg-[#06ad56] text-white border border-transparent',
      icon: <MessageCircle className="w-6 h-6 text-white shrink-0" />,
    },
    {
      id: 'guest',
      label: t.guestTrialBtn,
      className:
        'bg-orange-500 hover:bg-orange-600 text-white border border-transparent shadow-lg shadow-orange-500/20',
      icon: <Compass className="w-6 h-6 text-white shrink-0" />,
    },
  ];

  return (
    <div className="min-h-screen w-full max-w-none flex flex-col bg-[#F4F6F9] dark:bg-[#111318] text-[#1A1D24] dark:text-[#F1F5F9] theme-transition pb-24">
      {/* Top Bar: Brand + Day/Night + Language Selector (Top-Right) */}
      <header className="w-full px-3 sm:px-6 lg:px-10 py-3.5 border-b border-[#DCE2EA] dark:border-[#2E3546] bg-white/95 dark:bg-[#161922]/95 backdrop-blur-md sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-lg shadow-md">
            CN
          </div>
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1A1D24] dark:text-white whitespace-nowrap">
            {t.brandName}
          </span>
        </div>

        <ThemeLangHeaderBar
          theme={theme}
          onToggleTheme={onToggleTheme}
          lang={lang}
          onChangeLang={onChangeLang}
        />
      </header>

      {/* Main Full-Width Responsive Grid (Desktop Dense Workstation Intro + Mobile Action First) */}
      <main className="flex-1 w-full max-w-none px-2 sm:px-6 lg:px-10 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left Enterprise Showcase Column (Desktop 7 cols, Mobile compact summary) */}
        <section className="lg:col-span-6 xl:col-span-7 flex flex-col justify-between gap-6">
          <div className="nexus-border-flow">
            <div className="nexus-glass-surface p-5 sm:p-8 lg:p-10 space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                  {t.paperBadge}
                </p>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight text-[#1A1D24] dark:text-white [text-wrap:balance]">
                  {t.loginHeroTitle}
                </h1>
                <p className="text-base sm:text-lg text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-3xl">
                  {t.loginHeroSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-white/80 dark:bg-[#1E2330] border border-[#DCE2EA] dark:border-[#2E3546] flex items-start gap-3.5">
                  <TrendingUp className="w-7 h-7 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-base text-[#1A1D24] dark:text-white">
                      {t.navMarkets} & {t.navSpot}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      Binance · OKX · CoinGecko · Upbit · TradingView
                    </p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/80 dark:bg-[#1E2330] border border-[#DCE2EA] dark:border-[#2E3546] flex items-start gap-3.5">
                  <Cpu className="w-7 h-7 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-base text-[#1A1D24] dark:text-white">
                      {t.navAiAnalysis} & {t.navQuant}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      TA-Lib · Freqtrade · Backtesting · Arbitrage
                    </p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/80 dark:bg-[#1E2330] border border-[#DCE2EA] dark:border-[#2E3546] flex items-start gap-3.5">
                  <Layers className="w-7 h-7 text-sky-500 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-base text-[#1A1D24] dark:text-white">
                      {t.navWallet}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      Double-Entry Ledger · DEX AMM · P2P Escrow
                    </p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/80 dark:bg-[#1E2330] border border-[#DCE2EA] dark:border-[#2E3546] flex items-start gap-3.5">
                  <Shield className="w-7 h-7 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-base text-[#1A1D24] dark:text-white">
                      {t.navAdmin}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      Kill Switch · Risk Limits · Live Support Desk
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick 1-click Guest Access Banner */}
          <div className="nexus-border-flow-cta rounded-2xl">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleProviderLogin('guest')}
              className="w-full min-h-[58px] px-6 py-4 rounded-[calc(1rem-1.5px)] bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-base sm:text-lg flex items-center justify-between transition-all cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Compass className="w-6 h-6 shrink-0" />
                <span>{t.guestTrialBtn}</span>
              </span>
              <ArrowRight className="w-6 h-6 shrink-0" />
            </button>
          </div>
        </section>

        {/* Right Authentication & Dedicated Admin Login Column */}
        <section className="lg:col-span-6 xl:col-span-5 flex flex-col gap-5">
          <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] shadow-xl p-4 sm:p-7 space-y-5">
            {/* Auth Mode Segmented Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-[#EEF2F6] dark:bg-[#13161E] border border-[#DCE2EA] dark:border-[#2E3546]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('member');
                  setErrorMsg('');
                }}
                className={`min-h-[44px] px-2 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === 'member'
                    ? 'bg-white dark:bg-[#252B3B] text-[#1A1D24] dark:text-white shadow-sm'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#1A1D24] dark:hover:text-white'
                }`}
              >
                {t.loginTabMember}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signup');
                  setErrorMsg('');
                }}
                className={`min-h-[44px] px-2 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === 'signup'
                    ? 'bg-white dark:bg-[#252B3B] text-[#1A1D24] dark:text-white shadow-sm'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#1A1D24] dark:hover:text-white'
                }`}
              >
                {t.loginTabSignup}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('admin');
                  setErrorMsg('');
                }}
                className={`min-h-[44px] px-2 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#1A1D24] dark:hover:text-white'
                }`}
              >
                {t.loginTabAdmin}
              </button>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-200 text-sm font-semibold">
                {errorMsg}
              </div>
            )}

            {/* Tab 1 & 2: Member Email Login / Signup + Social Grid */}
            {activeTab !== 'admin' ? (
              <div className="space-y-5">
                <form onSubmit={handleMemberSubmit} className="space-y-3.5">
                  {activeTab === 'signup' && (
                    <div className="relative">
                      <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder={t.displayNamePlaceholder}
                        className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500 text-base font-medium"
                      />
                    </div>
                  )}
                  <div className="relative">
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500 text-base font-medium"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.passwordPlaceholder}
                      className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500 text-base font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-base flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {activeTab === 'signup' ? (
                      <>
                        <UserPlus className="w-5 h-5" />
                        <span>{t.signupBtn}</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-5 h-5" />
                        <span>{t.memberLoginBtn}</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Social & Messenger & Guest Login Buttons (Large Icons, Mobile-Friendly) */}
                <div className="space-y-3 pt-2 border-t border-[#DCE2EA] dark:border-[#2E3546]">
                  <p className="text-sm font-bold text-[#475569] dark:text-[#CBD5E1]">
                    {t.socialLoginTitle}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {socialButtons.map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        disabled={loading}
                        onClick={() => handleProviderLogin(btn.id)}
                        className={`min-h-[48px] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-transform active:scale-[0.98] cursor-pointer ${btn.className}`}
                      >
                        {btn.icon}
                        <span className="truncate">{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Tab 3: Dedicated SuperAdmin Login Panel on First Screen */
              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/70 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-300 text-base">
                    <Shield className="w-5 h-5 shrink-0" />
                    <span>{t.adminLoginTitle}</span>
                  </div>
                  <p className="text-sm text-amber-700 dark:text-amber-200/90">
                    {t.adminHintText}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-[#374151] dark:text-[#E2E8F0]">
                    {t.adminIdLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    placeholder="admin"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500 text-base font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-[#374151] dark:text-[#E2E8F0]">
                    {t.adminPassLabel}
                  </label>
                  <input
                    type="password"
                    required
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500 text-base font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-orange-500 dark:hover:bg-orange-600 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
                >
                  <Shield className="w-5 h-5" />
                  <span>{t.adminLoginBtn}</span>
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
