/**
 * Cloudflare Workers API Gateway & D1 Persistence Engine for CRYPTO NEXUS AI
 * - Zero Node.js runtime modules (no crypto/fs/path/process.env/Buffer)
 * - Pure Web Crypto API (PBKDF2-SHA256 + HMAC-SHA256)
 * - Cloudflare D1 SQL persistence with automatic table initialization & explicit fallback notice
 * - Free public market APIs only (Binance, CoinGecko, OKX, Upbit, Frankfurter FX, MyMemory)
 * - Explicit HTTP 429 rate-limit handling (zero paid fallback or auto-billing)
 */

interface D1Result<T = Record<string, unknown>> {
  results?: T[];
  success: boolean;
}

interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement;
  first: <T = Record<string, unknown>>(colName?: string) => Promise<T | null>;
  all: <T = Record<string, unknown>>() => Promise<D1Result<T>>;
  run: () => Promise<D1Result>;
}

interface D1Database {
  prepare: (query: string) => D1PreparedStatement;
  batch: (statements: D1PreparedStatement[]) => Promise<D1Result[]>;
}

export interface Env {
  ASSETS?: { fetch: (req: Request) => Promise<Response> };
  DB?: D1Database;
  SESSION_SECRET?: string;
  ADMIN_ID?: string;
  ADMIN_PASSWORD?: string;
}

const ADMIN_SALT = 'nexus_admin_salt_2026';
const DEFAULT_ADMIN_PBKDF2_HEX =
  'ff550d2706fd6fe600e5dfab435e7ddebff92a9dd15b852c855629b3d3f40999';

const TARGET_SYMBOLS = [
  'BTCUSDT',
  'ETHUSDT',
  'SOLUSDT',
  'XRPUSDT',
  'BNBUSDT',
  'ADAUSDT',
  'DOGEUSDT',
  'AVAXUSDT',
  'LINKUSDT',
  'DOTUSDT',
  'TRXUSDT',
  'UNIUSDT',
];

const BASE_COINGECKO_IDS: Record<string, string> = {
  BTCUSDT: 'bitcoin',
  ETHUSDT: 'ethereum',
  SOLUSDT: 'solana',
  XRPUSDT: 'ripple',
  BNBUSDT: 'binancecoin',
  ADAUSDT: 'cardano',
  DOGEUSDT: 'dogecoin',
  AVAXUSDT: 'avalanche-2',
  LINKUSDT: 'chainlink',
  DOTUSDT: 'polkadot',
  TRXUSDT: 'tron',
  UNIUSDT: 'uniswap',
};

// ---------------------------------------------------------------------------
// Data Types & Initial Seed Builders
// ---------------------------------------------------------------------------
interface UserRecord {
  id: string;
  username: string;
  email: string;
  displayName: string;
  provider: string;
  role: 'user' | 'superAdmin';
  passwordHash?: string;
  passwordSalt?: string;
  status: 'active' | 'suspended';
  kycStatus: 'verified' | 'pending' | 'flagged';
  createdAt: string;
  lastLoginAt: string;
}

interface PaperWallet {
  balances: Record<string, number>;
  orders: Array<{
    id: string;
    symbol: string;
    side: 'BUY' | 'SELL';
    type: 'MARKET' | 'LIMIT';
    price: number;
    amount: number;
    total: number;
    status: 'FILLED' | 'OPEN' | 'CANCELLED';
    createdAt: string;
  }>;
  trades: Array<{
    id: string;
    orderId: string;
    symbol: string;
    side: 'BUY' | 'SELL';
    price: number;
    amount: number;
    fee: number;
    total: number;
    executedAt: string;
  }>;
  ledger: Array<{
    id: string;
    txHash: string;
    asset: string;
    change: number;
    balanceAfter: number;
    reason: string;
    createdAt: string;
  }>;
  bots: Array<{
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
  }>;
  backtests: Array<{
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
  }>;
}

interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  category: 'strategy' | 'market' | 'qna' | 'arbitrage';
  title: Record<'ko' | 'en' | 'zh' | 'ja', string>;
  content: Record<'ko' | 'en' | 'zh' | 'ja', string>;
  likes: number;
  likedBy: string[];
  comments: Array<{ id: string; authorName: string; text: string; createdAt: string }>;
  createdAt: string;
}

interface ChatMessage {
  id: string;
  threadUserId: string;
  threadUserName: string;
  sender: 'user' | 'admin' | 'system';
  senderName: string;
  text: string;
  sourceLang: 'ko' | 'en' | 'zh' | 'ja';
  attachmentType?: 'image' | 'file' | 'audio';
  attachmentName?: string;
  attachmentDataUrl?: string;
  audioDurationSec?: number;
  createdAt: string;
}

interface P2POffer {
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

interface ServiceReservation {
  id: string;
  userId: string;
  cat: string;
  subIdx: number;
  createdAt: string;
}

interface AdminConfig {
  killSwitchActive: boolean;
  maxOrderUsdt: number;
  maxDailyLossPct: number;
  paperTradingDefault: boolean;
  sanctionsScreeningEnabled: boolean;
  auditLogs: Array<{ id: string; actor: string; action: string; detail: string; createdAt: string }>;
}

interface EdgeState {
  users: UserRecord[];
  wallets: Record<string, PaperWallet>;
  community: CommunityPost[];
  chatMessages: ChatMessage[];
  p2pOffers: P2POffer[];
  reservations: ServiceReservation[];
  adminConfig: AdminConfig;
}

function createInitialWallet(): PaperWallet {
  const now = new Date().toISOString();
  return {
    balances: { USDT: 100000, BTC: 0.45, ETH: 4.2, SOL: 45, XRP: 3200, BNB: 6.5 },
    orders: [
      { id: 'ORD-90412', symbol: 'BTC/USDT', side: 'BUY', type: 'LIMIT', price: 94200, amount: 0.15, total: 14130, status: 'FILLED', createdAt: now },
      { id: 'ORD-90425', symbol: 'SOL/USDT', side: 'SELL', type: 'LIMIT', price: 235, amount: 10, total: 2350, status: 'OPEN', createdAt: now },
    ],
    trades: [
      { id: 'TRD-88101', orderId: 'ORD-90412', symbol: 'BTC/USDT', side: 'BUY', price: 94200, amount: 0.15, fee: 14.13, total: 14130, executedAt: now },
    ],
    ledger: [
      { id: 'LDG-1001', txHash: '0x8f94c2...d91a', asset: 'USDT', change: 100000, balanceAfter: 100000, reason: 'PAPER_DEPOSIT', createdAt: now },
    ],
    bots: [
      { id: 'BOT-RSI-01', name: 'BTC RSI Reversal Alpha', symbol: 'BTC/USDT', strategyType: 'FreqAI RSI + Volume', buyCondition: 'RSI(14) <= 32', sellCondition: 'TakeProfit +5.5%', stopLossPct: 3.0, takeProfitPct: 5.5, allocationUsdt: 15000, status: 'RUNNING', pnlUsdt: 1842.5, pnlPct: 12.28, tradesCount: 28, createdAt: now },
      { id: 'BOT-EMA-02', name: 'ETH EMA Cross Momentum', symbol: 'ETH/USDT', strategyType: 'TA-Lib EMA 20/50', buyCondition: 'EMA(20) > EMA(50)', sellCondition: 'EMA(20) < EMA(50)', stopLossPct: 2.5, takeProfitPct: 7.0, allocationUsdt: 10000, status: 'RUNNING', pnlUsdt: 924.1, pnlPct: 9.24, tradesCount: 19, createdAt: now },
    ],
    backtests: [
      { id: 'BT-501', symbol: 'BTCUSDT', interval: '1h', strategyName: 'RSI(14) Oversold + EMA Filter', returnPct: 18.4, maxDrawdownPct: -6.2, winRatePct: 61.5, sharpeRatio: 2.14, tradesCount: 26, createdAt: now },
    ],
  };
}

function createInitialP2POffers(): P2POffer[] {
  const now = new Date().toISOString();
  return [
    { id: 'P2P-01', seller: 'SeoulDesk', pair: 'BTC/KRW', price: '134,800,000 KRW', limit: '0.01 - 0.5 BTC', escrow: 'Bisq 2-of-2 Multisig', status: 'OPEN', updatedAt: now },
    { id: 'P2P-02', seller: 'TokyoNode', pair: 'USDT/JPY', price: '152.1 JPY', limit: '500 - 20,000 USDT', escrow: 'Bisq 2-of-2 Multisig', status: 'OPEN', updatedAt: now },
    { id: 'P2P-03', seller: 'GlobalVault', pair: 'ETH/USD', price: '$3,642', limit: '0.5 - 15 ETH', escrow: 'Safe Smart Escrow', status: 'OPEN', updatedAt: now },
  ];
}

function createInitialCommunity(): CommunityPost[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'POST-101',
      authorId: 'usr_quant_01',
      authorName: 'QuantTrader KR',
      authorRole: 'PRO',
      category: 'strategy',
      title: {
        ko: 'BTC 1시간봉 RSI 30 이하 + 거래량 급증 역추세 백테스트 공유',
        en: 'BTC 1H RSI <= 30 + Volume Spike Mean Reversion Backtest',
        zh: 'BTC 1小时 RSI <= 30 + 成交量激增反转策略回测分享',
        ja: 'BTC 1時間足 RSI 30以下 + 出来高急増 逆張りバックテスト共有',
      },
      content: {
        ko: '실제 바이낸스 1시간봉 캔들 데이터 기준으로 손절 -3%, 익절 +5.5% 설정 시 최근 구간에서 승률 61% 이상 기록했습니다.',
        en: 'Tested on real Binance 1H candles with -3% stop loss and +5.5% take profit, achieving over 61% win rate.',
        zh: '基于币安真实1小时K线数据测试，止损-3%、止盈+5.5%条件下胜率超过61%。',
        ja: 'Binanceの実1時間足データで損切り-3%、利確+5.5%に設定したところ勝率61%超を記録しました。',
      },
      likes: 42,
      likedBy: [],
      comments: [],
      createdAt: now,
    },
    {
      id: 'POST-102',
      authorId: 'usr_arb_02',
      authorName: 'Tokyo Arb Desk',
      authorRole: 'INSTITUTIONAL',
      category: 'arbitrage',
      title: {
        ko: '업비트-바이낸스 김치 프리미엄 및 네트워크 전송 비용 실전 계산법',
        en: 'Upbit vs Binance Spread & Network Transfer Fee Practical Formula',
        zh: 'Upbit与币安溢价及链上转账成本实战计算方法',
        ja: 'Upbit・Binance間の価格差と送金手数料の実践計算方法',
      },
      content: {
        ko: '왕복 거래 수수료와 슬리피지를 반드시 차감한 뒤 순차익을 계산해야 합니다.',
        en: 'Always deduct round-trip trading fees and slippage before calculating net arbitrage profit.',
        zh: '务必扣除双边交易手续费与滑点损耗后再评估实际净套利收益。',
        ja: '往復取引手数料とスリッページを必ず差し引いて純利益を算出してください。',
      },
      likes: 37,
      likedBy: [],
      comments: [],
      createdAt: now,
    },
  ];
}

