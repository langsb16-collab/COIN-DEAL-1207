export type LangCode = 'ko' | 'en' | 'zh' | 'ja';
export type ThemeMode = 'day' | 'night';

export type NavSection =
  | 'dashboard'
  | 'markets'
  | 'spot'
  | 'ai-analysis'
  | 'ai-bots'
  | 'quant'
  | 'arbitrage'
  | 'wallet'
  | 'community'
  | 'admin';

export interface UserSession {
  id: string;
  username: string;
  email: string;
  displayName: string;
  provider: string;
  role: 'user' | 'superAdmin';
}

export interface MarketTicker {
  symbol: string;
  base: string;
  quote: string;
  price: number;
  change24hPct: number;
  high24h: number;
  low24h: number;
  volume24hUsdt: number;
  source: string;
}

export interface FxRates {
  KRW: number;
  JPY: number;
  CNY: number;
  source: string;
  fetchedAt: string;
}

export interface CandleBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi14: number;
  ema20: number;
  ema50: number;
  macd: number;
  signal: number;
  bbUpper: number;
  bbLower: number;
  atr14: number;
}

export interface OrderbookLevel {
  price: number;
  size: number;
}

export interface OrderbookData {
  symbol: string;
  bids: OrderbookLevel[];
  asks: OrderbookLevel[];
  imbalancePct: number;
  source: string;
  isLive: boolean;
  fetchedAt: string;
}

export interface PaperOrder {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT';
  price: number;
  amount: number;
  total: number;
  status: 'FILLED' | 'OPEN' | 'CANCELLED';
  createdAt: string;
}

export interface PaperTrade {
  id: string;
  orderId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  price: number;
  amount: number;
  fee: number;
  total: number;
  executedAt: string;
}

export interface LedgerEntry {
  id: string;
  txHash: string;
  asset: string;
  change: number;
  balanceAfter: number;
  reason: string;
  createdAt: string;
}

export interface TradingBot {
  id: string;
  name: string;
  symbol: string;
  strategyType: string;
  buyCondition: string;
  sellCondition: string;
  stopLossPct: number;
  takeProfitPct: number;
  allocationUsdt: number;
  status: 'RUNNING' | 'PAUSED' | 'STOPPED';
  pnlUsdt: number;
  pnlPct: number;
  tradesCount: number;
  createdAt: string;
}

export interface BacktestRecord {
  id: string;
  symbol: string;
  interval: string;
  strategyName: string;
  returnPct: number;
  maxDrawdownPct: number;
  winRatePct: number;
  sharpeRatio: number;
  tradesCount: number;
  createdAt: string;
}

export interface PaperWallet {
  balances: Record<string, number>;
  orders: PaperOrder[];
  trades: PaperTrade[];
  ledger: LedgerEntry[];
  bots: TradingBot[];
  backtests: BacktestRecord[];
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  category: 'strategy' | 'market' | 'qna' | 'arbitrage';
  title: Record<LangCode, string>;
  content: Record<LangCode, string>;
  likes: number;
  likedBy: string[];
  comments: Array<{
    id: string;
    authorName: string;
    text: string;
    createdAt: string;
  }>;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  threadUserId: string;
  threadUserName: string;
  sender: 'user' | 'admin' | 'system';
  senderName: string;
  text: string;
  sourceLang: LangCode;
  attachmentType?: 'image' | 'file' | 'audio';
  attachmentName?: string;
  attachmentDataUrl?: string;
  audioDurationSec?: number;
  createdAt: string;
}

export interface AdminConfig {
  killSwitchActive: boolean;
  maxOrderUsdt: number;
  maxDailyLossPct: number;
  paperTradingDefault: boolean;
  sanctionsScreeningEnabled: boolean;
  auditLogs: Array<{
    id: string;
    actor: string;
    action: string;
    detail: string;
    createdAt: string;
  }>;
}

export interface ArbitragePair {
  symbol: string;
  coin: string;
  binanceUsd: number;
  upbitKrw: number;
  upbitUsd: number;
  spreadPct: number;
  estFeePct: number;
  netPct: number;
  upbitLive: boolean;
}

export interface P2POffer {
  id: string;
  seller: string;
  pair: string;
  price: string;
  limit: string;
  escrow: string;
  status: 'OPEN' | 'ESCROW_REQUESTED';
  requestedBy?: string;
  updatedAt: string;
}

export interface ServiceReservation {
  id: string;
  userId?: string;
  cat: 'aiStrategy' | 'quantConsult' | 'arbNode' | 'vipDesk';
  subIdx: number;
  createdAt: string;
}

