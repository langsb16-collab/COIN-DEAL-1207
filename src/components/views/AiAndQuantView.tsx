import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Bot,
  Play,
  Pause,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  FlaskConical,
  ArrowLeftRight,
  Copy,
  Sparkles,
} from 'lucide-react';
import type {
  ArbitragePair,
  FxRates,
  LangCode,
  MarketTicker,
  OrderbookData,
  PaperWallet,
  TechnicalIndicators,
} from '../../types/platform';
import { TRANSLATIONS } from '../../i18n/translations';

interface AiRadarViewProps {
  lang: LangCode;
  tickers: MarketTicker[];
}

export const AiRadarView: React.FC<AiRadarViewProps> = ({ lang, tickers }) => {
  const t = TRANSLATIONS[lang];
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null);
  const [orderbook, setOrderbook] = useState<OrderbookData | null>(null);
  const [dataSource, setDataSource] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [kResp, obResp] = await Promise.all([
          fetch(`/api/market/klines?symbol=${symbol}&interval=1h&limit=100`),
          fetch(`/api/market/orderbook?symbol=${symbol}`),
        ]);
        const kJson = (await kResp.json()) as { indicators?: TechnicalIndicators; source?: string };
        const obJson = (await obResp.json()) as OrderbookData;
        if (!active) return;
        if (kJson.indicators) setIndicators(kJson.indicators);
        if (kJson.source) setDataSource(kJson.source);
        if (obJson.bids) setOrderbook(obJson);
      } catch {
        // ignore
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [symbol]);

  const ticker = tickers.find((tk) => tk.symbol === symbol) || tickers[0];
  const price = ticker?.price || 96840;
  const rsi = indicators?.rsi14 ?? 52;
  const ema20 = indicators?.ema20 ?? price;
  const ema50 = indicators?.ema50 ?? price * 0.99;
  const imbalance = orderbook?.imbalancePct ?? 54;
  const atrPct = indicators && price > 0 ? (indicators.atr14 / price) * 100 : 1.4;

  const bullishScore =
    (ema20 >= ema50 ? 35 : 10) +
    (rsi < 45 ? 30 : rsi < 65 ? 20 : 5) +
    (imbalance >= 52 ? 35 : 15);

  const bullSignal =
    lang === 'ko'
      ? `EMA20(${ema20.toLocaleString()}) > EMA50(${ema50.toLocaleString()}) 및 매수호가 비중 ${imbalance}% 기반 단기 상승 모멘텀 우위`
      : lang === 'zh'
      ? `EMA20(${ema20.toLocaleString()}) 位于 EMA50(${ema50.toLocaleString()}) 上方，且买盘占比达 ${imbalance}%，短线动能偏多`
      : lang === 'ja'
      ? `EMA20(${ema20.toLocaleString()}) > EMA50(${ema50.toLocaleString()}) かつ買い板比率 ${imbalance}% により短期上昇モメンタム優勢`
      : `EMA20 (${ema20.toLocaleString()}) vs EMA50 (${ema50.toLocaleString()}) with ${imbalance}% bid depth supports upward momentum.`;

  const bearSignal =
    lang === 'ko'
      ? `RSI(14) ${rsi} 수준 및 볼린저 상단(${(indicators?.bbUpper || price * 1.03).toLocaleString()}) 근접 시 단기 차익 실현 매물 출회 가능성`
      : lang === 'zh'
      ? `RSI(14) 当前为 ${rsi}，接近布林带上轨(${(indicators?.bbUpper || price * 1.03).toLocaleString()})时需警惕获利回吐抛压`
      : lang === 'ja'
      ? `RSI(14) は ${rsi} で推移し、ボリンジャー上限(${(indicators?.bbUpper || price * 1.03).toLocaleString()})付近での利益確定売りに警戒`
      : `RSI(14) at ${rsi} near Bollinger Upper (${(indicators?.bbUpper || price * 1.03).toLocaleString()}) signals potential profit-taking resistance.`;

  const riskNote =
    lang === 'ko'
      ? `1시간봉 ATR 변동성 ${atrPct.toFixed(2)}% 기준 권장 손절폭 -${Math.max(2, atrPct * 1.8).toFixed(1)}% 및 1회 포지션 15% 이내 제한`
      : lang === 'zh'
      ? `基于1小时 ATR 波动率 ${atrPct.toFixed(2)}%，建议止损设于 -${Math.max(2, atrPct * 1.8).toFixed(1)}% 且单笔仓位控制在15%以内`
      : lang === 'ja'
      ? `1時間足 ATR変動率 ${atrPct.toFixed(2)}% に基づき、損切り -${Math.max(2, atrPct * 1.8).toFixed(1)}%・1回建玉15%以内を推奨`
      : `Based on 1H ATR volatility of ${atrPct.toFixed(2)}%, keep stop-loss near -${Math.max(2, atrPct * 1.8).toFixed(1)}% and cap single position size at 15%.`;

  return (
    <div className="w-full max-w-none space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1A1D24] dark:text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-orange-500" />
            <span>{t.aiRadarTitle}</span>
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-1">{t.aiRadarSubtitle}</p>
        </div>
        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-extrabold text-sm text-[#1A1D24] dark:text-white"
        >
          {tickers.map((tk) => (
            <option key={tk.symbol} value={tk.symbol}>
              {tk.base}/USDT
            </option>
          ))}
        </select>
      </div>

      {/* 4 Deterministic Agent Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-1.5">
          <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">{t.agentMarketLabel}</p>
          <p className="text-2xl font-mono font-black text-[#1A1D24] dark:text-white">
            ${price.toLocaleString(undefined, { maximumFractionDigits: 4 })}
          </p>
          <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
            EMA20: {ema20.toLocaleString()} · EMA50: {ema50.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-1.5">
          <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">{t.agentTechLabel}</p>
          <p className="text-2xl font-mono font-black text-[#1A1D24] dark:text-white">
            RSI {rsi}
          </p>
          <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
            MACD {indicators?.macd ?? 0} / Sig {indicators?.signal ?? 0}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-1.5">
          <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">{t.agentOrderbookLabel}</p>
          <p className="text-2xl font-mono font-black text-emerald-600 dark:text-emerald-400">
            {imbalance}% Bid
          </p>
          <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
            {t.confidenceLabel}: {bullishScore}%
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-1.5">
          <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">{t.agentRiskLabel}</p>
          <p className="text-2xl font-mono font-black text-amber-500">
            ATR {atrPct.toFixed(2)}%
          </p>
          <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
            {t.dataBasisLabel}: {dataSource || 'Public Candles'}
          </p>
        </div>
      </div>

      {/* 3-Way Multi-Agent Strategy Debate */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-emerald-500/40 p-5 space-y-2">
          <h3 className="font-extrabold text-base text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            <span>{t.debateBullTitle}</span>
          </h3>
          <p className="text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed">{bullSignal}</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-rose-500/40 p-5 space-y-2">
          <h3 className="font-extrabold text-base text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <TrendingDown className="w-5 h-5" />
            <span>{t.debateBearTitle}</span>
          </h3>
          <p className="text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed">{bearSignal}</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-amber-500/40 p-5 space-y-2">
          <h3 className="font-extrabold text-base text-amber-600 dark:text-amber-400 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            <span>{t.debateRiskTitle}</span>
          </h3>
          <p className="text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed">{riskNote}</p>
        </div>
      </div>
    </div>
  );
};

interface AiBotsViewProps {
  lang: LangCode;
  token: string;
  wallet: PaperWallet;
  onWalletUpdate: (w: PaperWallet) => void;
}

export const AiBotsView: React.FC<AiBotsViewProps> = ({ lang, token, wallet, onWalletUpdate }) => {
  const t = TRANSLATIONS[lang];
  const [prompt, setPrompt] = useState(t.nlPreset1);
  const [parsed, setParsed] = useState({
    name: 'BTC RSI Reversal Strategy',
    symbol: 'BTC/USDT',
    buyCondition: 'RSI(14) <= 30',
    sellCondition: 'TakeProfit +6%',
    stopLossPct: 3,
    takeProfitPct: 6,
    allocationUsdt: 5000,
  });
  const [busy, setBusy] = useState(false);

  function parseNaturalLanguage(input: string) {
    const upper = input.toUpperCase();
    const sym = upper.includes('ETH')
      ? 'ETH/USDT'
      : upper.includes('SOL')
      ? 'SOL/USDT'
      : upper.includes('XRP')
      ? 'XRP/USDT'
      : 'BTC/USDT';
    const rsiMatch = input.match(/RSI[^\d]*(\d{1,2})/i);
    const slMatch = input.match(/(?:손절|stop\s*loss|sl|止损|損切り)[^\d]*(\d+(?:\.\d+)?)/i);
    const tpMatch = input.match(/(?:익절|take\s*profit|tp|止盈|利確)[^\d]*(\d+(?:\.\d+)?)/i);

    const rsiVal = rsiMatch ? Number(rsiMatch[1]) : 30;
    const slVal = slMatch ? Number(slMatch[1]) : 3;
    const tpVal = tpMatch ? Number(tpMatch[1]) : 6;
    const isEma = /EMA/i.test(input);

    setParsed({
      name: `${sym.split('/')[0]} ${isEma ? 'EMA Momentum' : `RSI(${rsiVal})`} Bot`,
      symbol: sym,
      buyCondition: isEma ? 'EMA(20) > EMA(50)' : `RSI(14) <= ${rsiVal}`,
      sellCondition: `TakeProfit +${tpVal}%`,
      stopLossPct: slVal,
      takeProfitPct: tpVal,
      allocationUsdt: 5000,
    });
  }

  async function deployBot(config: typeof parsed) {
    setBusy(true);
    try {
      const resp = await fetch('/api/bots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(config),
      });
      const json = (await resp.json()) as { wallet?: PaperWallet };
      if (resp.ok && json.wallet) onWalletUpdate(json.wallet);
    } finally {
      setBusy(false);
    }
  }

  async function toggleBot(botId: string) {
    const resp = await fetch(`/api/bots/${botId}/toggle`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = (await resp.json()) as { wallet?: PaperWallet };
    if (resp.ok && json.wallet) onWalletUpdate(json.wallet);
  }

  const marketplaceTemplates = [
    {
      name: 'FreqAI BTC Volatility Breakout',
      symbol: 'BTC/USDT',
      buyCondition: 'Bollinger Upper Close + Volume > 1.4x',
      sellCondition: 'TakeProfit +7.5%',
      stopLossPct: 2.5,
      takeProfitPct: 7.5,
      allocationUsdt: 8000,
      winRate: '63.4%',
    },
    {
      name: 'Hummingbot SOL Spread Maker',
      symbol: 'SOL/USDT',
      buyCondition: 'Orderbook Bid Imbalance >= 62%',
      sellCondition: 'TakeProfit +4.0%',
      stopLossPct: 2.0,
      takeProfitPct: 4.0,
      allocationUsdt: 5000,
      winRate: '58.9%',
    },
    {
      name: 'TA-Lib ETH Mean Reversion',
      symbol: 'ETH/USDT',
      buyCondition: 'RSI(14) <= 28 && Price <= BB Lower',
      sellCondition: 'RSI(14) >= 62',
      stopLossPct: 3.2,
      takeProfitPct: 5.8,
      allocationUsdt: 6500,
      winRate: '61.2%',
    },
  ];

  return (
    <div className="w-full max-w-none space-y-5">
      {/* Natural Language Strategy Builder */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-4">
        <h2 className="text-xl font-extrabold text-[#1A1D24] dark:text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-orange-500" />
          <span>{t.nlStrategyTitle}</span>
        </h2>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setPrompt(t.nlPreset1);
              parseNaturalLanguage(t.nlPreset1);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#EEF2F6] dark:bg-[#14171F] text-xs font-bold text-[#374151] dark:text-[#CBD5E1] hover:text-orange-500 cursor-pointer"
          >
            {t.nlPreset1}
          </button>
          <button
            type="button"
            onClick={() => {
              setPrompt(t.nlPreset2);
              parseNaturalLanguage(t.nlPreset2);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#EEF2F6] dark:bg-[#14171F] text-xs font-bold text-[#374151] dark:text-[#CBD5E1] hover:text-orange-500 cursor-pointer"
          >
            {t.nlPreset2}
          </button>
        </div>

        <textarea
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={t.nlStrategyPlaceholder}
          className="w-full p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm font-medium text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500"
        />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#DCE2EA] dark:border-[#2E3546] text-xs font-mono">
          <div>
            <span className="text-[#64748B]">Pair:</span>
            <div className="font-bold text-[#1A1D24] dark:text-white">{parsed.symbol}</div>
          </div>
          <div>
            <span className="text-[#64748B]">Buy:</span>
            <div className="font-bold text-emerald-600 dark:text-emerald-400">{parsed.buyCondition}</div>
          </div>
          <div>
            <span className="text-[#64748B]">Sell:</span>
            <div className="font-bold text-sky-600 dark:text-sky-400">{parsed.sellCondition}</div>
          </div>
          <div>
            <span className="text-[#64748B]">StopLoss:</span>
            <div className="font-bold text-rose-600 dark:text-rose-400">-{parsed.stopLossPct}%</div>
          </div>
          <div>
            <span className="text-[#64748B]">Mode:</span>
            <div className="font-bold text-orange-500">Paper Safe</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => parseNaturalLanguage(prompt)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#3A4256] font-bold text-sm text-[#1A1D24] dark:text-white hover:border-orange-500 cursor-pointer"
          >
            {t.nlParseBtn}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => deployBot(parsed)}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {t.nlDeployBotBtn}
          </button>
        </div>
      </div>

      {/* Active Bots Control Center */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-4">
        <h3 className="text-lg font-extrabold text-[#1A1D24] dark:text-white flex items-center gap-2">
          <Bot className="w-5 h-5 text-orange-500" />
          <span>{t.activeBotsTitle}</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {wallet.bots.map((bot) => (
            <div
              key={bot.id}
              className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#DCE2EA] dark:border-[#2E3546] space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-base text-[#1A1D24] dark:text-white">{bot.name}</h4>
                  <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                    {bot.symbol} · {bot.strategyType}
                  </p>
                </div>
                <span
                  className={`text-xs font-mono font-bold ${
                    bot.status === 'RUNNING' ? 'text-emerald-500' : 'text-amber-500'
                  }`}
                >
                  {bot.status === 'RUNNING' ? t.botStatusRunning : t.botStatusPaused}
                </span>
              </div>
              <p className="text-xs font-mono text-[#475569] dark:text-[#CBD5E1]">
                {bot.buyCondition} | SL -{bot.stopLossPct}%
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-[#DCE2EA] dark:border-[#2E3546]">
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  +${bot.pnlUsdt.toLocaleString()} ({bot.pnlPct >= 0 ? '+' : ''}
                  {bot.pnlPct}%)
                </span>
                <button
                  type="button"
                  onClick={() => toggleBot(bot.id)}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-900 dark:bg-[#252B3B] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {bot.status === 'RUNNING' ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>{t.pauseBot}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>{t.resumeBot}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strategy Marketplace */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-4">
        <h3 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">
          {t.strategyMarketTitle}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {marketplaceTemplates.map((tpl) => (
            <div
              key={tpl.name}
              className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#DCE2EA] dark:border-[#2E3546] flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="font-extrabold text-sm text-[#1A1D24] dark:text-white">{tpl.name}</div>
                <div className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                  {tpl.symbol} · {t.winRateLabel}: {tpl.winRate}
                </div>
                <div className="text-xs font-mono text-[#475569] dark:text-[#CBD5E1]">
                  {tpl.buyCondition}
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => deployBot(tpl)}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{t.cloneStrategyBtn}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface QuantBacktestViewProps {
  lang: LangCode;
  token: string;
  tickers: MarketTicker[];
  wallet: PaperWallet;
  onWalletUpdate: (w: PaperWallet) => void;
}

export const QuantBacktestView: React.FC<QuantBacktestViewProps> = ({
  lang,
  token,
  tickers,
  wallet,
  onWalletUpdate,
}) => {
  const t = TRANSLATIONS[lang];
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [interval, setIntervalVal] = useState('1h');
  const [rsiBuy, setRsiBuy] = useState(35);
  const [rsiSell, setRsiSell] = useState(65);
  const [stopLossPct, setStopLossPct] = useState(3);
  const [running, setRunning] = useState(false);
  const [latestResult, setLatestResult] = useState<{
    returnPct: number;
    maxDrawdownPct: number;
    winRatePct: number;
    sharpeRatio: number;
    equityCurve: Array<{ time: number; equity: number }>;
    candleSource: string;
  } | null>(null);

  async function handleRunBacktest(e: React.FormEvent) {
    e.preventDefault();
    setRunning(true);
    try {
      const resp = await fetch('/api/backtest/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ symbol, interval, rsiBuy, rsiSell, stopLossPct }),
      });
      const json = (await resp.json()) as {
        backtest?: { returnPct: number; maxDrawdownPct: number; winRatePct: number; sharpeRatio: number };
        equityCurve?: Array<{ time: number; equity: number }>;
        candleSource?: string;
        wallet?: PaperWallet;
      };
      if (resp.ok && json.backtest && json.wallet) {
        onWalletUpdate(json.wallet);
        setLatestResult({
          ...json.backtest,
          equityCurve: json.equityCurve || [],
          candleSource: json.candleSource || 'Binance Historical Candles',
        });
      }
    } finally {
      setRunning(false);
    }
  }

  const displayMetric = latestResult || wallet.backtests[0];

  return (
    <div className="w-full max-w-none space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1A1D24] dark:text-white flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-orange-500" />
            <span>{t.quantTitle}</span>
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-1">{t.quantSubtitle}</p>
        </div>

        <form onSubmit={handleRunBacktest} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold mb-1 text-[#475569] dark:text-[#CBD5E1]">{t.colPair}</label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm font-bold text-[#1A1D24] dark:text-white"
            >
              {tickers.map((tk) => (
                <option key={tk.symbol} value={tk.symbol}>
                  {tk.base}/USDT
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-[#475569] dark:text-[#CBD5E1]">Timeframe</label>
            <select
              value={interval}
              onChange={(e) => setIntervalVal(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm font-bold text-[#1A1D24] dark:text-white"
            >
              {['15m', '1h', '4h', '1d'].map((tf) => (
                <option key={tf} value={tf}>
                  {tf}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-[#475569] dark:text-[#CBD5E1]">{t.rsiBuyLabel}</label>
            <input
              type="number"
              min={10}
              max={50}
              value={rsiBuy}
              onChange={(e) => setRsiBuy(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono text-sm font-bold text-[#1A1D24] dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-[#475569] dark:text-[#CBD5E1]">{t.rsiSellLabel}</label>
            <input
              type="number"
              min={50}
              max={90}
              value={rsiSell}
              onChange={(e) => setRsiSell(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono text-sm font-bold text-[#1A1D24] dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-[#475569] dark:text-[#CBD5E1]">{t.stopLossLabel}</label>
            <input
              type="number"
              step="0.5"
              min={0.5}
              max={20}
              value={stopLossPct}
              onChange={(e) => setStopLossPct(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono text-sm font-bold text-[#1A1D24] dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={running}
            className="min-h-[44px] px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-sm cursor-pointer disabled:opacity-60"
          >
            {t.runBacktestBtn}
          </button>
        </form>
      </div>

      {displayMetric && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5">
            <p className="text-xs font-bold text-[#64748B]">{t.cumReturnLabel}</p>
            <p
              className={`text-2xl font-mono font-black mt-1 ${
                displayMetric.returnPct >= 0 ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              {displayMetric.returnPct >= 0 ? '+' : ''}
              {displayMetric.returnPct}%
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5">
            <p className="text-xs font-bold text-[#64748B]">{t.maxDrawdownLabel}</p>
            <p className="text-2xl font-mono font-black mt-1 text-rose-500">
              {displayMetric.maxDrawdownPct}%
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5">
            <p className="text-xs font-bold text-[#64748B]">{t.winRateLabel}</p>
            <p className="text-2xl font-mono font-black mt-1 text-[#1A1D24] dark:text-white">
              {displayMetric.winRatePct}%
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5">
            <p className="text-xs font-bold text-[#64748B]">{t.sharpeLabel}</p>
            <p className="text-2xl font-mono font-black mt-1 text-sky-500">
              {displayMetric.sharpeRatio}
            </p>
          </div>
        </div>
      )}

      {/* Backtest History Table */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-3">
        <h3 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">
          {t.backtestHistoryTitle}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE2EA] dark:border-[#2E3546] text-[#64748B]">
                <th className="py-2 pr-4">ID</th>
                <th className="py-2 pr-4">{t.colPair}</th>
                <th className="py-2 pr-4">Strategy</th>
                <th className="py-2 pr-4 text-right">{t.cumReturnLabel}</th>
                <th className="py-2 pr-4 text-right">{t.maxDrawdownLabel}</th>
                <th className="py-2 text-right">{t.winRateLabel}</th>
              </tr>
            </thead>
            <tbody>
              {wallet.backtests.map((bt) => (
                <tr key={bt.id} className="border-b border-[#EEF2F6] dark:border-[#242938]">
                  <td className="py-2.5 pr-4 font-mono text-xs">{bt.id}</td>
                  <td className="py-2.5 pr-4 font-bold">{bt.symbol} ({bt.interval})</td>
                  <td className="py-2.5 pr-4">{bt.strategyName}</td>
                  <td
                    className={`py-2.5 pr-4 font-mono font-bold text-right ${
                      bt.returnPct >= 0 ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {bt.returnPct >= 0 ? '+' : ''}
                    {bt.returnPct}%
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-right text-rose-500">
                    {bt.maxDrawdownPct}%
                  </td>
                  <td className="py-2.5 font-mono text-right">{bt.winRatePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface ArbitrageViewProps {
  lang: LangCode;
  arbPairs: ArbitragePair[];
  fx: FxRates | null;
}

export const ArbitrageView: React.FC<ArbitrageViewProps> = ({ lang, arbPairs, fx }) => {
  const t = TRANSLATIONS[lang];
  const [krwCapital, setKrwCapital] = useState(10_000_000);

  return (
    <div className="w-full max-w-none space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#1A1D24] dark:text-white flex items-center gap-2">
              <ArrowLeftRight className="w-6 h-6 text-sky-500" />
              <span>{t.arbTitle}</span>
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-1">{t.arbSubtitle}</p>
          </div>
          {fx && (
            <div className="px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#DCE2EA] dark:border-[#2E3546] text-xs font-mono">
              1 USD = <strong>{fx.KRW.toLocaleString()} KRW</strong> · {fx.source}
            </div>
          )}
        </div>

        <div className="max-w-sm space-y-1.5">
          <label className="block text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
            {t.arbAmountLabel}
          </label>
          <input
            type="number"
            step={1000000}
            min={100000}
            value={krwCapital}
            onChange={(e) => setKrwCapital(Math.max(100000, Number(e.target.value)))}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono text-base font-bold text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE2EA] dark:border-[#2E3546] text-[#64748B]">
                <th className="py-2.5 pr-4">{t.colPair}</th>
                <th className="py-2.5 pr-4 text-right">{t.arbBinancePrice}</th>
                <th className="py-2.5 pr-4 text-right">{t.arbUpbitPrice}</th>
                <th className="py-2.5 pr-4 text-right">{t.arbSpreadPct}</th>
                <th className="py-2.5 text-right">{t.arbEstProfit}</th>
              </tr>
            </thead>
            <tbody>
              {arbPairs.map((pair) => {
                const estProfitKrw = Math.round(krwCapital * (pair.netPct / 100));
                return (
                  <tr key={pair.symbol} className="border-b border-[#EEF2F6] dark:border-[#242938]">
                    <td className="py-3 pr-4 font-extrabold text-[#1A1D24] dark:text-white">
                      {pair.symbol}
                    </td>
                    <td className="py-3 pr-4 font-mono text-right">
                      ${pair.binanceUsd.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    </td>
                    <td className="py-3 pr-4 font-mono text-right">
                      ₩{pair.upbitKrw.toLocaleString()} (${pair.upbitUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })})
                    </td>
                    <td
                      className={`py-3 pr-4 font-mono font-bold text-right ${
                        pair.spreadPct >= 0 ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {pair.spreadPct >= 0 ? '+' : ''}
                      {pair.spreadPct}%
                    </td>
                    <td
                      className={`py-3 font-mono font-bold text-right ${
                        estProfitKrw >= 0 ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {estProfitKrw >= 0 ? '+' : ''}
                      {estProfitKrw.toLocaleString()} KRW ({pair.netPct}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{t.arbDisclaimer}</p>
      </div>
    </div>
  );
};