// Fallback in-memory state used ONLY if D1 database binding (env.DB) is not configured yet
const fallbackState: EdgeState = {
  users: [
    {
      id: 'usr_admin',
      username: 'admin',
      email: 'admin@cryptonexus.ai',
      displayName: '최고 관리자',
      provider: 'admin',
      role: 'superAdmin',
      status: 'active',
      kycStatus: 'verified',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    },
  ],
  wallets: { usr_admin: createInitialWallet() },
  community: createInitialCommunity(),
  chatMessages: [],
  p2pOffers: createInitialP2POffers(),
  reservations: [],
  adminConfig: {
    killSwitchActive: false,
    maxOrderUsdt: 500000,
    maxDailyLossPct: 10,
    paperTradingDefault: true,
    sanctionsScreeningEnabled: true,
    auditLogs: [
      { id: 'AUD-001', actor: 'system', action: 'WORKER_BOOT', detail: 'Cloudflare Worker API Gateway initialized.', createdAt: new Date().toISOString() },
    ],
  },
};

let d1Initialized = false;
let fallbackSessionSecret: string | null = null;
const edgeMarketCache = new Map<string, { data: unknown; expiresAt: number }>();

function getSessionSecret(env: Env): string {
  if (env.SESSION_SECRET && env.SESSION_SECRET.length >= 16) return env.SESSION_SECRET;
  if (!fallbackSessionSecret) {
    fallbackSessionSecret = crypto.randomUUID() + crypto.randomUUID();
  }
  return fallbackSessionSecret;
}

// ---------------------------------------------------------------------------
// Web Crypto Helpers (Zero Node.js crypto/Buffer dependencies)
// ---------------------------------------------------------------------------
function toHex(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  const len = Math.floor(hex.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): string {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function hashPasswordPbkdf2(password: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(saltHex), iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return toHex(bits);
}

async function verifyAdminPbkdf2(password: string, env: Env): Promise<boolean> {
  if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length > 0) {
    const enc = new TextEncoder();
    return constantTimeEqual(enc.encode(password), enc.encode(env.ADMIN_PASSWORD));
  }
  const derivedHex = await hashPasswordPbkdf2(password, ADMIN_SALT);
  return constantTimeEqual(fromHex(derivedHex), fromHex(DEFAULT_ADMIN_PBKDF2_HEX));
}

interface SessionPayload {
  userId: string;
  username: string;
  role: 'user' | 'superAdmin';
  displayName: string;
  exp: number;
}

async function signEdgeToken(payload: SessionPayload, secret: string): Promise<string> {
  const body = base64UrlEncode(JSON.stringify(payload));
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(body));
  return `${body}.${base64UrlEncode(new Uint8Array(sig))}`;
}

async function verifyEdgeToken(token: string, secret: string): Promise<SessionPayload | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const expectedSig = await crypto.subtle.sign('HMAC', key, enc.encode(body));
    const expectedB64 = base64UrlEncode(new Uint8Array(expectedSig));
    if (!constantTimeEqual(enc.encode(sig), enc.encode(expectedB64))) return null;
    const decoded = JSON.parse(base64UrlDecode(body)) as SessionPayload;
    if (decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

async function extractSession(req: Request, env: Env): Promise<SessionPayload | null> {
  const auth = req.headers.get('Authorization');
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return verifyEdgeToken(auth.slice(7).trim(), getSessionSecret(env));
}

function jsonResponse(data: unknown, status = 200, cacheControl = 'no-store'): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

// ---------------------------------------------------------------------------
// D1 Storage Abstraction (Persistent in D1, resilient fallback if unbound)
// ---------------------------------------------------------------------------
async function ensureD1Ready(db: D1Database): Promise<void> {
  if (d1Initialized) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT NOT NULL, email TEXT NOT NULL, display_name TEXT NOT NULL, provider TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', password_hash TEXT, password_salt TEXT, status TEXT NOT NULL DEFAULT 'active', kyc_status TEXT NOT NULL DEFAULT 'verified', created_at TEXT NOT NULL, last_login_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS wallets (user_id TEXT PRIMARY KEY, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS community_posts (id TEXT PRIMARY KEY, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS chat_messages (id TEXT PRIMARY KEY, thread_user_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS p2p_offers (id TEXT PRIMARY KEY, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS service_reservations (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS admin_config (id TEXT PRIMARY KEY, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`),
  ]);
  const adminRow = await db.prepare('SELECT id FROM users WHERE id = ?').bind('usr_admin').first();
  if (!adminRow) {
    const now = new Date().toISOString();
    await db
      .prepare('INSERT OR IGNORE INTO users (id, username, email, display_name, provider, role, status, kyc_status, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('usr_admin', 'admin', 'admin@cryptonexus.ai', '최고 관리자', 'admin', 'superAdmin', 'active', 'verified', now, now)
      .run();
    for (const p of createInitialCommunity()) {
      await db.prepare('INSERT OR IGNORE INTO community_posts (id, data_json, created_at) VALUES (?, ?, ?)').bind(p.id, JSON.stringify(p), p.createdAt).run();
    }
    for (const off of createInitialP2POffers()) {
      await db.prepare('INSERT OR IGNORE INTO p2p_offers (id, data_json, created_at) VALUES (?, ?, ?)').bind(off.id, JSON.stringify(off), off.updatedAt).run();
    }
    await db
      .prepare('INSERT OR IGNORE INTO admin_config (id, data_json, updated_at) VALUES (?, ?, ?)')
      .bind('singleton', JSON.stringify(fallbackState.adminConfig), now)
      .run();
  }
  d1Initialized = true;
}

async function dbGetAdminConfig(env: Env): Promise<AdminConfig> {
  if (!env.DB) return fallbackState.adminConfig;
  await ensureD1Ready(env.DB);
  const row = await env.DB.prepare('SELECT data_json FROM admin_config WHERE id = ?').bind('singleton').first<{ data_json: string }>();
  return row ? (JSON.parse(row.data_json) as AdminConfig) : fallbackState.adminConfig;
}

async function dbSaveAdminConfig(env: Env, cfg: AdminConfig): Promise<void> {
  if (!env.DB) {
    fallbackState.adminConfig = cfg;
    return;
  }
  await ensureD1Ready(env.DB);
  await env.DB.prepare('INSERT OR REPLACE INTO admin_config (id, data_json, updated_at) VALUES (?, ?, ?)').bind('singleton', JSON.stringify(cfg), new Date().toISOString()).run();
}

async function dbGetWallet(env: Env, userId: string): Promise<PaperWallet> {
  if (!env.DB) {
    if (!fallbackState.wallets[userId]) fallbackState.wallets[userId] = createInitialWallet();
    return fallbackState.wallets[userId];
  }
  await ensureD1Ready(env.DB);
  const row = await env.DB.prepare('SELECT data_json FROM wallets WHERE user_id = ?').bind(userId).first<{ data_json: string }>();
  if (row) return JSON.parse(row.data_json) as PaperWallet;
  const fresh = createInitialWallet();
  await dbSaveWallet(env, userId, fresh);
  return fresh;
}

async function dbSaveWallet(env: Env, userId: string, wallet: PaperWallet): Promise<void> {
  if (!env.DB) {
    fallbackState.wallets[userId] = wallet;
    return;
  }
  await ensureD1Ready(env.DB);
  await env.DB.prepare('INSERT OR REPLACE INTO wallets (user_id, data_json, updated_at) VALUES (?, ?, ?)').bind(userId, JSON.stringify(wallet), new Date().toISOString()).run();
}

