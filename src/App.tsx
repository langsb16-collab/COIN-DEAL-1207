import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Globe,
  CandlestickChart as CandleIcon,
  Cpu,
  Bot,
  FlaskConical,
  ArrowLeftRight,
  Wallet,
  MessageSquare,
  Shield,
  AlertOctagon,
} from 'lucide-react';
import type {
  AdminConfig,
  ArbitragePair,
  FxRates,
  LangCode,
  MarketTicker,
  NavSection,
  PaperWallet,
  ThemeMode,
  UserSession,
} from './types/platform';
import { TRANSLATIONS } from './i18n/translations';
import { LoginScreen } from './components/LoginScreen';
import { ThemeLangHeaderBar } from './components/ThemeLangHeaderBar';
import { SupportChatWidget } from './components/SupportChatWidget';
import { FaqAccordionWidget } from './components/FaqAccordionWidget';
import { idbGet, idbSet } from './utils/indexedDbStore';
import { DashboardView } from './components/views/DashboardView';
import { MarketsView, SpotTradingView } from './components/views/MarketsAndSpotView';
import {
  AiRadarView,
  AiBotsView,
  QuantBacktestView,
  ArbitrageView,
} from './components/views/AiAndQuantView';
import {
  WalletDexP2PView,
  CommunityView,
  AdminConsoleView,
} from './components/views/WalletCommunityAdminView';

