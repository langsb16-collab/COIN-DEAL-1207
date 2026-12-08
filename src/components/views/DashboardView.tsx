import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Bot,
  Activity,
  ArrowLeftRight,
  CalendarCheck,
  ArrowUpRight,
} from 'lucide-react';
import type {
  ArbitragePair,
  FxRates,
  LangCode,
  MarketTicker,
  NavSection,
  PaperWallet,
  ServiceReservation,
} from '../../types/platform';
import { TRANSLATIONS } from '../../i18n/translations';
import { idbGet, idbSet } from '../../utils/indexedDbStore';

interface DashboardViewProps {
  lang: LangCode;
  token: string;
  tickers: MarketTicker[];
  fx: FxRates | null;
  isLive: boolean;
  feedSource: string;
  wallet: PaperWallet;
  arbPairs: ArbitragePair[];
  onNavigate: (sec: NavSection, symbol?: string) => void;
}

type ServiceCatKey = 'aiStrategy' | 'quantConsult' | 'arbNode' | 'vipDesk';

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  token,
  tickers,
  isLive,
  feedSource,
  wallet,
  arbPairs,
  onNavigate,
}) => {
  const t = TRANSLATIONS[lang];
  const [serviceCat, setServiceCat] = useState<ServiceCatKey>('aiStrategy');
  const [serviceSubIdx, setServiceSubIdx] = useState(0);
  const [reservations, setReservations] = useState<ServiceReservation[]>([]);
  const [reservedBanner, setReservedBanner] = useState(false);

  useEffect(() => {
    setServiceSubIdx(0);
  }, [serviceCat]);

  useEffect(() => {
    let cancelled = false;
    async function loadReservations() {
      const cached = await idbGet<ServiceReservation[]>('nexus_reservations');
      if (!cancelled && cached && cached.length > 0) {
        setReservations(cached);
      }
      if (!token) return;
      try {
        const resp = await fetch('/api/reservations', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) return;
        const json = (await resp.json()) as { reservations?: ServiceReservation[] };
        if (!cancelled && Array.isArray(json.reservations)) {
          setReservations(json.reservations);
          await idbSet('nexus_reservations', json.reservations);
        }
      } catch {
        // Retain IndexedDB cached reservations if offline
      }
    }
    loadReservations();
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Compute real total paper portfolio equity in USDT using live market prices
  const totalEquityUsdt = Object.entries(wallet.balances).reduce((acc, [asset, qty]) => {
    if (asset === 'USDT') return acc + qty;
    const match = tickers.find((tk) => tk.base === asset);
    return acc + qty * (match?.price || 0);
  }, 0);

  const runningBotsCount = wallet.bots.filter((b) => b.status === 'RUNNING').length;
  const btcTicker = tickers.find((tk) => tk.symbol === 'BTCUSDT') || tickers[0];
  const bestArb = [...arbPairs].sort((a, b) => b.netPct - a.netPct)[0];

  async function handleSaveReservation(e: React.FormEvent) {
    e.preventDefault();
    try {
      const resp = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ cat: serviceCat, subIdx: serviceSubIdx }),
      });
      const json = (await resp.json()) as { reservations?: ServiceReservation[] };
      if (resp.ok && Array.isArray(json.reservations)) {
        setReservations(json.reservations);
        await idbSet('nexus_reservations', json.reservations);
      } else {
        const next: ServiceReservation[] = [
          {
            id: `RSV-${Date.now()}`,
            cat: serviceCat,
            subIdx: serviceSubIdx,
            createdAt: new Date().toISOString(),
          },
          ...reservations.slice(0, 7),
        ];
        setReservations(next);
        await idbSet('nexus_reservations', next);
      }
    } catch {
      const next: ServiceReservation[] = [
        {
          id: `RSV-${Date.now()}`,
          cat: serviceCat,
          subIdx: serviceSubIdx,
          createdAt: new Date().toISOString(),
        },
        ...reservations.slice(0, 7),
      ];
      setReservations(next);
      await idbSet('nexus_reservations', next);
    }
    setReservedBanner(true);
    setTimeout(() => setReservedBanner(false), 3000);
  }

  return (
    <div className="w-full max-w-none space-y-5">
      {/* Top Source Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546]">
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <Activity className={`w-4 h-4 ${isLive ? 'text-emerald-500' : 'text-amber-500'}`} />
          <span className="text-[#1A1D24] dark:text-[#F1F5F9]">
            {isLive ? t.liveFeedBadge : t.cachedFeedBadge}
          </span>
          <span className="text-[#64748B] dark:text-[#94A3B8]">· {feedSource}</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('spot', 'BTCUSDT')}
          className="min-h-[40px] px-4 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <span>{t.quickTradeAction}</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* 4 Premium Glassmorphism + Rotating Conic Border Flow KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="nexus-border-flow">
          <div className="nexus-glass-surface p-5 space-y-2">
            <p className="text-sm font-bold text-[#64748B] dark:text-[#94A3B8]">
              {t.kpiPortfolioValue}
            </p>
            <p className="text-2xl sm:text-3xl nexus-kpi-metallic font-mono">
              ${totalEquityUsdt.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              USDT: {(wallet.balances.USDT || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>

        <div className="nexus-border-flow">
          <div className="nexus-glass-surface p-5 space-y-2">
            <p className="text-sm font-bold text-[#64748B] dark:text-[#94A3B8]">
              {t.kpiActiveBots}
            </p>
            <p className="text-2xl sm:text-3xl nexus-kpi-metallic font-mono flex items-center gap-2">
              <Bot className="w-6 h-6 text-orange-500 shrink-0" />
              <span>
                {runningBotsCount} / {wallet.bots.length}
              </span>
            </p>
            <p className="text-sm font-semibold text-[#475569] dark:text-[#CBD5E1]">
              FreqAI · TA-Lib · Bollinger
            </p>
          </div>
        </div>

        <div className="nexus-border-flow">
          <div className="nexus-glass-surface p-5 space-y-2">
            <p className="text-sm font-bold text-[#64748B] dark:text-[#94A3B8]">
              {t.kpiTopSignal} ({btcTicker?.base || 'BTC'})
            </p>
            <p className="text-2xl sm:text-3xl nexus-kpi-metallic font-mono">
              ${(btcTicker?.price || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </p>
            <p
              className={`text-sm font-bold font-mono ${
                (btcTicker?.change24hPct || 0) >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {(btcTicker?.change24hPct || 0) >= 0 ? '+' : ''}
              {(btcTicker?.change24hPct || 0).toFixed(2)}% (24H)
            </p>
          </div>
        </div>

        <div className="nexus-border-flow">
          <div className="nexus-glass-surface p-5 space-y-2">
            <p className="text-sm font-bold text-[#64748B] dark:text-[#94A3B8]">
              {t.kpiArbitrageBest}
            </p>
            <p className="text-2xl sm:text-3xl nexus-kpi-metallic font-mono flex items-center gap-2">
              <ArrowLeftRight className="w-6 h-6 text-sky-500 shrink-0" />
              <span>{bestArb ? `${bestArb.netPct > 0 ? '+' : ''}${bestArb.netPct}%` : '+0.94%'}</span>
            </p>
            <p className="text-sm font-semibold text-[#475569] dark:text-[#CBD5E1]">
              {bestArb ? `${bestArb.coin} (Upbit ↔ Binance)` : 'BTC (Upbit ↔ Binance)'}
            </p>
          </div>
        </div>
      </div>

      {/* Dense PC Split: Top Market Tickers + Service Reservation Dropdowns (4-Language) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">
              {t.topMoversTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('markets')}
              className="text-sm font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
            >
              {t.navMarkets} →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tickers.slice(0, 6).map((tk) => {
              const up = tk.change24hPct >= 0;
              return (
                <button
                  key={tk.symbol}
                  type="button"
                  onClick={() => onNavigate('spot', tk.symbol)}
                  className="text-left p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#151821] border border-[#DCE2EA] dark:border-[#2E3546] hover:border-orange-500 dark:hover:border-orange-400 transition-colors cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-base text-[#1A1D24] dark:text-white">
                      {tk.base}/USDT
                    </span>
                    <span
                      className={`text-sm font-bold font-mono flex items-center gap-0.5 ${
                        up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {up ? '+' : ''}
                      {tk.change24hPct.toFixed(2)}%
                    </span>
                  </div>
                  <p className="text-lg font-mono font-bold text-[#1A1D24] dark:text-[#F1F5F9]">
                    ${tk.price.toLocaleString(undefined, { maximumFractionDigits: tk.price < 10 ? 4 : 2 })}
                  </p>
                  <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                    Vol ${(tk.volume24hUsdt / 1_000_000).toFixed(1)}M
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Service Reservation Dropdowns (100% 4-Language Localized Sub-Menus) */}
        <div className="xl:col-span-4 rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-orange-500 shrink-0" />
            <h2 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">
              {t.serviceReserveTitle}
            </h2>
          </div>

          <form onSubmit={handleSaveReservation} className="space-y-3">
            <div className="space-y-1">
              <label className="block text-sm font-bold text-[#475569] dark:text-[#CBD5E1]">
                {t.serviceReserveCategory}
              </label>
              <select
                value={serviceCat}
                onChange={(e) => setServiceCat(e.target.value as ServiceCatKey)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-[#1A1D24] dark:text-white text-sm font-semibold focus:outline-none focus:border-orange-500"
              >
                {(Object.keys(t.serviceCatOptions) as ServiceCatKey[]).map((key) => (
                  <option key={key} value={key}>
                    {t.serviceCatOptions[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-bold text-[#475569] dark:text-[#CBD5E1]">
                {t.serviceReserveSub}
              </label>
              <select
                value={serviceSubIdx}
                onChange={(e) => setServiceSubIdx(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-[#1A1D24] dark:text-white text-sm font-semibold focus:outline-none focus:border-orange-500"
              >
                {t.serviceSubOptions[serviceCat].map((item, idx) => (
                  <option key={item} value={idx}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {t.serviceReserveConfirm}
            </button>

            {reservedBanner && (
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                {t.serviceReserveSaved}
              </p>
            )}
          </form>

          {reservations.length > 0 && (
            <div className="pt-2 border-t border-[#DCE2EA] dark:border-[#2E3546] space-y-1.5 max-h-36 overflow-y-auto">
              {reservations.slice(0, 3).map((r) => (
                <div
                  key={r.id}
                  className="text-xs px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#14171F] border border-[#DCE2EA] dark:border-[#2E3546] flex flex-col gap-0.5"
                >
                  <span className="font-bold text-[#1A1D24] dark:text-white">
                    {t.serviceCatOptions[r.cat]}
                  </span>
                  <span className="text-[#64748B] dark:text-[#94A3B8]">
                    {t.serviceSubOptions[r.cat][r.subIdx] || t.serviceSubOptions[r.cat][0]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Paper Orders Table */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-4 sm:p-5 space-y-3">
        <h2 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">
          {t.recentOrdersTitle}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DCE2EA] dark:border-[#2E3546] text-[#64748B] dark:text-[#94A3B8]">
                <th className="py-2.5 pr-4 font-bold">ID</th>
                <th className="py-2.5 pr-4 font-bold">{t.colPair}</th>
                <th className="py-2.5 pr-4 font-bold">{t.buyAction}/{t.sellAction}</th>
                <th className="py-2.5 pr-4 font-bold text-right">{t.priceLabel}</th>
                <th className="py-2.5 pr-4 font-bold text-right">{t.amountLabel}</th>
                <th className="py-2.5 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {wallet.orders.slice(0, 5).map((ord) => (
                <tr
                  key={ord.id}
                  className="border-b border-[#EEF2F6] dark:border-[#242938] hover:bg-[#F8FAFC] dark:hover:bg-[#222736]"
                >
                  <td className="py-2.5 pr-4 font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {ord.id}
                  </td>
                  <td className="py-2.5 pr-4 font-bold text-[#1A1D24] dark:text-white">
                    {ord.symbol}
                  </td>
                  <td
                    className={`py-2.5 pr-4 font-bold ${
                      ord.side === 'BUY'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {ord.side === 'BUY' ? t.buyAction : t.sellAction} ({ord.type})
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-right text-[#1A1D24] dark:text-[#F1F5F9]">
                    ${ord.price.toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-right text-[#1A1D24] dark:text-[#F1F5F9]">
                    {ord.amount}
                  </td>
                  <td className="py-2.5 font-mono text-right font-bold text-sky-600 dark:text-sky-400">
                    {ord.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