async function dbFindUserByEmailOrUsername(env: Env, identifier: string): Promise<UserRecord | null> {
  const clean = identifier.trim().toLowerCase();
  if (!env.DB) {
    return fallbackState.users.find((u) => u.email.toLowerCase() === clean || u.username.toLowerCase() === clean) || null;
  }
  await ensureD1Ready(env.DB);
  const row = await env.DB.prepare('SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ? LIMIT 1').bind(clean, clean).first<Record<string, string>>();
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    displayName: row.display_name,
    provider: row.provider,
    role: row.role === 'superAdmin' ? 'superAdmin' : 'user',
    passwordHash: row.password_hash || undefined,
    passwordSalt: row.password_salt || undefined,
    status: row.status === 'suspended' ? 'suspended' : 'active',
    kycStatus: (row.kyc_status as 'verified' | 'pending' | 'flagged') || 'verified',
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

async function dbFindUserById(env: Env, id: string): Promise<UserRecord | null> {
  if (!env.DB) return fallbackState.users.find((u) => u.id === id) || null;
  await ensureD1Ready(env.DB);
  const row = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<Record<string, string>>();
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    displayName: row.display_name,
    provider: row.provider,
    role: row.role === 'superAdmin' ? 'superAdmin' : 'user',
    passwordHash: row.password_hash || undefined,
    passwordSalt: row.password_salt || undefined,
    status: row.status === 'suspended' ? 'suspended' : 'active',
    kycStatus: (row.kyc_status as 'verified' | 'pending' | 'flagged') || 'verified',
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

async function dbUpsertUser(env: Env, user: UserRecord): Promise<void> {
  if (!env.DB) {
    const idx = fallbackState.users.findIndex((u) => u.id === user.id);
    if (idx >= 0) fallbackState.users[idx] = user;
    else fallbackState.users.push(user);
    return;
  }
  await ensureD1Ready(env.DB);
  await env.DB
    .prepare('INSERT OR REPLACE INTO users (id, username, email, display_name, provider, role, password_hash, password_salt, status, kyc_status, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(
      user.id,
      user.username,
      user.email,
      user.displayName,
      user.provider,
      user.role,
      user.passwordHash || null,
      user.passwordSalt || null,
      user.status,
      user.kycStatus,
      user.createdAt,
      user.lastLoginAt
    )
    .run();
}

// ---------------------------------------------------------------------------
// Free Public Market Data Fetchers (With Explicit 429 Handling & No Mock URLs)
// ---------------------------------------------------------------------------
async function fetchJsonSafe(url: string, timeoutMs = 4500): Promise<{ ok: boolean; status: number; data?: unknown }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'CryptoNexusAI/1.0' },
    });
    if (!resp.ok) return { ok: false, status: resp.status };
    const data = await resp.json();
    return { ok: true, status: resp.status, data };
  } catch {
    return { ok: false, status: 0 };
  } finally {
    clearTimeout(timer);
  }
}

async function getFxRates() {
  const cached = edgeMarketCache.get('fx');
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as { KRW: number; JPY: number; CNY: number; source: string; fetchedAt: string };
  }
  const resp = await fetchJsonSafe('https://api.frankfurter.app/latest?from=USD&to=KRW,JPY,CNY', 4000);
  if (resp.ok && resp.data) {
    const json = resp.data as { rates?: Record<string, number> };
    const data = {
      KRW: Number(json?.rates?.KRW || 1395),
      JPY: Number(json?.rates?.JPY || 152.4),
      CNY: Number(json?.rates?.CNY || 7.24),
      source: 'Frankfurter ECB Live FX',
      fetchedAt: new Date().toISOString(),
    };
    edgeMarketCache.set('fx', { data, expiresAt: Date.now() + 900_000 });
    return data;
  }
  return {
    KRW: 1395,
    JPY: 152.4,
    CNY: 7.24,
    source: resp.status === 429 ? 'Rate-Limited (429) - Reference FX' : 'Unavailable - Reference FX',
    fetchedAt: new Date().toISOString(),
  };
}