const EMPTY_WALLET: PaperWallet = {
  balances: { USDT: 100000, BTC: 0.45, ETH: 4.2, SOL: 45, XRP: 3200, BNB: 6.5 },
  orders: [],
  trades: [],
  ledger: [],
  bots: [],
  backtests: [],
};

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('nexus_theme');
      return saved === 'day' ? 'day' : 'night';
    } catch {
      return 'night';
    }
  });

  const [lang, setLang] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem('nexus_lang') as LangCode | null;
      return saved && ['ko', 'en', 'zh', 'ja'].includes(saved) ? saved : 'ko';
    } catch {
      return 'ko';
    }
  });

  // Always start on Login Screen on fresh page entry
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserSession | null>(null);
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT');

  // Live Market & Workspace Data
  const [tickers, setTickers] = useState<MarketTicker[]>([]);
  const [fx, setFx] = useState<FxRates | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [feedSource, setFeedSource] = useState('');
  const [arbPairs, setArbPairs] = useState<ArbitragePair[]>([]);
  const [wallet, setWallet] = useState<PaperWallet>(EMPTY_WALLET);
  const [adminConfig, setAdminConfig] = useState<AdminConfig | null>(null);

  // Corner Floating Support Chat & Voice Call Triggers
  const [chatOpen, setChatOpen] = useState(false);
  const [callRequest, setCallRequest] = useState<{
    mode: 'voice' | 'video';
    peerName: string;
    nonce: number;
  } | null>(null);
  const [inquiryTopic, setInquiryTopic] = useState<{ topic: string; nonce: number } | null>(null);

  // Sync Day/Night theme to <html> class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'night') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    try {
      localStorage.setItem('nexus_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('nexus_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const loadMarketData = useCallback(async () => {
    try {
      const [tResp, aResp] = await Promise.all([
        fetch('/api/market/tickers'),
        fetch('/api/market/arbitrage'),
      ]);
      const tJson = (await tResp.json()) as {
        tickers?: MarketTicker[];
        fx?: FxRates;
        isLive?: boolean;
        source?: string;
      };
      const aJson = (await aResp.json()) as { pairs?: ArbitragePair[] };
      if (tJson.tickers) setTickers(tJson.tickers);
      if (tJson.fx) setFx(tJson.fx);
      if (typeof tJson.isLive === 'boolean') setIsLive(tJson.isLive);
      if (tJson.source) setFeedSource(tJson.source);
      if (aJson.pairs) setArbPairs(aJson.pairs);
    } catch {
      // ignore transient errors
    }
  }, []);

  const loadWorkspaceState = useCallback(async (authToken: string, userId: string) => {
    try {
      const cachedWallet = await idbGet<PaperWallet>(`nexus_wallet_${userId}`);
      if (cachedWallet) setWallet(cachedWallet);
      const resp = await fetch('/api/workspace/state', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!resp.ok) return;
      const json = (await resp.json()) as {
        wallet?: PaperWallet;
        adminConfig?: AdminConfig;
      };
      if (json.wallet) {
        setWallet(json.wallet);
        await idbSet(`nexus_wallet_${userId}`, json.wallet);
      }
      if (json.adminConfig) setAdminConfig(json.adminConfig);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!token || !user) return;
    loadMarketData();
    loadWorkspaceState(token, user.id);
    const timer = setInterval(() => {
      loadMarketData();
    }, 10000);
    return () => clearInterval(timer);
  }, [token, user, loadMarketData, loadWorkspaceState]);

  const handleWalletSync = useCallback(
    (nextWallet: PaperWallet) => {
      setWallet(nextWallet);
      if (user) {
        idbSet(`nexus_wallet_${user.id}`, nextWallet);
      }
    },
    [user]
  );

  function handleAuthenticated(nextToken: string, nextUser: UserSession) {
    setToken(nextToken);
    setUser(nextUser);
    setActiveNav(nextUser.role === 'superAdmin' ? 'admin' : 'dashboard');
  }

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setToken(null);
    setUser(null);
    setActiveNav('dashboard');
  }

  const t = TRANSLATIONS[lang];

  const navItems: Array<{ id: NavSection; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'markets', label: t.navMarkets, icon: <Globe className="w-5 h-5" /> },
    { id: 'spot', label: t.navSpot, icon: <CandleIcon className="w-5 h-5" /> },
    { id: 'ai-analysis', label: t.navAiAnalysis, icon: <Cpu className="w-5 h-5" /> },
    { id: 'ai-bots', label: t.navAiBots, icon: <Bot className="w-5 h-5" /> },
    { id: 'quant', label: t.navQuant, icon: <FlaskConical className="w-5 h-5" /> },
    { id: 'arbitrage', label: t.navArbitrage, icon: <ArrowLeftRight className="w-5 h-5" /> },
    { id: 'wallet', label: t.navWallet, icon: <Wallet className="w-5 h-5" /> },
    { id: 'community', label: t.navCommunity, icon: <MessageSquare className="w-5 h-5" /> },
  ];

  if (user?.role === 'superAdmin') {
    navItems.push({
      id: 'admin',
      label: t.navAdmin,
      icon: <Shield className="w-5 h-5 text-orange-500" />,
    });
  }

  const mobileBottomTabs: Array<{ id: NavSection; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'markets', label: t.navMarkets, icon: <Globe className="w-5 h-5" /> },
    { id: 'spot', label: t.navSpot, icon: <CandleIcon className="w-5 h-5" /> },
    { id: 'ai-bots', label: t.navAiBots, icon: <Bot className="w-5 h-5" /> },
    { id: 'wallet', label: t.navWallet, icon: <Wallet className="w-5 h-5" /> },
  ];

  return (
    <>
      {!token || !user ? (
        <LoginScreen
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'night' ? 'day' : 'night'))}
          lang={lang}
          onChangeLang={setLang}
          onAuthenticated={handleAuthenticated}
        />
      ) : (
        <div className="min-h-screen w-full max-w-none flex bg-[#F4F6F9] dark:bg-[#111318] text-[#1A1D24] dark:text-[#F1F5F9] theme-transition">
          {/* Desktop Left Fixed Rail (Dense Workstation Navigation) */}
          <aside className="hidden lg:flex lg:w-[235px] xl:w-[250px] shrink-0 flex-col border-r border-[#DCE2EA] dark:border-[#2E3546] bg-white dark:bg-[#161922] sticky top-0 h-screen">
            <div className="px-4 py-4 border-b border-[#DCE2EA] dark:border-[#2E3546] flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-base shadow-sm">
                CN
              </div>
              <span className="font-extrabold text-base tracking-tight text-[#1A1D24] dark:text-white truncate">
                {t.brandName}
              </span>
            </div>

            <nav className="flex-1 overflow-y-auto p-2.5 space-y-1">
              {navItems.map((item) => {
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-orange-500 text-white shadow-sm'
                        : 'text-[#374151] dark:text-[#CBD5E1] hover:bg-[#EEF2F6] dark:hover:bg-[#1E2330]'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Full-Width Content Workspace */}
          <div className="flex-1 min-w-0 w-full max-w-none flex flex-col pb-20 lg:pb-16">
            {/* Top Bar (Brand on Mobile, Active Section + Theme + Language + Logout) */}
            <header className="sticky top-0 z-30 w-full px-2 sm:px-5 lg:px-6 py-3 border-b border-[#DCE2EA] dark:border-[#2E3546] bg-white/95 dark:bg-[#161922]/95 backdrop-blur-md flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="lg:hidden w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-xs shrink-0">
                  CN
                </div>
                <h1 className="text-base sm:text-lg font-extrabold text-[#1A1D24] dark:text-white truncate">
                  {navItems.find((n) => n.id === activeNav)?.label || t.brandName}
                </h1>
                <span className="hidden sm:inline text-xs font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                  · {t.paperBadge}
                </span>
              </div>

              <ThemeLangHeaderBar
                theme={theme}
                onToggleTheme={() => setTheme((prev) => (prev === 'night' ? 'day' : 'night'))}
                lang={lang}
                onChangeLang={setLang}
                user={user}
                onLogout={handleLogout}
              />
            </header>

            {/* Mobile Horizontal Quick-Scroll Module Strip (<=8px horizontal padding on mobile) */}
            <div className="lg:hidden px-2 py-2 border-b border-[#DCE2EA] dark:border-[#2E3546] bg-white dark:bg-[#161922] flex items-center gap-1.5 overflow-x-auto">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    activeNav === item.id
                      ? 'bg-orange-500 text-white'
                      : 'bg-[#EEF2F6] dark:bg-[#1E2330] text-[#374151] dark:text-[#CBD5E1]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Kill Switch Global Alert */}
            {adminConfig?.killSwitchActive && (
              <div className="mx-2 lg:mx-6 mt-3 p-3.5 rounded-xl bg-rose-600 text-white font-bold text-sm flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 shrink-0" />
                <span>{t.killSwitchBanner}</span>
              </div>
            )}

            {/* Main Viewport (Mobile 8px px-2, Desktop full-width px-6) */}
            <main className="flex-1 w-full max-w-none px-2 sm:px-4 lg:px-6 py-4">
              {activeNav === 'dashboard' && (
                <DashboardView
                  lang={lang}
                  token={token}
                  tickers={tickers}
                  fx={fx}
                  isLive={isLive}
                  feedSource={feedSource}
                  wallet={wallet}
                  arbPairs={arbPairs}
                  onNavigate={(sec, sym) => {
                    if (sym) setSelectedSymbol(sym);
                    setActiveNav(sec);
                  }}
                />
              )}

              {activeNav === 'markets' && (
                <MarketsView
                  lang={lang}
                  tickers={tickers}
                  onSelectSymbol={(sym) => {
                    setSelectedSymbol(sym);
                    setActiveNav('spot');
                  }}
                />
              )}

              {activeNav === 'spot' && (
                <SpotTradingView
                  lang={lang}
                  theme={theme}
                  token={token}
                  selectedSymbol={selectedSymbol}
                  onChangeSymbol={setSelectedSymbol}
                  tickers={tickers}
                  wallet={wallet}
                  onWalletUpdate={handleWalletSync}
                />
              )}

              {activeNav === 'ai-analysis' && <AiRadarView lang={lang} tickers={tickers} />}

              {activeNav === 'ai-bots' && (
                <AiBotsView
                  lang={lang}
                  token={token}
                  wallet={wallet}
                  onWalletUpdate={handleWalletSync}
                />
              )}

              {activeNav === 'quant' && (
                <QuantBacktestView
                  lang={lang}
                  token={token}
                  tickers={tickers}
                  wallet={wallet}
                  onWalletUpdate={handleWalletSync}
                />
              )}

              {activeNav === 'arbitrage' && (
                <ArbitrageView lang={lang} arbPairs={arbPairs} fx={fx} />
              )}

              {activeNav === 'wallet' && (
                <WalletDexP2PView
                  lang={lang}
                  token={token}
                  tickers={tickers}
                  wallet={wallet}
                  onWalletUpdate={handleWalletSync}
                />
              )}

              {activeNav === 'community' && (
                <CommunityView
                  lang={lang}
                  token={token}
                  onOpenInquiryChat={(topic) => {
                    setInquiryTopic({ topic, nonce: Date.now() });
                  }}
                  onOpenVoiceCall={(peerName) => {
                    setCallRequest({ mode: 'voice', peerName, nonce: Date.now() });
                  }}
                />
              )}

              {activeNav === 'admin' && user.role === 'superAdmin' && (
                <AdminConsoleView
                  lang={lang}
                  token={token}
                  onAdminConfigSync={(cfg) => setAdminConfig(cfg)}
                />
              )}
            </main>
          </div>

          {/* Mobile Fixed Bottom Tab Bar (Thumb Zone, Compact 56px Height) */}
          <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#161922]/95 backdrop-blur-md border-t border-[#DCE2EA] dark:border-[#2E3546] grid grid-cols-5 items-center">
            {mobileBottomTabs.map((tab) => {
              const active = activeNav === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveNav(tab.id)}
                  className={`flex flex-col items-center justify-center h-full text-[10px] font-bold cursor-pointer ${
                    active ? 'text-orange-500' : 'text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  {tab.icon}
                  <span className="mt-0.5 truncate max-w-[66px]">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Corner Floating Widgets: Always Visible From First Login Screen! */}
      <SupportChatWidget
        lang={lang}
        user={user}
        token={token}
        isOpen={chatOpen}
        onToggleOpen={setChatOpen}
        externalCallRequest={callRequest}
        externalInquiryTopic={inquiryTopic}
        bottomOffsetClass={user ? 'bottom-16 lg:bottom-5' : 'bottom-4 sm:bottom-5'}
      />

      <FaqAccordionWidget
        lang={lang}
        bottomOffsetClass={user ? 'bottom-16 lg:bottom-5' : 'bottom-4 sm:bottom-5'}
      />
    </>
  );
}
