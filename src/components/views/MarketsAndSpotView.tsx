import React, { useState, useEffect } from 'react';
import { Search, ArrowUpRight, RefreshCw } from 'lucide-react';
import type {
  CandleBar,
  LangCode,
  MarketTicker,
  OrderbookData,
  PaperWallet,
  TechnicalIndicators,
  ThemeMode,
} from '../../types/platform';
import { TRANSLATIONS } from '../../i18n/translations';
import { CandlestickChart } from '../CandlestickChart';

interface MarketsViewProps {
  lang: LangCode;
  tickers: MarketTicker[];
  onSelectSymbol: (symbol: string) => void;
}

export const MarketsView: React.FC<MarketsViewProps> = ({ lang, tickers, onSelectSymbol }) => {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState('');

  const filtered = tickers.filter(
    (tk) =>
      tk.symbol.toLowerCase().includes(query.trim().toLowerCase()) ||
      tk.base.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="w-full max-w-none space-y-5">
      {/* Heatmap Grid */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">
            {t.marketHeatmapTitle}
          </h2>
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.marketSearchPlaceholder}
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm font-medium text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {filtered.map((tk) => {
            const up = tk.change24hPct >= 0;
            const intense = Math.abs(tk.change24hPct) >= 3;
            const tileBg = up
              ? intense
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 border-emerald-500/40'
              : intense
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-rose-500/15 dark:bg-rose-500/20 text-rose-900 dark:text-rose-200 border-rose-500/40';
            return (
              <button
                key={tk.symbol}
                type="button"
                onClick={() => onSelectSymbol(tk.symbol)}
                className={`p-3.5 rounded-xl border text-left transition-transform hover:scale-[1.02] cursor-pointer ${tileBg}`}
              >
                <div className="font-extrabold text-base">{tk.base}</div>
                <div className="font-mono text-sm font-bold mt-0.5">
                  ${tk.price.toLocaleString(undefined, { maximumFractionDigits: tk.price < 10 ? 4 : 2 })}
                </div>
                <div className="font-mono text-xs font-bold mt-1">
                  {up ? '+' : ''}
                  {tk.change24hPct.toFixed(2)}%
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* High-Density Market Table */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-4 sm:p-5 space-y-3">
        <h2 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">
          {t.marketTableTitle}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DCE2EA] dark:border-[#2E3546] text-[#64748B] dark:text-[#94A3B8]">
                <th className="py-3 pr-4 font-bold">{t.colPair}</th>
                <th className="py-3 pr-4 font-bold text-right">{t.colPrice}</th>
                <th className="py-3 pr-4 font-bold text-right">{t.colChange24h}</th>
                <th className="py-3 pr-4 font-bold text-right hidden md:table-cell">{t.colHigh24h}</th>
                <th className="py-3 pr-4 font-bold text-right hidden md:table-cell">{t.colLow24h}</th>
                <th className="py-3 pr-4 font-bold text-right hidden sm:table-cell">{t.colVolume24h}</th>
                <th className="py-3 font-bold text-right">{t.colAction}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tk) => {
                const up = tk.change24hPct >= 0;
                return (
                  <tr
                    key={tk.symbol}
                    className="border-b border-[#EEF2F6] dark:border-[#242938] hover:bg-[#F8FAFC] dark:hover:bg-[#222736]"
                  >
                    <td className="py-3 pr-4 font-extrabold text-[#1A1D24] dark:text-white">
                      {tk.base}/USDT
                    </td>
                    <td className="py-3 pr-4 font-mono text-right font-bold text-[#1A1D24] dark:text-[#F1F5F9]">
                      ${tk.price.toLocaleString(undefined, { maximumFractionDigits: tk.price < 10 ? 4 : 2 })}
                    </td>
                    <td
                      className={`py-3 pr-4 font-mono text-right font-bold ${
                        up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {up ? '+' : ''}
                      {tk.change24hPct.toFixed(2)}%
                    </td>
                    <td className="py-3 pr-4 font-mono text-right hidden md:table-cell text-[#475569] dark:text-[#CBD5E1]">
                      ${tk.high24h.toLocaleString(undefined, { maximumFractionDigits: tk.high24h < 10 ? 4 : 2 })}
                    </td>
                    <td className="py-3 pr-4 font-mono text-right hidden md:table-cell text-[#475569] dark:text-[#CBD5E1]">
                      ${tk.low24h.toLocaleString(undefined, { maximumFractionDigits: tk.low24h < 10 ? 4 : 2 })}
                    </td>
                    <td className="py-3 pr-4 font-mono text-right hidden sm:table-cell text-[#64748B] dark:text-[#94A3B8]">
                      ${(tk.volume24hUsdt / 1_000_000).toFixed(2)}M
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectSymbol(tk.symbol)}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{t.tradeNowBtn}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface SpotTradingViewProps {
  lang: LangCode;
  theme: ThemeMode;
  token: string;
  selectedSymbol: string;
  onChangeSymbol: (sym: string) => void;
  tickers: MarketTicker[];
  wallet: PaperWallet;
  onWalletUpdate: (w: PaperWallet) => void;
}

export const SpotTradingView: React.FC<SpotTradingViewProps> = ({
  lang,
  theme,
  token,
  selectedSymbol,
  onChangeSymbol,
  tickers,
  wallet,
  onWalletUpdate,
}) => {
  const t = TRANSLATIONS[lang];
  const [interval, setIntervalState] = useState('1h');
  const [candles, setCandles] = useState<CandleBar[]>([]);
  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null);
  const [orderbook, setOrderbook] = useState<OrderbookData | null>(null);
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [limitPrice, setLimitPrice] = useState('');
  const [amount, setAmount] = useState('0.05');
  const [submitting, setSubmitting] = useState(false);
  const [orderMsg, setOrderMsg] = useState('');
  const [orderErr, setOrderErr] = useState('');
  const [bottomTab, setBottomTab] = useState<'open' | 'trades'>('open');

  const currentTicker = tickers.find((tk) => tk.symbol === selectedSymbol) || tickers[0];
  const livePrice = currentTicker?.price || 96840;
  const baseAsset = selectedSymbol.replace('USDT', '');

  useEffect(() => {
    setLimitPrice(String(livePrice));
  }, [selectedSymbol, livePrice]);

  useEffect(() => {
    let active = true;
    async function loadChartAndBook() {
      try {
        const [kResp, obResp] = await Promise.all([
          fetch(`/api/market/klines?symbol=${selectedSymbol}&interval=${interval}&limit=120`),
          fetch(`/api/market/orderbook?symbol=${selectedSymbol}`),
        ]);
        const kJson = (await kResp.json()) as { candles?: CandleBar[]; indicators?: TechnicalIndicators };
        const obJson = (await obResp.json()) as OrderbookData;
        if (!active) return;
        if (kJson.candles) setCandles(kJson.candles);
        if (kJson.indicators) setIndicators(kJson.indicators);
        if (obJson.bids) setOrderbook(obJson);
      } catch {
        // ignore transient network glitches
      }
    }
    loadChartAndBook();
    const timer = setInterval(loadChartAndBook, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [selectedSymbol, interval]);

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    setOrderMsg('');
    setOrderErr('');
    setSubmitting(true);
    try {
      const resp = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          symbol: `${baseAsset}/USDT`,
          side,
          type: orderType,
          price: orderType === 'LIMIT' ? Number(limitPrice) : livePrice,
          amount: Number(amount),
        }),
      });
      const json = (await resp.json()) as { wallet?: PaperWallet; error?: string };
      if (!resp.ok || !json.wallet) {
        setOrderErr(json.error || t.loginErrorGeneric);
        return;
      }
      onWalletUpdate(json.wallet);
      setOrderMsg(t.orderSuccessMsg);
      setTimeout(() => setOrderMsg(''), 3500);
    } catch {
      setOrderErr(t.loginErrorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelOrder(orderId: string) {
    try {
      const resp = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await resp.json()) as { wallet?: PaperWallet };
      if (resp.ok && json.wallet) {
        onWalletUpdate(json.wallet);
      }
    } catch {
      // ignore
    }
  }

  const execPrice = orderType === 'LIMIT' ? Number(limitPrice) || livePrice : livePrice;
  const estTotal = execPrice * (Number(amount) || 0);
  const availUsdt = wallet.balances.USDT || 0;
  const availCoin = wallet.balances[baseAsset] || 0;

  return (
    <div className="w-full max-w-none space-y-4">
      {/* Top Pair Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedSymbol}
            onChange={(e) => onChangeSymbol(e.target.value)}
            className="min-h-[42px] px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-base font-extrabold text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500"
          >
            {tickers.map((tk) => (
              <option key={tk.symbol} value={tk.symbol}>
                {tk.base}/USDT
              </option>
            ))}
          </select>

          <span className="text-2xl font-mono font-black text-[#1A1D24] dark:text-white">
            ${livePrice.toLocaleString(undefined, { maximumFractionDigits: livePrice < 10 ? 4 : 2 })}
          </span>

          <span
            className={`text-sm font-mono font-bold ${
              (currentTicker?.change24hPct || 0) >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {(currentTicker?.change24hPct || 0) >= 0 ? '+' : ''}
            {(currentTicker?.change24hPct || 0).toFixed(2)}%
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {['1m', '5m', '15m', '1h', '4h', '1d'].map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setIntervalState(tf)}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                interval === tf
                  ? 'bg-orange-500 text-white'
                  : 'bg-[#EEF2F6] dark:bg-[#14171F] text-[#475569] dark:text-[#CBD5E1] hover:text-orange-500'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop 12-Col Full-Width Grid (Chart 6 + Orderbook 3 + Order Entry 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left/Center: TradingView Candlestick Chart + Live TA Indicators */}
        <div className="lg:col-span-6 xl:col-span-6 rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-3 sm:p-4 space-y-3">
          {candles.length > 0 ? (
            <CandlestickChart candles={candles} theme={theme} height={390} />
          ) : (
            <div className="h-[390px] flex items-center justify-center text-sm text-[#64748B] dark:text-[#94A3B8]">
              <RefreshCw className="w-5 h-5 animate-spin mr-2" />
              Loading live candlesticks...
            </div>
          )}

          {indicators && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#DCE2EA] dark:border-[#2E3546] text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#14171F]">
                <span className="text-[#64748B] dark:text-[#94A3B8]">RSI(14): </span>
                <strong className="text-[#1A1D24] dark:text-white">{indicators.rsi14}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#14171F]">
                <span className="text-[#64748B] dark:text-[#94A3B8]">EMA20: </span>
                <strong className="text-[#1A1D24] dark:text-white">{indicators.ema20}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#14171F]">
                <span className="text-[#64748B] dark:text-[#94A3B8]">EMA50: </span>
                <strong className="text-[#1A1D24] dark:text-white">{indicators.ema50}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#14171F]">
                <span className="text-[#64748B] dark:text-[#94A3B8]">ATR(14): </span>
                <strong className="text-[#1A1D24] dark:text-white">{indicators.atr14}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Middle: Live Orderbook */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-3 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[#1A1D24] dark:text-white">
              {t.orderbookTitle}
            </h3>
            {orderbook && (
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {t.orderbookImbalance}: {orderbook.imbalancePct}%
              </span>
            )}
          </div>

          <div className="space-y-1 text-xs font-mono">
            {(orderbook?.asks || []).slice(0, 7).reverse().map((lvl, idx) => (
              <button
                key={`ask-${idx}`}
                type="button"
                onClick={() => {
                  setOrderType('LIMIT');
                  setLimitPrice(String(lvl.price));
                }}
                className="w-full flex justify-between px-2 py-1 rounded hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer"
              >
                <span>{lvl.price.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
                <span className="text-[#475569] dark:text-[#CBD5E1]">{lvl.size.toFixed(4)}</span>
              </button>
            ))}

            <div className="my-1.5 py-1.5 px-2 rounded-lg bg-[#F8FAFC] dark:bg-[#14171F] text-center font-extrabold text-sm text-[#1A1D24] dark:text-white">
              ${livePrice.toLocaleString(undefined, { maximumFractionDigits: 4 })}
            </div>

            {(orderbook?.bids || []).slice(0, 7).map((lvl, idx) => (
              <button
                key={`bid-${idx}`}
                type="button"
                onClick={() => {
                  setOrderType('LIMIT');
                  setLimitPrice(String(lvl.price));
                }}
                className="w-full flex justify-between px-2 py-1 rounded hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 cursor-pointer"
              >
                <span>{lvl.price.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
                <span className="text-[#475569] dark:text-[#CBD5E1]">{lvl.size.toFixed(4)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Spot Buy / Sell Order Form */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-4 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EEF2F6] dark:bg-[#14171F]">
            <button
              type="button"
              onClick={() => setSide('BUY')}
              className={`min-h-[42px] rounded-lg text-sm font-extrabold transition-colors cursor-pointer ${
                side === 'BUY'
                  ? 'bg-emerald-600 text-white'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              {t.buyAction}
            </button>
            <button
              type="button"
              onClick={() => setSide('SELL')}
              className={`min-h-[42px] rounded-lg text-sm font-extrabold transition-colors cursor-pointer ${
                side === 'SELL'
                  ? 'bg-rose-600 text-white'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              {t.sellAction}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setOrderType('MARKET')}
              className={`min-h-[38px] rounded-lg text-xs font-bold border cursor-pointer ${
                orderType === 'MARKET'
                  ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400'
                  : 'border-[#DCE2EA] dark:border-[#2E3546] text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              {t.orderTypeMarket}
            </button>
            <button
              type="button"
              onClick={() => setOrderType('LIMIT')}
              className={`min-h-[38px] rounded-lg text-xs font-bold border cursor-pointer ${
                orderType === 'LIMIT'
                  ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400'
                  : 'border-[#DCE2EA] dark:border-[#2E3546] text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              {t.orderTypeLimit}
            </button>
          </div>

          <form onSubmit={handleSubmitOrder} className="space-y-3">
            <div className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8] flex justify-between">
              <span>{t.availableBalance}:</span>
              <strong className="text-[#1A1D24] dark:text-white">
                {side === 'BUY'
                  ? `${availUsdt.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT`
                  : `${availCoin} ${baseAsset}`}
              </strong>
            </div>

            {orderType === 'LIMIT' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                  {t.priceLabel}
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono text-sm font-bold text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                {t.amountLabel} ({baseAsset})
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono text-sm font-bold text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* Quick Percentage Buttons */}
            <div className="grid grid-cols-4 gap-1.5">
              {[0.1, 0.25, 0.5, 1].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    if (side === 'BUY') {
                      const qty = ((availUsdt * pct) / Math.max(1, execPrice)) * 0.99;
                      setAmount(qty.toFixed(4));
                    } else {
                      setAmount((availCoin * pct).toFixed(4));
                    }
                  }}
                  className="py-1.5 rounded-lg bg-[#EEF2F6] dark:bg-[#14171F] text-xs font-mono font-bold text-[#475569] dark:text-[#CBD5E1] hover:text-orange-500 cursor-pointer"
                >
                  {pct * 100}%
                </button>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] flex justify-between text-xs font-mono">
              <span className="text-[#64748B] dark:text-[#94A3B8]">{t.totalLabel}</span>
              <strong className="text-[#1A1D24] dark:text-white">
                ${estTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </strong>
            </div>

            {orderErr && (
              <p className="text-xs font-bold text-rose-600 dark:text-rose-400">{orderErr}</p>
            )}
            {orderMsg && (
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{orderMsg}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full min-h-[50px] rounded-xl font-extrabold text-base text-white shadow-md transition-colors cursor-pointer disabled:opacity-60 ${
                side === 'BUY'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {side === 'BUY' ? t.submitBuyBtn : t.submitSellBtn}
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Open Orders & Trade Fills */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-4 space-y-3">
        <div className="flex items-center gap-3 border-b border-[#DCE2EA] dark:border-[#2E3546] pb-2">
          <button
            type="button"
            onClick={() => setBottomTab('open')}
            className={`px-3 py-1.5 rounded-lg text-sm font-bold cursor-pointer ${
              bottomTab === 'open'
                ? 'bg-orange-500 text-white'
                : 'text-[#64748B] dark:text-[#94A3B8]'
            }`}
          >
            {t.openOrdersTab} ({wallet.orders.length})
          </button>
          <button
            type="button"
            onClick={() => setBottomTab('trades')}
            className={`px-3 py-1.5 rounded-lg text-sm font-bold cursor-pointer ${
              bottomTab === 'trades'
                ? 'bg-orange-500 text-white'
                : 'text-[#64748B] dark:text-[#94A3B8]'
            }`}
          >
            {t.tradeHistoryTab} ({wallet.trades.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          {bottomTab === 'open' ? (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-[#64748B] dark:text-[#94A3B8] border-b border-[#DCE2EA] dark:border-[#2E3546]">
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">{t.colPair}</th>
                  <th className="py-2 pr-4">{t.buyAction}/{t.sellAction}</th>
                  <th className="py-2 pr-4 text-right">{t.priceLabel}</th>
                  <th className="py-2 pr-4 text-right">{t.amountLabel}</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {wallet.orders.map((o) => (
                  <tr key={o.id} className="border-b border-[#EEF2F6] dark:border-[#242938]">
                    <td className="py-2.5 pr-4 font-mono text-xs">{o.id}</td>
                    <td className="py-2.5 pr-4 font-bold">{o.symbol}</td>
                    <td
                      className={`py-2.5 pr-4 font-bold ${
                        o.side === 'BUY' ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {o.side} · {o.status}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-right">${o.price.toLocaleString()}</td>
                    <td className="py-2.5 pr-4 font-mono text-right">{o.amount}</td>
                    <td className="py-2.5 text-right">
                      {o.status === 'OPEN' ? (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(o.id)}
                          className="px-2.5 py-1 rounded-md bg-rose-600 text-white text-xs font-bold cursor-pointer"
                        >
                          {t.cancelBtn}
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-[#64748B]">{o.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-[#64748B] dark:text-[#94A3B8] border-b border-[#DCE2EA] dark:border-[#2E3546]">
                  <th className="py-2 pr-4">Trade ID</th>
                  <th className="py-2 pr-4">{t.colPair}</th>
                  <th className="py-2 pr-4">{t.buyAction}/{t.sellAction}</th>
                  <th className="py-2 pr-4 text-right">{t.priceLabel}</th>
                  <th className="py-2 pr-4 text-right">{t.amountLabel}</th>
                  <th className="py-2 text-right">Fee (USDT)</th>
                </tr>
              </thead>
              <tbody>
                {wallet.trades.map((tr) => (
                  <tr key={tr.id} className="border-b border-[#EEF2F6] dark:border-[#242938]">
                    <td className="py-2.5 pr-4 font-mono text-xs">{tr.id}</td>
                    <td className="py-2.5 pr-4 font-bold">{tr.symbol}</td>
                    <td
                      className={`py-2.5 pr-4 font-bold ${
                        tr.side === 'BUY' ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {tr.side}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-right">${tr.price.toLocaleString()}</td>
                    <td className="py-2.5 pr-4 font-mono text-right">{tr.amount}</td>
                    <td className="py-2.5 font-mono text-right">{tr.fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