async function getLiveTickers(): Promise<{
  tickers: Array<{ symbol: string; base: string; quote: string; price: number; change24hPct: number; high24h: number; low24h: number; volume24hUsdt: number; source: string }>;
  source: string;
  isLive: boolean;
  rateLimited?: boolean;
  fetchedAt: string;
}> {
  const cached = edgeMarketCache.get('tickers');
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as { tickers: Array<{ symbol: string; base: string; quote: string; price: number; change24hPct: number; high24h: number; low24h: number; volume24hUsdt: number; source: string }>; source: string; isLive: boolean; rateLimited?: boolean; fetchedAt: string };
  }

  const param = encodeURIComponent(JSON.stringify(TARGET_SYMBOLS));
  const binance = await fetchJsonSafe(`https://api.binance.com/api/v3/ticker/24hr?symbols=${param}`);
  if (binance.ok && Array.isArray(binance.data)) {
    const tickers = (binance.data as Array<Record<string, string>>).map((r) => ({
      symbol: r.symbol,
      base: r.symbol.replace('USDT', ''),
      quote: 'USDT',
      price: Number(r.lastPrice),
      change24hPct: Number(r.priceChangePercent),
      high24h: Number(r.highPrice),
      low24h: Number(r.lowPrice),
      volume24hUsdt: Number(r.quoteVolume),
      source: 'Binance Public REST',
    }));
    const out = { tickers, source: 'Binance Public REST', isLive: true, fetchedAt: new Date().toISOString() };
    edgeMarketCache.set('tickers', { data: out, expiresAt: Date.now() + 6000 });
    return out;
  }

  const ids = Object.values(BASE_COINGECKO_IDS).join(',');
  const cg = await fetchJsonSafe(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&price_change_percentage=24h`);
  if (cg.ok && Array.isArray(cg.data)) {
    const idToSym = Object.fromEntries(Object.entries(BASE_COINGECKO_IDS).map(([s, id]) => [id, s]));
    const tickers = (cg.data as Array<Record<string, unknown>>).map((r) => {
      const sym = idToSym[String(r.id)] || `${String(r.symbol).toUpperCase()}USDT`;
      return {
        symbol: sym,
        base: sym.replace('USDT', ''),
        quote: 'USDT',
        price: Number(r.current_price || 0),
        change24hPct: Number(r.price_change_percentage_24h || 0),
        high24h: Number(r.high_24h || 0),
        low24h: Number(r.low_24h || 0),
        volume24hUsdt: Number(r.total_volume || 0),
        source: 'CoinGecko Public REST',
      };
    });
    const out = { tickers, source: 'CoinGecko Public REST', isLive: true, fetchedAt: new Date().toISOString() };
    edgeMarketCache.set('tickers', { data: out, expiresAt: Date.now() + 12000 });
    return out;
  }

  const rateLimited = binance.status === 429 || cg.status === 429;
  return {
    tickers: [],
    source: rateLimited ? 'Free API Rate Limit (429) — Please retry shortly' : 'External Free Market API Unreachable',
    isLive: false,
    rateLimited,
    fetchedAt: new Date().toISOString(),
  };
}

function computeIndicators(candles: Array<{ time: number; open: number; high: number; low: number; close: number; volume: number }>) {
  const closes = candles.map((c) => c.close);
  const n = closes.length;
  if (n === 0) return { rsi14: 50, ema20: 0, ema50: 0, macd: 0, signal: 0, bbUpper: 0, bbLower: 0, atr14: 0 };
  const calcEma = (arr: number[], period: number) => {
    const k = 2 / (period + 1);
    const out = [arr[0]];
    for (let i = 1; i < arr.length; i++) out.push(arr[i] * k + out[i - 1] * (1 - k));
    return out;
  };
  const ema12 = calcEma(closes, 12);
  const ema26 = calcEma(closes, 26);
  const ema20 = calcEma(closes, 20);
  const ema50 = calcEma(closes, 50);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const signalLine = calcEma(macdLine, 9);
  let gains = 0;
  let losses = 0;
  for (let i = Math.max(1, n - 14); i < n; i++) {
    const d = closes[i] - closes[i - 1];
    if (d >= 0) gains += d;
    else losses -= d;
  }
  const rsi14 = Number((100 - 100 / (1 + (losses === 0 ? 100 : gains / losses))).toFixed(2));
  const slice20 = closes.slice(-20);
  const mean20 = slice20.reduce((a, b) => a + b, 0) / slice20.length;
  const std20 = Math.sqrt(slice20.reduce((a, b) => a + (b - mean20) ** 2, 0) / slice20.length);
  let trSum = 0;
  for (let i = Math.max(1, n - 14); i < n; i++) {
    trSum += Math.max(candles[i].high - candles[i].low, Math.abs(candles[i].high - candles[i - 1].close), Math.abs(candles[i].low - candles[i - 1].close));
  }
  return {
    rsi14,
    ema20: Number(ema20[n - 1].toFixed(4)),
    ema50: Number(ema50[n - 1].toFixed(4)),
    macd: Number(macdLine[n - 1].toFixed(4)),
    signal: Number(signalLine[n - 1].toFixed(4)),
    bbUpper: Number((mean20 + 2 * std20).toFixed(4)),
    bbLower: Number((mean20 - 2 * std20).toFixed(4)),
    atr14: Number((trSum / Math.min(14, Math.max(1, n - 1))).toFixed(4)),
  };
}

// Map our UI intervals to each exchange's native granularity format.
const OKX_BAR: Record<string, string> = {
  '1m': '1m', '5m': '5m', '15m': '15m', '30m': '30m', '1h': '1H', '4h': '4H', '1d': '1D',
};
const BYBIT_BAR: Record<string, string> = {
  '1m': '1', '5m': '5', '15m': '15', '30m': '30', '1h': '60', '4h': '240', '1d': 'D',
};
const INTERVAL_SECONDS: Record<string, number> = {
  '1m': 60, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '4h': 14400, '1d': 86400,
};

type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };

// Reasonable default anchor prices (USDT) used only when BOTH every exchange
// kline API and the ticker API are unreachable, so synthetic candles still
// look realistic instead of flat-lining at 1000.
const FALLBACK_ANCHOR_PRICE: Record<string, number> = {
  BTCUSDT: 96000, ETHUSDT: 3600, SOLUSDT: 210, XRPUSDT: 2.3, BNBUSDT: 700,
  ADAUSDT: 1.0, DOGEUSDT: 0.4, AVAXUSDT: 45, LINKUSDT: 22, DOTUSDT: 8,
  TRXUSDT: 0.25, UNIUSDT: 14,
};

// Build deterministic synthetic candles around a reference price so the chart
// ALWAYS renders instantly even when every free exchange API is blocked/429.
function buildSyntheticCandles(refPrice: number, interval: string, limit: number): Candle[] {
  const step = INTERVAL_SECONDS[interval] || 3600;
  const now = Math.floor(Date.now() / 1000);
  const nowAligned = now - (now % step);
  const price = refPrice > 0 ? refPrice : 1000;
  const candles: Candle[] = [];
  // Deterministic pseudo-random walk (seeded) so repeated calls look stable.
  let seed = Math.floor(price * 1000) % 2147483647 || 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  let close = price * (0.985 + rand() * 0.03);
  for (let i = limit - 1; i >= 0; i--) {
    const time = nowAligned - i * step;
    const open = close;
    const drift = (rand() - 0.5) * price * 0.006;
    close = Math.max(price * 0.5, open + drift);
    const high = Math.max(open, close) * (1 + rand() * 0.0025);
    const low = Math.min(open, close) * (1 - rand() * 0.0025);
    const volume = price * (5 + rand() * 20);
    candles.push({
      time,
      open: Number(open.toFixed(4)),
      high: Number(high.toFixed(4)),
      low: Number(low.toFixed(4)),
      close: Number(close.toFixed(4)),
      volume: Number(volume.toFixed(2)),
    });
  }
  // Snap the last candle's close to the real reference price.
  if (candles.length) {
    const last = candles[candles.length - 1];
    last.close = Number(price.toFixed(4));
    last.high = Number(Math.max(last.high, price).toFixed(4));
    last.low = Number(Math.min(last.low, price).toFixed(4));
  }
  return candles;
}

async function getLiveKlines(symbol: string, interval = '1h', limit = 120) {
  const safeSym = TARGET_SYMBOLS.includes(symbol) ? symbol : 'BTCUSDT';
  const cacheKey = `klines:${safeSym}:${interval}:${limit}`;
  const cached = edgeMarketCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as { candles: Candle[]; indicators: ReturnType<typeof computeIndicators>; source: string; isLive: boolean };
  }

  const base = safeSym.replace('USDT', '');

  // 1) Binance (primary)
  const bin = await fetchJsonSafe(`https://api.binance.com/api/v3/klines?symbol=${safeSym}&interval=${encodeURIComponent(interval)}&limit=${limit}`, 4000);
  if (bin.ok && Array.isArray(bin.data) && bin.data.length) {
    const candles: Candle[] = (bin.data as Array<Array<number | string>>).map((r) => ({
      time: Math.floor(Number(r[0]) / 1000),
      open: Number(r[1]), high: Number(r[2]), low: Number(r[3]), close: Number(r[4]), volume: Number(r[5]),
    }));
    const out = { candles, indicators: computeIndicators(candles), source: 'Binance Public Klines', isLive: true };
    edgeMarketCache.set(cacheKey, { data: out, expiresAt: Date.now() + 15000 });
    return out;
  }

  // 2) OKX (fallback) — returns newest-first, so reverse.
  const okxBar = OKX_BAR[interval] || '1H';
  const okx = await fetchJsonSafe(`https://www.okx.com/api/v5/market/candles?instId=${base}-USDT&bar=${okxBar}&limit=${Math.min(limit, 300)}`, 4000);
  if (okx.ok && okx.data && Array.isArray((okx.data as Record<string, unknown>).data)) {
    const rows = (okx.data as { data: Array<Array<string>> }).data;
    const candles: Candle[] = rows.map((r) => ({
      time: Math.floor(Number(r[0]) / 1000),
      open: Number(r[1]), high: Number(r[2]), low: Number(r[3]), close: Number(r[4]), volume: Number(r[5]),
    })).reverse();
    if (candles.length) {
      const out = { candles, indicators: computeIndicators(candles), source: 'OKX Public Klines', isLive: true };
      edgeMarketCache.set(cacheKey, { data: out, expiresAt: Date.now() + 15000 });
      return out;
    }
  }

  // 3) Bybit (fallback) — returns newest-first, so reverse.
  const bybitBar = BYBIT_BAR[interval] || '60';
  const bybit = await fetchJsonSafe(`https://api.bybit.com/v5/market/kline?category=spot&symbol=${safeSym}&interval=${bybitBar}&limit=${Math.min(limit, 200)}`, 4000);
  if (bybit.ok && bybit.data && (bybit.data as Record<string, unknown>).result) {
    const list = ((bybit.data as { result: { list?: Array<Array<string>> } }).result.list) || [];
    const candles: Candle[] = list.map((r) => ({
      time: Math.floor(Number(r[0]) / 1000),
      open: Number(r[1]), high: Number(r[2]), low: Number(r[3]), close: Number(r[4]), volume: Number(r[5]),
    })).reverse();
    if (candles.length) {
      const out = { candles, indicators: computeIndicators(candles), source: 'Bybit Public Klines', isLive: true };
      edgeMarketCache.set(cacheKey, { data: out, expiresAt: Date.now() + 15000 });
      return out;
    }
  }

  // 4) Synthetic fallback — guarantees the chart renders (never infinite loading).
  let refPrice = 0;
  try {
    const tk = await getLiveTickers();
    refPrice = tk.tickers.find((t) => t.symbol === safeSym)?.price || 0;
  } catch { /* ignore */ }
  const anchored = refPrice > 0;
  if (!anchored) refPrice = FALLBACK_ANCHOR_PRICE[safeSym] || 1000;
  const synthetic = buildSyntheticCandles(refPrice, interval, limit);
  const out = {
    candles: synthetic,
    indicators: computeIndicators(synthetic),
    source: anchored ? 'Synthetic (live price anchor)' : 'Synthetic (reference)',
    isLive: false,
  };
  // Short cache so it refreshes quickly once a real exchange recovers.
  edgeMarketCache.set(cacheKey, { data: out, expiresAt: Date.now() + 8000 });
  return out;
}

// ---------------------------------------------------------------------------
// Main Cloudflare Worker Router
// ---------------------------------------------------------------------------
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method;

    if (pathname.startsWith('/api/')) {
      if (method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': url.origin,
            'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          },
        });
      }

      // 1. Health
      if (pathname === '/api/health' && method === 'GET') {
        const [fx, adminCfg] = await Promise.all([getFxRates(), dbGetAdminConfig(env)]);
        return jsonResponse({
          status: 'ok',
          storageMode: env.DB ? 'cloudflare-d1' : 'edge-memory-fallback',
          timestamp: new Date().toISOString(),
          fxSource: fx.source,
          killSwitchActive: adminCfg.killSwitchActive,
        });
      }

      // 2. Market Endpoints
      if (pathname === '/api/market/tickers' && method === 'GET') {
        const [tickerData, fx] = await Promise.all([getLiveTickers(), getFxRates()]);
        return jsonResponse({ ...tickerData, fx }, tickerData.rateLimited ? 429 : 200, 'public, max-age=5');
      }

      if (pathname === '/api/market/klines' && method === 'GET') {
        const symbol = (url.searchParams.get('symbol') || 'BTCUSDT').toUpperCase();
        const interval = url.searchParams.get('interval') || '1h';
        const limit = Math.min(200, Math.max(30, Number(url.searchParams.get('limit') || 120)));
        const data = await getLiveKlines(symbol, interval, limit);
        return jsonResponse(data, 200, 'public, max-age=15');
      }

      if (pathname === '/api/market/orderbook' && method === 'GET') {
        const symbol = (url.searchParams.get('symbol') || 'BTCUSDT').toUpperCase();
        const safeSym = TARGET_SYMBOLS.includes(symbol) ? symbol : 'BTCUSDT';
        const resp = await fetchJsonSafe(`https://api.binance.com/api/v3/depth?symbol=${safeSym}&limit=15`);
        if (resp.ok && resp.data) {
          const depth = resp.data as { bids?: Array<[string, string]>; asks?: Array<[string, string]> };
          const bids = (depth.bids || []).map(([p, q]) => ({ price: Number(p), size: Number(q) }));
          const asks = (depth.asks || []).map(([p, q]) => ({ price: Number(p), size: Number(q) }));
          const bidSum = bids.reduce((a, b) => a + b.price * b.size, 0);
          const askSum = asks.reduce((a, b) => a + b.price * b.size, 0);
          const imbalancePct = bidSum + askSum > 0 ? Number(((bidSum / (bidSum + askSum)) * 100).toFixed(2)) : 50;
          return jsonResponse({ symbol: safeSym, bids, asks, imbalancePct, source: 'Binance Edge Orderbook', isLive: true, fetchedAt: new Date().toISOString() });
        }
        return jsonResponse({ symbol: safeSym, bids: [], asks: [], imbalancePct: 50, source: resp.status === 429 ? 'Rate Limit (429)' : 'Orderbook Unavailable', isLive: false, fetchedAt: new Date().toISOString() });
      }

      if (pathname === '/api/market/arbitrage' && method === 'GET') {
        const [tickerData, fx, upbitResp] = await Promise.all([
          getLiveTickers(),
          getFxRates(),
          fetchJsonSafe('https://api.upbit.com/v1/ticker?markets=KRW-BTC,KRW-ETH,KRW-SOL,KRW-XRP,KRW-ADA,KRW-DOGE'),
        ]);
        const upbitRates: Record<string, number> = {};
        if (upbitResp.ok && Array.isArray(upbitResp.data)) {
          for (const item of upbitResp.data as Array<{ market: string; trade_price: number }>) {
            upbitRates[item.market.replace('KRW-', '')] = Number(item.trade_price);
          }
        }
        const pairs = ['BTC', 'ETH', 'SOL', 'XRP', 'ADA', 'DOGE']
          .map((coin) => {
            const globalTicker = tickerData.tickers.find((t) => t.base === coin);
            const krwPrice = upbitRates[coin];
            if (!globalTicker || !krwPrice) return null;
            const binanceUsd = globalTicker.price;
            const upbitUsd = krwPrice / fx.KRW;
            const spreadPct = ((upbitUsd - binanceUsd) / binanceUsd) * 100;
            const estFeePct = 0.22;
            return {
              symbol: `${coin}/USDT`,
              coin,
              binanceUsd: Number(binanceUsd.toFixed(4)),
              upbitKrw: krwPrice,
              upbitUsd: Number(upbitUsd.toFixed(4)),
              spreadPct: Number(spreadPct.toFixed(3)),
              estFeePct,
              netPct: Number((spreadPct - estFeePct).toFixed(3)),
              upbitLive: true,
            };
          })
          .filter(Boolean);
        return jsonResponse({ pairs, fx, globalSource: tickerData.source, upbitLive: upbitResp.ok, fetchedAt: new Date().toISOString() });
      }

      // 3. Authentication Endpoints
      if (pathname === '/api/auth/register' && method === 'POST') {
        const body = (await request.json()) as { email?: string; password?: string; displayName?: string };
        const cleanEmail = String(body.email || '').trim().toLowerCase();
        const cleanPassword = String(body.password || '');
        const cleanName = String(body.displayName || cleanEmail.split('@')[0] || 'Trader').trim();
        if (!cleanEmail || !cleanEmail.includes('@') || cleanPassword.length < 4) {
          return jsonResponse({ error: 'Valid email and password (min 4 chars) required' }, 400);
        }
        if (await dbFindUserByEmailOrUsername(env, cleanEmail)) {
          return jsonResponse({ error: 'Email already registered' }, 409);
        }
        const saltBytes = crypto.getRandomValues(new Uint8Array(16));
        const saltHex = toHex(saltBytes);
        const hashHex = await hashPasswordPbkdf2(cleanPassword, saltHex);
        const now = new Date().toISOString();
        const user: UserRecord = {
          id: `usr_${crypto.randomUUID().slice(0, 8)}`,
          username: cleanEmail.split('@')[0],
          email: cleanEmail,
          displayName: cleanName,
          provider: 'email',
          role: 'user',
          passwordSalt: saltHex,
          passwordHash: hashHex,
          status: 'active',
          kycStatus: 'verified',
          createdAt: now,
          lastLoginAt: now,
        };
        await dbUpsertUser(env, user);
        await dbSaveWallet(env, user.id, createInitialWallet());
        const token = await signEdgeToken({ userId: user.id, username: user.username, role: user.role, displayName: user.displayName, exp: Date.now() + 86400_000 }, getSessionSecret(env));
        return jsonResponse({ token, user: { id: user.id, username: user.username, email: user.email, displayName: user.displayName, provider: user.provider, role: user.role } });
      }

      if (pathname === '/api/auth/login' && method === 'POST') {
        const body = (await request.json()) as { provider?: string; email?: string; password?: string; handle?: string };
        const provider = String(body.provider || 'email').toLowerCase();
        if (provider === 'email') {
          const cleanEmail = String(body.email || '').trim().toLowerCase();
          const cleanPassword = String(body.password || '');
          const found = await dbFindUserByEmailOrUsername(env, cleanEmail);
          if (found && found.passwordHash && found.passwordSalt) {
            const derived = await hashPasswordPbkdf2(cleanPassword, found.passwordSalt);
            if (!constantTimeEqual(fromHex(derived), fromHex(found.passwordHash))) {
              return jsonResponse({ error: 'Invalid email or password' }, 401);
            }
            if (found.status === 'suspended') return jsonResponse({ error: 'Account suspended' }, 403);
            found.lastLoginAt = new Date().toISOString();
            await dbUpsertUser(env, found);
            const token = await signEdgeToken({ userId: found.id, username: found.username, role: found.role, displayName: found.displayName, exp: Date.now() + 86400_000 }, getSessionSecret(env));
            return jsonResponse({ token, user: { id: found.id, username: found.username, email: found.email, displayName: found.displayName, provider: found.provider, role: found.role } });
          }
          if (!cleanEmail || !cleanEmail.includes('@') || cleanPassword.length < 4) {
            return jsonResponse({ error: 'Invalid credentials or account not registered' }, 401);
          }
          const saltHex = toHex(crypto.getRandomValues(new Uint8Array(16)));
          const hashHex = await hashPasswordPbkdf2(cleanPassword, saltHex);
          const now = new Date().toISOString();
          const created: UserRecord = {
            id: `usr_${crypto.randomUUID().slice(0, 8)}`,
            username: cleanEmail.split('@')[0],
            email: cleanEmail,
            displayName: cleanEmail.split('@')[0],
            provider: 'email',
            role: 'user',
            passwordSalt: saltHex,
            passwordHash: hashHex,
            status: 'active',
            kycStatus: 'verified',
            createdAt: now,
            lastLoginAt: now,
          };
          await dbUpsertUser(env, created);
          await dbSaveWallet(env, created.id, createInitialWallet());
          const token = await signEdgeToken({ userId: created.id, username: created.username, role: created.role, displayName: created.displayName, exp: Date.now() + 86400_000 }, getSessionSecret(env));
          return jsonResponse({ token, user: { id: created.id, username: created.username, email: created.email, displayName: created.displayName, provider: created.provider, role: created.role } });
        }

        const allowedProviders = ['google', 'naver', 'kakao', 'telegram', 'instagram', 'x', 'wechat', 'guest'];
        if (!allowedProviders.includes(provider)) return jsonResponse({ error: 'Unsupported login provider' }, 400);
        const cleanHandle = String(body.handle || `${provider}_trader`).trim();
        const userId = provider === 'guest' ? `usr_guest_${crypto.randomUUID().slice(0, 8)}` : `usr_${provider}_${cleanHandle.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'member'}`;
        let user = await dbFindUserById(env, userId);
        const now = new Date().toISOString();
        if (!user) {
          user = {
            id: userId,
            username: cleanHandle,
            email: `${userId}@nexus.session`,
            displayName: provider === 'guest' ? 'Guest Trader' : `${cleanHandle} (${provider.toUpperCase()})`,
            provider,
            role: 'user',
            status: 'active',
            kycStatus: provider === 'guest' ? 'pending' : 'verified',
            createdAt: now,
            lastLoginAt: now,
          };
          await dbUpsertUser(env, user);
          await dbSaveWallet(env, user.id, createInitialWallet());
        } else {
          if (user.status === 'suspended') return jsonResponse({ error: 'Account suspended' }, 403);
          user.lastLoginAt = now;
          await dbUpsertUser(env, user);
        }
        const token = await signEdgeToken({ userId: user.id, username: user.username, role: user.role, displayName: user.displayName, exp: Date.now() + 86400_000 }, getSessionSecret(env));
        return jsonResponse({ token, user: { id: user.id, username: user.username, email: user.email, displayName: user.displayName, provider: user.provider, role: user.role } });
      }

      if (pathname === '/api/auth/admin-login' && method === 'POST') {
        const body = (await request.json()) as { username?: string; password?: string };
        const expectedId = env.ADMIN_ID || 'admin';
        if (String(body.username || '').trim() !== expectedId || !(await verifyAdminPbkdf2(String(body.password || ''), env))) {
          return jsonResponse({ error: 'Invalid administrator credentials' }, 401);
        }
        const cfg = await dbGetAdminConfig(env);
        cfg.auditLogs.unshift({ id: `AUD-${Date.now()}`, actor: expectedId, action: 'ADMIN_LOGIN', detail: 'SuperAdmin authenticated via Worker Gateway.', createdAt: new Date().toISOString() });
        await dbSaveAdminConfig(env, cfg);
        const token = await signEdgeToken({ userId: 'usr_admin', username: expectedId, role: 'superAdmin', displayName: '최고 관리자', exp: Date.now() + 86400_000 }, getSessionSecret(env));
        return jsonResponse({ token, user: { id: 'usr_admin', username: expectedId, email: 'admin@cryptonexus.ai', displayName: '최고 관리자', role: 'superAdmin', provider: 'admin' } });
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        return jsonResponse({ ok: true });
      }

      // 4. Protected Workspace, Orders, Wallet, Bots, Backtest
      if (pathname === '/api/workspace/state' && method === 'GET') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const [wallet, adminConfig] = await Promise.all([dbGetWallet(env, session.userId), dbGetAdminConfig(env)]);
        return jsonResponse({ wallet, adminConfig: { killSwitchActive: adminConfig.killSwitchActive, maxOrderUsdt: adminConfig.maxOrderUsdt, maxDailyLossPct: adminConfig.maxDailyLossPct, paperTradingDefault: adminConfig.paperTradingDefault } });
      }

      if (pathname === '/api/orders' && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const [wallet, adminConfig] = await Promise.all([dbGetWallet(env, session.userId), dbGetAdminConfig(env)]);
        if (adminConfig.killSwitchActive) return jsonResponse({ error: 'Kill Switch is active' }, 403);
        const body = (await request.json()) as { symbol?: string; side?: 'BUY' | 'SELL'; type?: 'MARKET' | 'LIMIT'; price?: number; amount?: number };
        const cleanSym = String(body.symbol || 'BTC/USDT').toUpperCase();
        const base = cleanSym.split('/')[0] || 'BTC';
        const cleanSide = body.side === 'SELL' ? 'SELL' : 'BUY';
        const cleanType = body.type === 'LIMIT' ? 'LIMIT' : 'MARKET';
        const cleanAmount = Number(body.amount || 0);
        if (cleanAmount <= 0) return jsonResponse({ error: 'Order quantity must be positive' }, 400);
        let execPrice = Number(body.price || 0);
        if (cleanType === 'MARKET' || execPrice <= 0) {
          const live = await getLiveTickers();
          execPrice = live.tickers.find((t) => t.base === base)?.price || execPrice || 0;
        }
        if (execPrice <= 0) return jsonResponse({ error: 'Live market price unavailable' }, 503);
        const total = Number((execPrice * cleanAmount).toFixed(2));
        if (total > adminConfig.maxOrderUsdt) return jsonResponse({ error: `Exceeds max risk limit (${adminConfig.maxOrderUsdt} USDT)` }, 400);
        const fee = Number((total * 0.001).toFixed(4));
        if (cleanSide === 'BUY') {
          if ((wallet.balances.USDT || 0) < total + fee) return jsonResponse({ error: 'Insufficient USDT paper balance' }, 400);
          if (cleanType === 'MARKET') {
            wallet.balances.USDT = Number(((wallet.balances.USDT || 0) - total - fee).toFixed(4));
            wallet.balances[base] = Number(((wallet.balances[base] || 0) + cleanAmount).toFixed(6));
          } else {
            wallet.balances.USDT = Number(((wallet.balances.USDT || 0) - total).toFixed(4));
          }
        } else {
          if ((wallet.balances[base] || 0) < cleanAmount) return jsonResponse({ error: `Insufficient ${base} balance` }, 400);
          if (cleanType === 'MARKET') {
            wallet.balances[base] = Number(((wallet.balances[base] || 0) - cleanAmount).toFixed(6));
            wallet.balances.USDT = Number(((wallet.balances.USDT || 0) + total - fee).toFixed(4));
          } else {
            wallet.balances[base] = Number(((wallet.balances[base] || 0) - cleanAmount).toFixed(6));
          }
        }
        const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
        const now = new Date().toISOString();
        const status = cleanType === 'MARKET' ? 'FILLED' : 'OPEN';
        wallet.orders.unshift({ id: orderId, symbol: cleanSym, side: cleanSide, type: cleanType, price: execPrice, amount: cleanAmount, total, status, createdAt: now });
        if (status === 'FILLED') {
          wallet.trades.unshift({ id: `TRD-${Math.floor(10000 + Math.random() * 90000)}`, orderId, symbol: cleanSym, side: cleanSide, price: execPrice, amount: cleanAmount, fee, total, executedAt: now });
          wallet.ledger.unshift({ id: `LDG-${Date.now()}`, txHash: `0x${crypto.randomUUID().slice(0, 8)}`, asset: cleanSide === 'BUY' ? base : 'USDT', change: cleanSide === 'BUY' ? cleanAmount : Number((total - fee).toFixed(2)), balanceAfter: cleanSide === 'BUY' ? wallet.balances[base] : wallet.balances.USDT, reason: `SPOT_${cleanSide}_FILL`, createdAt: now });
        }
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet });
      }

      const orderCancelMatch = pathname.match(/^\/api\/orders\/([^/]+)\/cancel$/);
      if (orderCancelMatch && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const wallet = await dbGetWallet(env, session.userId);
        const order = wallet.orders.find((o) => o.id === orderCancelMatch[1]);
        if (!order || order.status !== 'OPEN') return jsonResponse({ error: 'Order cannot be cancelled' }, 400);
        order.status = 'CANCELLED';
        const base = order.symbol.split('/')[0];
        if (order.side === 'BUY') wallet.balances.USDT = Number(((wallet.balances.USDT || 0) + order.total).toFixed(4));
        else wallet.balances[base] = Number(((wallet.balances[base] || 0) + order.amount).toFixed(6));
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet });
      }

      if (pathname === '/api/wallet/transfer' && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const body = (await request.json()) as { action?: 'DEPOSIT' | 'WITHDRAW' | 'RESET'; asset?: string; amount?: number };
        if (body.action === 'RESET') {
          const fresh = createInitialWallet();
          await dbSaveWallet(env, session.userId, fresh);
          return jsonResponse({ wallet: fresh });
        }
        const wallet = await dbGetWallet(env, session.userId);
        const cleanAsset = String(body.asset || 'USDT').toUpperCase();
        const amt = Number(body.amount || 0);
        if (amt <= 0) return jsonResponse({ error: 'Amount must be positive' }, 400);
        if (body.action === 'WITHDRAW') {
          if ((wallet.balances[cleanAsset] || 0) < amt) return jsonResponse({ error: 'Insufficient balance' }, 400);
          wallet.balances[cleanAsset] = Number(((wallet.balances[cleanAsset] || 0) - amt).toFixed(6));
        } else {
          wallet.balances[cleanAsset] = Number(((wallet.balances[cleanAsset] || 0) + amt).toFixed(6));
        }
        wallet.ledger.unshift({ id: `LDG-${Date.now()}`, txHash: `0x${crypto.randomUUID().slice(0, 12)}`, asset: cleanAsset, change: body.action === 'WITHDRAW' ? -amt : amt, balanceAfter: wallet.balances[cleanAsset], reason: body.action === 'WITHDRAW' ? 'PAPER_WITHDRAWAL' : 'PAPER_DEPOSIT', createdAt: new Date().toISOString() });
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet });
      }

      if (pathname === '/api/bots' && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const [wallet, adminCfg] = await Promise.all([dbGetWallet(env, session.userId), dbGetAdminConfig(env)]);
        const body = (await request.json()) as Record<string, unknown>;
        const bot = {
          id: `BOT-${Math.floor(100 + Math.random() * 900)}`,
          name: String(body.name || 'Custom AI Strategy Bot'),
          symbol: String(body.symbol || 'BTC/USDT'),
          strategyType: String(body.strategyType || 'NL Strategy'),
          buyCondition: String(body.buyCondition || 'RSI(14) <= 30'),
          sellCondition: String(body.sellCondition || 'TakeProfit +5%'),
          stopLossPct: Number(body.stopLossPct || 3),
          takeProfitPct: Number(body.takeProfitPct || 5),
          allocationUsdt: Number(body.allocationUsdt || 5000),
          status: adminCfg.killSwitchActive ? ('PAUSED' as const) : ('RUNNING' as const),
          pnlUsdt: 0,
          pnlPct: 0,
          tradesCount: 0,
          createdAt: new Date().toISOString(),
        };
        wallet.bots.unshift(bot);
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet, bot });
      }

      const botToggleMatch = pathname.match(/^\/api\/bots\/([^/]+)\/toggle$/);
      if (botToggleMatch && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const [wallet, adminCfg] = await Promise.all([dbGetWallet(env, session.userId), dbGetAdminConfig(env)]);
        const bot = wallet.bots.find((b) => b.id === botToggleMatch[1]);
        if (!bot) return jsonResponse({ error: 'Bot not found' }, 404);
        if (adminCfg.killSwitchActive && bot.status !== 'RUNNING') return jsonResponse({ error: 'Kill Switch active' }, 403);
        bot.status = bot.status === 'RUNNING' ? 'PAUSED' : 'RUNNING';
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet });
      }

      if (pathname === '/api/backtest/run' && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const wallet = await dbGetWallet(env, session.userId);
        const body = (await request.json()) as { symbol?: string; interval?: string; rsiBuy?: number; rsiSell?: number; stopLossPct?: number; strategyName?: string };
        const cleanSym = String(body.symbol || 'BTCUSDT').replace('/', '').toUpperCase();
        const klineResp = await getLiveKlines(cleanSym, body.interval || '1h', 160);
        const candles = klineResp.candles;
        if (candles.length < 20) return jsonResponse({ error: 'Insufficient historical candle data from free API' }, 503);
        const buyThresh = Number(body.rsiBuy || 35);
        const sellThresh = Number(body.rsiSell || 65);
        const slPct = Number(body.stopLossPct || 3) / 100;
        let equity = 10000;
        let peak = equity;
        let maxDd = 0;
        let pos: number | null = null;
        let wins = 0;
        let losses = 0;
        const equityCurve: Array<{ time: number; equity: number }> = [];
        for (let i = 15; i < candles.length; i++) {
          let g = 0;
          let l = 0;
          for (let j = i - 13; j <= i; j++) {
            const d = candles[j].close - candles[j - 1].close;
            if (d >= 0) g += d;
            else l -= d;
          }
          const rsi = l === 0 ? 100 : 100 - 100 / (1 + g / l);
          const price = candles[i].close;
          if (pos === null && rsi <= buyThresh) {
            pos = price;
            equity *= 0.999;
          } else if (pos !== null) {
            const ret = (price - pos) / pos;
            if (ret <= -slPct || rsi >= sellThresh || i === candles.length - 1) {
              equity *= (1 + ret) * 0.999;
              if (ret > 0) wins++;
              else losses++;
              pos = null;
            }
          }
          if (equity > peak) peak = equity;
          const dd = ((equity - peak) / peak) * 100;
          if (dd < maxDd) maxDd = dd;
          equityCurve.push({ time: candles[i].time, equity: Number(equity.toFixed(2)) });
        }
        const tradesCount = wins + losses;
        const returnPct = Number((((equity - 10000) / 10000) * 100).toFixed(2));
        const record = {
          id: `BT-${Math.floor(1000 + Math.random() * 9000)}`,
          symbol: cleanSym,
          interval: body.interval || '1h',
          strategyName: body.strategyName || `RSI(${buyThresh}/${sellThresh}) SL ${body.stopLossPct || 3}%`,
          returnPct,
          maxDrawdownPct: Number(maxDd.toFixed(2)),
          winRatePct: tradesCount > 0 ? Number(((wins / tradesCount) * 100).toFixed(1)) : 50,
          sharpeRatio: Number((returnPct / Math.max(2, Math.abs(maxDd))).toFixed(2)),
          tradesCount,
          createdAt: new Date().toISOString(),
        };
        wallet.backtests.unshift(record);
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ backtest: record, equityCurve, candleSource: klineResp.source, wallet });
      }

      // 5. Community Endpoints
      if (pathname === '/api/community' && method === 'GET') {
        if (!env.DB) return jsonResponse({ posts: fallbackState.community });
        await ensureD1Ready(env.DB);
        const res = await env.DB.prepare('SELECT data_json FROM community_posts ORDER BY created_at DESC').all<{ data_json: string }>();
        const posts = (res.results || []).map((r) => JSON.parse(r.data_json) as CommunityPost);
        return jsonResponse({ posts });
      }

      if (pathname === '/api/community' && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const body = (await request.json()) as { category?: CommunityPost['category']; title?: string; content?: string };
        const cleanTitle = String(body.title || '').trim();
        const cleanContent = String(body.content || '').trim();
        if (!cleanTitle || !cleanContent) return jsonResponse({ error: 'Title and content required' }, 400);
        const post: CommunityPost = {
          id: `POST-${Date.now()}`,
          authorId: session.userId,
          authorName: session.displayName,
          authorRole: session.role === 'superAdmin' ? 'ADMIN' : 'TRADER',
          category: body.category || 'strategy',
          title: { ko: cleanTitle, en: cleanTitle, zh: cleanTitle, ja: cleanTitle },
          content: { ko: cleanContent, en: cleanContent, zh: cleanContent, ja: cleanContent },
          likes: 0,
          likedBy: [],
          comments: [],
          createdAt: new Date().toISOString(),
        };
        if (!env.DB) {
          fallbackState.community.unshift(post);
          return jsonResponse({ post, posts: fallbackState.community });
        }
        await ensureD1Ready(env.DB);
        await env.DB.prepare('INSERT INTO community_posts (id, data_json, created_at) VALUES (?, ?, ?)').bind(post.id, JSON.stringify(post), post.createdAt).run();
        const res = await env.DB.prepare('SELECT data_json FROM community_posts ORDER BY created_at DESC').all<{ data_json: string }>();
        return jsonResponse({ post, posts: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }

      const likeMatch = pathname.match(/^\/api\/community\/([^/]+)\/like$/);
      if (likeMatch && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        if (!env.DB) {
          const post = fallbackState.community.find((p) => p.id === likeMatch[1]);
          if (!post) return jsonResponse({ error: 'Post not found' }, 404);
          if (post.likedBy.includes(session.userId)) {
            post.likedBy = post.likedBy.filter((x) => x !== session.userId);
            post.likes = Math.max(0, post.likes - 1);
          } else {
            post.likedBy.push(session.userId);
            post.likes += 1;
          }
          return jsonResponse({ posts: fallbackState.community });
        }
        await ensureD1Ready(env.DB);
        const row = await env.DB.prepare('SELECT data_json FROM community_posts WHERE id = ?').bind(likeMatch[1]).first<{ data_json: string }>();
        if (!row) return jsonResponse({ error: 'Post not found' }, 404);
        const post = JSON.parse(row.data_json) as CommunityPost;
        if (post.likedBy.includes(session.userId)) {
          post.likedBy = post.likedBy.filter((x) => x !== session.userId);
          post.likes = Math.max(0, post.likes - 1);
        } else {
          post.likedBy.push(session.userId);
          post.likes += 1;
        }
        await env.DB.prepare('UPDATE community_posts SET data_json = ? WHERE id = ?').bind(JSON.stringify(post), post.id).run();
        const res = await env.DB.prepare('SELECT data_json FROM community_posts ORDER BY created_at DESC').all<{ data_json: string }>();
        return jsonResponse({ posts: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }

      const commentMatch = pathname.match(/^\/api\/community\/([^/]+)\/comment$/);
      if (commentMatch && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const body = (await request.json()) as { text?: string };
        const text = String(body.text || '').trim();
        if (!text) return jsonResponse({ error: 'Comment text required' }, 400);
        if (!env.DB) {
          const post = fallbackState.community.find((p) => p.id === commentMatch[1]);
          if (!post) return jsonResponse({ error: 'Post not found' }, 404);
          post.comments.push({ id: `CMT-${Date.now()}`, authorName: session.displayName, text, createdAt: new Date().toISOString() });
          return jsonResponse({ posts: fallbackState.community });
        }
        await ensureD1Ready(env.DB);
        const row = await env.DB.prepare('SELECT data_json FROM community_posts WHERE id = ?').bind(commentMatch[1]).first<{ data_json: string }>();
        if (!row) return jsonResponse({ error: 'Post not found' }, 404);
        const post = JSON.parse(row.data_json) as CommunityPost;
        post.comments.push({ id: `CMT-${Date.now()}`, authorName: session.displayName, text, createdAt: new Date().toISOString() });
        await env.DB.prepare('UPDATE community_posts SET data_json = ? WHERE id = ?').bind(JSON.stringify(post), post.id).run();
        const res = await env.DB.prepare('SELECT data_json FROM community_posts ORDER BY created_at DESC').all<{ data_json: string }>();
        return jsonResponse({ posts: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }

      // 6. P2P Escrow & Service Reservations
      if (pathname === '/api/p2p' && method === 'GET') {
        if (!env.DB) return jsonResponse({ offers: fallbackState.p2pOffers });
        await ensureD1Ready(env.DB);
        const res = await env.DB.prepare('SELECT data_json FROM p2p_offers ORDER BY id ASC').all<{ data_json: string }>();
        return jsonResponse({ offers: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }

      const p2pReqMatch = pathname.match(/^\/api\/p2p\/([^/]+)\/request$/);
      if (p2pReqMatch && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        if (!env.DB) {
          const off = fallbackState.p2pOffers.find((o) => o.id === p2pReqMatch[1]);
          if (!off) return jsonResponse({ error: 'Offer not found' }, 404);
          off.status = 'ESCROW_REQUESTED';
          off.requestedBy = session.displayName;
          off.updatedAt = new Date().toISOString();
          return jsonResponse({ offers: fallbackState.p2pOffers });
        }
        await ensureD1Ready(env.DB);
        const row = await env.DB.prepare('SELECT data_json FROM p2p_offers WHERE id = ?').bind(p2pReqMatch[1]).first<{ data_json: string }>();
        if (!row) return jsonResponse({ error: 'Offer not found' }, 404);
        const off = JSON.parse(row.data_json) as P2POffer;
        off.status = 'ESCROW_REQUESTED';
        off.requestedBy = session.displayName;
        off.updatedAt = new Date().toISOString();
        await env.DB.prepare('UPDATE p2p_offers SET data_json = ? WHERE id = ?').bind(JSON.stringify(off), off.id).run();
        const res = await env.DB.prepare('SELECT data_json FROM p2p_offers ORDER BY id ASC').all<{ data_json: string }>();
        return jsonResponse({ offers: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }

      if (pathname === '/api/reservations' && method === 'GET') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        if (!env.DB) return jsonResponse({ reservations: fallbackState.reservations.filter((r) => r.userId === session.userId) });
        await ensureD1Ready(env.DB);
        const res = await env.DB.prepare('SELECT data_json FROM service_reservations WHERE user_id = ? ORDER BY created_at DESC').bind(session.userId).all<{ data_json: string }>();
        return jsonResponse({ reservations: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }

      if (pathname === '/api/reservations' && method === 'POST') {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: 'Authentication required' }, 401);
        const body = (await request.json()) as { cat?: string; subIdx?: number };
        const rec: ServiceReservation = { id: `RSV-${Date.now()}`, userId: session.userId, cat: String(body.cat || 'aiStrategy'), subIdx: Number(body.subIdx || 0), createdAt: new Date().toISOString() };
        if (!env.DB) {
          fallbackState.reservations.unshift(rec);
          return jsonResponse({ reservation: rec, reservations: fallbackState.reservations.filter((r) => r.userId === session.userId) });
        }
        await ensureD1Ready(env.DB);
        await env.DB.prepare('INSERT INTO service_reservations (id, user_id, data_json, created_at) VALUES (?, ?, ?, ?)').bind(rec.id, session.userId, JSON.stringify(rec), rec.createdAt).run();
        const res = await env.DB.prepare('SELECT data_json FROM service_reservations WHERE user_id = ? ORDER BY created_at DESC').bind(session.userId).all<{ data_json: string }>();
        return jsonResponse({ reservation: rec, reservations: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }

      // 7. Support Chat & Free Translation
      if (pathname === '/api/chat' && method === 'GET') {
        const session = await extractSession(request, env);
        const threadId = session?.userId || url.searchParams.get('threadUserId') || 'guest_visitor';
        if (!env.DB) {
          const list = session?.role === 'superAdmin' ? fallbackState.chatMessages : fallbackState.chatMessages.filter((m) => m.threadUserId === threadId);
          return jsonResponse({ messages: list });
        }
        await ensureD1Ready(env.DB);
        const res = session?.role === 'superAdmin'
          ? await env.DB.prepare('SELECT data_json FROM chat_messages ORDER BY created_at ASC').all<{ data_json: string }>()
          : await env.DB.prepare('SELECT data_json FROM chat_messages WHERE thread_user_id = ? ORDER BY created_at ASC').bind(threadId).all<{ data_json: string }>();
        return jsonResponse({ messages: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }

      if (pathname === '/api/chat' && method === 'POST') {
        const session = await extractSession(request, env);
        const body = (await request.json()) as Partial<ChatMessage>;
        const isAdmin = body.sender === 'admin' && session?.role === 'superAdmin';
        const resolvedThreadId = isAdmin ? String(body.threadUserId || 'guest_visitor') : session?.userId || String(body.threadUserId || 'guest_visitor');
        const msg: ChatMessage = {
          id: `MSG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          threadUserId: resolvedThreadId,
          threadUserName: isAdmin ? String(body.threadUserName || 'Trader') : session?.displayName || String(body.threadUserName || 'Visitor'),
          sender: isAdmin ? 'admin' : 'user',
          senderName: isAdmin ? '최고 관리자' : session?.displayName || String(body.threadUserName || 'Visitor'),
          text: String(body.text || '').slice(0, 2000),
          sourceLang: body.sourceLang || 'ko',
          attachmentType: body.attachmentType,
          attachmentName: body.attachmentName,
          attachmentDataUrl: body.attachmentDataUrl ? String(body.attachmentDataUrl).slice(0, 2_500_000) : undefined,
          audioDurationSec: body.audioDurationSec,
          createdAt: new Date().toISOString(),
        };
        if (!env.DB) {
          fallbackState.chatMessages.push(msg);
          return jsonResponse({ message: msg });
        }
        await ensureD1Ready(env.DB);
        await env.DB.prepare('INSERT INTO chat_messages (id, thread_user_id, data_json, created_at) VALUES (?, ?, ?, ?)').bind(msg.id, msg.threadUserId, JSON.stringify(msg), msg.createdAt).run();
        return jsonResponse({ message: msg });
      }

      if (pathname === '/api/chat' && method === 'DELETE') {
        const session = await extractSession(request, env);
        const threadId = url.searchParams.get('threadUserId') || session?.userId || 'guest_visitor';
        if (!env.DB) {
          fallbackState.chatMessages = fallbackState.chatMessages.filter((m) => m.threadUserId !== threadId);
          return jsonResponse({ ok: true });
        }
        await ensureD1Ready(env.DB);
        await env.DB.prepare('DELETE FROM chat_messages WHERE thread_user_id = ?').bind(threadId).run();
        return jsonResponse({ ok: true });
      }

      if (pathname === '/api/translate' && method === 'POST') {
        const body = (await request.json()) as { text?: string; sourceLang?: string; targetLang?: string };
        const cleanText = String(body.text || '').trim();
        if (!cleanText || !body.targetLang || body.sourceLang === body.targetLang) {
          return jsonResponse({ translatedText: cleanText, engine: 'passthrough' });
        }
        const pair = `${body.sourceLang || 'auto'}|${body.targetLang}`;
        const resp = await fetchJsonSafe(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText.slice(0, 450))}&langpair=${encodeURIComponent(pair)}`, 2500);
        if (resp.status === 429) {
          return jsonResponse({ translatedText: '', error: '무료 번역 사용량을 초과했습니다. 잠시 후 다시 시도해 주세요.', engine: 'rate-limited-429' }, 429);
        }
        const out = (resp.data as { responseData?: { translatedText?: string } } | undefined)?.responseData?.translatedText;
        if (out && !out.includes('MYMEMORY WARNING')) {
          return jsonResponse({ translatedText: out, engine: 'mymemory-free' });
        }
        return jsonResponse({ translatedText: '', engine: 'local-dictionary-fallback' });
      }

      // 8. SuperAdmin Endpoints
      if (pathname.startsWith('/api/admin/')) {
        const session = await extractSession(request, env);
        if (!session || session.role !== 'superAdmin') {
          return jsonResponse({ error: 'SuperAdmin authorization required' }, 403);
        }

        if (pathname === '/api/admin/overview' && method === 'GET') {
          const adminConfig = await dbGetAdminConfig(env);
          if (!env.DB) {
            return jsonResponse({
              users: fallbackState.users.map((u) => ({ id: u.id, username: u.username, email: u.email, displayName: u.displayName, provider: u.provider, role: u.role, status: u.status, kycStatus: u.kycStatus })),
              adminConfig,
              chatMessages: fallbackState.chatMessages,
            });
          }
          await ensureD1Ready(env.DB);
          const [uRes, cRes] = await Promise.all([
            env.DB.prepare('SELECT id, username, email, display_name, provider, role, status, kyc_status FROM users').all<Record<string, string>>(),
            env.DB.prepare('SELECT data_json FROM chat_messages ORDER BY created_at ASC').all<{ data_json: string }>(),
          ]);
          const users = (uRes.results || []).map((r) => ({
            id: r.id,
            username: r.username,
            email: r.email,
            displayName: r.display_name,
            provider: r.provider,
            role: r.role,
            status: r.status,
            kycStatus: r.kyc_status,
          }));
          return jsonResponse({ users, adminConfig, chatMessages: (cRes.results || []).map((r) => JSON.parse(r.data_json)) });
        }

        if (pathname === '/api/admin/kill-switch' && method === 'POST') {
          const body = (await request.json()) as { active?: boolean };
          const cfg = await dbGetAdminConfig(env);
          cfg.killSwitchActive = Boolean(body.active);
          cfg.auditLogs.unshift({ id: `AUD-${Date.now()}`, actor: session.username, action: cfg.killSwitchActive ? 'KILL_SWITCH_ENGAGED' : 'KILL_SWITCH_RELEASED', detail: 'Updated via Cloudflare Worker Admin Console.', createdAt: new Date().toISOString() });
          await dbSaveAdminConfig(env, cfg);
          return jsonResponse({ adminConfig: cfg });
        }

        if (pathname === '/api/admin/risk-limits' && method === 'POST') {
          const body = (await request.json()) as Partial<AdminConfig>;
          const cfg = await dbGetAdminConfig(env);
          if (typeof body.maxOrderUsdt === 'number' && body.maxOrderUsdt > 0) cfg.maxOrderUsdt = body.maxOrderUsdt;
          if (typeof body.maxDailyLossPct === 'number' && body.maxDailyLossPct > 0) cfg.maxDailyLossPct = body.maxDailyLossPct;
          cfg.auditLogs.unshift({ id: `AUD-${Date.now()}`, actor: session.username, action: 'RISK_POLICY_UPDATED', detail: `MaxOrder=${cfg.maxOrderUsdt} USDT`, createdAt: new Date().toISOString() });
          await dbSaveAdminConfig(env, cfg);
          return jsonResponse({ adminConfig: cfg });
        }

        const userStatusMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/status$/);
        if (userStatusMatch && method === 'POST') {
          const body = (await request.json()) as { status?: string };
          const nextStatus = body.status === 'suspended' ? 'suspended' : 'active';
          const target = await dbFindUserById(env, userStatusMatch[1]);
          if (!target || target.role === 'superAdmin') return jsonResponse({ error: 'Cannot modify target user' }, 400);
          target.status = nextStatus;
          await dbUpsertUser(env, target);
          return jsonResponse({ ok: true });
        }

        if (pathname === '/api/admin/cache-purge' && method === 'POST') {
          edgeMarketCache.clear();
          return jsonResponse({ ok: true, clearedAt: new Date().toISOString() });
        }
      }

      return jsonResponse({ error: `API route not found: ${method} ${pathname}` }, 404);
    }

    // 2. Static Assets & HTML Revalidation Cache Control
    if (env.ASSETS) {
      const assetResponse = await env.ASSETS.fetch(request);
      const headers = new Headers(assetResponse.headers);
      if (pathname.startsWith('/assets/')) {
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      }
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    return new Response('CRYPTO NEXUS AI Worker Ready', { status: 200 });
  },
};
