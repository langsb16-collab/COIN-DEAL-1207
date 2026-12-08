// worker.ts
var ADMIN_SALT = "nexus_admin_salt_2026";
var DEFAULT_ADMIN_PBKDF2_HEX = "ff550d2706fd6fe600e5dfab435e7ddebff92a9dd15b852c855629b3d3f40999";
var TARGET_SYMBOLS = [
  "BTCUSDT",
  "ETHUSDT",
  "SOLUSDT",
  "XRPUSDT",
  "BNBUSDT",
  "ADAUSDT",
  "DOGEUSDT",
  "AVAXUSDT",
  "LINKUSDT",
  "DOTUSDT",
  "TRXUSDT",
  "UNIUSDT"
];
var BASE_COINGECKO_IDS = {
  BTCUSDT: "bitcoin",
  ETHUSDT: "ethereum",
  SOLUSDT: "solana",
  XRPUSDT: "ripple",
  BNBUSDT: "binancecoin",
  ADAUSDT: "cardano",
  DOGEUSDT: "dogecoin",
  AVAXUSDT: "avalanche-2",
  LINKUSDT: "chainlink",
  DOTUSDT: "polkadot",
  TRXUSDT: "tron",
  UNIUSDT: "uniswap"
};
function createInitialWallet() {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return {
    balances: { USDT: 1e5, BTC: 0.45, ETH: 4.2, SOL: 45, XRP: 3200, BNB: 6.5 },
    orders: [
      { id: "ORD-90412", symbol: "BTC/USDT", side: "BUY", type: "LIMIT", price: 94200, amount: 0.15, total: 14130, status: "FILLED", createdAt: now },
      { id: "ORD-90425", symbol: "SOL/USDT", side: "SELL", type: "LIMIT", price: 235, amount: 10, total: 2350, status: "OPEN", createdAt: now }
    ],
    trades: [
      { id: "TRD-88101", orderId: "ORD-90412", symbol: "BTC/USDT", side: "BUY", price: 94200, amount: 0.15, fee: 14.13, total: 14130, executedAt: now }
    ],
    ledger: [
      { id: "LDG-1001", txHash: "0x8f94c2...d91a", asset: "USDT", change: 1e5, balanceAfter: 1e5, reason: "PAPER_DEPOSIT", createdAt: now }
    ],
    bots: [
      { id: "BOT-RSI-01", name: "BTC RSI Reversal Alpha", symbol: "BTC/USDT", strategyType: "FreqAI RSI + Volume", buyCondition: "RSI(14) <= 32", sellCondition: "TakeProfit +5.5%", stopLossPct: 3, takeProfitPct: 5.5, allocationUsdt: 15e3, status: "RUNNING", pnlUsdt: 1842.5, pnlPct: 12.28, tradesCount: 28, createdAt: now },
      { id: "BOT-EMA-02", name: "ETH EMA Cross Momentum", symbol: "ETH/USDT", strategyType: "TA-Lib EMA 20/50", buyCondition: "EMA(20) > EMA(50)", sellCondition: "EMA(20) < EMA(50)", stopLossPct: 2.5, takeProfitPct: 7, allocationUsdt: 1e4, status: "RUNNING", pnlUsdt: 924.1, pnlPct: 9.24, tradesCount: 19, createdAt: now }
    ],
    backtests: [
      { id: "BT-501", symbol: "BTCUSDT", interval: "1h", strategyName: "RSI(14) Oversold + EMA Filter", returnPct: 18.4, maxDrawdownPct: -6.2, winRatePct: 61.5, sharpeRatio: 2.14, tradesCount: 26, createdAt: now }
    ]
  };
}
function createInitialP2POffers() {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return [
    { id: "P2P-01", seller: "SeoulDesk", pair: "BTC/KRW", price: "134,800,000 KRW", limit: "0.01 - 0.5 BTC", escrow: "Bisq 2-of-2 Multisig", status: "OPEN", updatedAt: now },
    { id: "P2P-02", seller: "TokyoNode", pair: "USDT/JPY", price: "152.1 JPY", limit: "500 - 20,000 USDT", escrow: "Bisq 2-of-2 Multisig", status: "OPEN", updatedAt: now },
    { id: "P2P-03", seller: "GlobalVault", pair: "ETH/USD", price: "$3,642", limit: "0.5 - 15 ETH", escrow: "Safe Smart Escrow", status: "OPEN", updatedAt: now }
  ];
}
function createInitialCommunity() {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return [
    {
      id: "POST-101",
      authorId: "usr_quant_01",
      authorName: "QuantTrader KR",
      authorRole: "PRO",
      category: "strategy",
      title: {
        ko: "BTC 1\uC2DC\uAC04\uBD09 RSI 30 \uC774\uD558 + \uAC70\uB798\uB7C9 \uAE09\uC99D \uC5ED\uCD94\uC138 \uBC31\uD14C\uC2A4\uD2B8 \uACF5\uC720",
        en: "BTC 1H RSI <= 30 + Volume Spike Mean Reversion Backtest",
        zh: "BTC 1\u5C0F\u65F6 RSI <= 30 + \u6210\u4EA4\u91CF\u6FC0\u589E\u53CD\u8F6C\u7B56\u7565\u56DE\u6D4B\u5206\u4EAB",
        ja: "BTC 1\u6642\u9593\u8DB3 RSI 30\u4EE5\u4E0B + \u51FA\u6765\u9AD8\u6025\u5897 \u9006\u5F35\u308A\u30D0\u30C3\u30AF\u30C6\u30B9\u30C8\u5171\u6709"
      },
      content: {
        ko: "\uC2E4\uC81C \uBC14\uC774\uB0B8\uC2A4 1\uC2DC\uAC04\uBD09 \uCE94\uB4E4 \uB370\uC774\uD130 \uAE30\uC900\uC73C\uB85C \uC190\uC808 -3%, \uC775\uC808 +5.5% \uC124\uC815 \uC2DC \uCD5C\uADFC \uAD6C\uAC04\uC5D0\uC11C \uC2B9\uB960 61% \uC774\uC0C1 \uAE30\uB85D\uD588\uC2B5\uB2C8\uB2E4.",
        en: "Tested on real Binance 1H candles with -3% stop loss and +5.5% take profit, achieving over 61% win rate.",
        zh: "\u57FA\u4E8E\u5E01\u5B89\u771F\u5B9E1\u5C0F\u65F6K\u7EBF\u6570\u636E\u6D4B\u8BD5\uFF0C\u6B62\u635F-3%\u3001\u6B62\u76C8+5.5%\u6761\u4EF6\u4E0B\u80DC\u7387\u8D85\u8FC761%\u3002",
        ja: "Binance\u306E\u5B9F1\u6642\u9593\u8DB3\u30C7\u30FC\u30BF\u3067\u640D\u5207\u308A-3%\u3001\u5229\u78BA+5.5%\u306B\u8A2D\u5B9A\u3057\u305F\u3068\u3053\u308D\u52DD\u738761%\u8D85\u3092\u8A18\u9332\u3057\u307E\u3057\u305F\u3002"
      },
      likes: 42,
      likedBy: [],
      comments: [],
      createdAt: now
    },
    {
      id: "POST-102",
      authorId: "usr_arb_02",
      authorName: "Tokyo Arb Desk",
      authorRole: "INSTITUTIONAL",
      category: "arbitrage",
      title: {
        ko: "\uC5C5\uBE44\uD2B8-\uBC14\uC774\uB0B8\uC2A4 \uAE40\uCE58 \uD504\uB9AC\uBBF8\uC5C4 \uBC0F \uB124\uD2B8\uC6CC\uD06C \uC804\uC1A1 \uBE44\uC6A9 \uC2E4\uC804 \uACC4\uC0B0\uBC95",
        en: "Upbit vs Binance Spread & Network Transfer Fee Practical Formula",
        zh: "Upbit\u4E0E\u5E01\u5B89\u6EA2\u4EF7\u53CA\u94FE\u4E0A\u8F6C\u8D26\u6210\u672C\u5B9E\u6218\u8BA1\u7B97\u65B9\u6CD5",
        ja: "Upbit\u30FBBinance\u9593\u306E\u4FA1\u683C\u5DEE\u3068\u9001\u91D1\u624B\u6570\u6599\u306E\u5B9F\u8DF5\u8A08\u7B97\u65B9\u6CD5"
      },
      content: {
        ko: "\uC655\uBCF5 \uAC70\uB798 \uC218\uC218\uB8CC\uC640 \uC2AC\uB9AC\uD53C\uC9C0\uB97C \uBC18\uB4DC\uC2DC \uCC28\uAC10\uD55C \uB4A4 \uC21C\uCC28\uC775\uC744 \uACC4\uC0B0\uD574\uC57C \uD569\uB2C8\uB2E4.",
        en: "Always deduct round-trip trading fees and slippage before calculating net arbitrage profit.",
        zh: "\u52A1\u5FC5\u6263\u9664\u53CC\u8FB9\u4EA4\u6613\u624B\u7EED\u8D39\u4E0E\u6ED1\u70B9\u635F\u8017\u540E\u518D\u8BC4\u4F30\u5B9E\u9645\u51C0\u5957\u5229\u6536\u76CA\u3002",
        ja: "\u5F80\u5FA9\u53D6\u5F15\u624B\u6570\u6599\u3068\u30B9\u30EA\u30C3\u30DA\u30FC\u30B8\u3092\u5FC5\u305A\u5DEE\u3057\u5F15\u3044\u3066\u7D14\u5229\u76CA\u3092\u7B97\u51FA\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
      },
      likes: 37,
      likedBy: [],
      comments: [],
      createdAt: now
    }
  ];
}
var fallbackState = {
  users: [
    {
      id: "usr_admin",
      username: "admin",
      email: "admin@cryptonexus.ai",
      displayName: "\uCD5C\uACE0 \uAD00\uB9AC\uC790",
      provider: "admin",
      role: "superAdmin",
      status: "active",
      kycStatus: "verified",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      lastLoginAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  wallets: { usr_admin: createInitialWallet() },
  community: createInitialCommunity(),
  chatMessages: [],
  p2pOffers: createInitialP2POffers(),
  reservations: [],
  adminConfig: {
    killSwitchActive: false,
    maxOrderUsdt: 5e5,
    maxDailyLossPct: 10,
    paperTradingDefault: true,
    sanctionsScreeningEnabled: true,
    auditLogs: [
      { id: "AUD-001", actor: "system", action: "WORKER_BOOT", detail: "Cloudflare Worker API Gateway initialized.", createdAt: (/* @__PURE__ */ new Date()).toISOString() }
    ]
  }
};
var d1Initialized = false;
var fallbackSessionSecret = null;
var edgeMarketCache = /* @__PURE__ */ new Map();
function getSessionSecret(env) {
  if (env.SESSION_SECRET && env.SESSION_SECRET.length >= 16) return env.SESSION_SECRET;
  if (!fallbackSessionSecret) {
    fallbackSessionSecret = crypto.randomUUID() + crypto.randomUUID();
  }
  return fallbackSessionSecret;
}
function toHex(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function fromHex(hex) {
  const len = Math.floor(hex.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}
function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function base64UrlEncode(input) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function base64UrlDecode(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
async function hashPasswordPbkdf2(password, saltHex) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(saltHex), iterations: 1e5, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return toHex(bits);
}
async function verifyAdminPbkdf2(password, env) {
  if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length > 0) {
    const enc = new TextEncoder();
    return constantTimeEqual(enc.encode(password), enc.encode(env.ADMIN_PASSWORD));
  }
  const derivedHex = await hashPasswordPbkdf2(password, ADMIN_SALT);
  return constantTimeEqual(fromHex(derivedHex), fromHex(DEFAULT_ADMIN_PBKDF2_HEX));
}
async function signEdgeToken(payload, secret) {
  const body = base64UrlEncode(JSON.stringify(payload));
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  return `${body}.${base64UrlEncode(new Uint8Array(sig))}`;
}
async function verifyEdgeToken(token, secret) {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const expectedSig = await crypto.subtle.sign("HMAC", key, enc.encode(body));
    const expectedB64 = base64UrlEncode(new Uint8Array(expectedSig));
    if (!constantTimeEqual(enc.encode(sig), enc.encode(expectedB64))) return null;
    const decoded = JSON.parse(base64UrlDecode(body));
    if (decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}
async function extractSession(req, env) {
  const auth = req.headers.get("Authorization");
  if (!auth || !auth.startsWith("Bearer ")) return null;
  return verifyEdgeToken(auth.slice(7).trim(), getSessionSecret(env));
}
function jsonResponse(data, status = 200, cacheControl = "no-store") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff"
    }
  });
}
async function ensureD1Ready(db) {
  if (d1Initialized) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT NOT NULL, email TEXT NOT NULL, display_name TEXT NOT NULL, provider TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', password_hash TEXT, password_salt TEXT, status TEXT NOT NULL DEFAULT 'active', kyc_status TEXT NOT NULL DEFAULT 'verified', created_at TEXT NOT NULL, last_login_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS wallets (user_id TEXT PRIMARY KEY, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS community_posts (id TEXT PRIMARY KEY, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS chat_messages (id TEXT PRIMARY KEY, thread_user_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS p2p_offers (id TEXT PRIMARY KEY, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS service_reservations (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, data_json TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS admin_config (id TEXT PRIMARY KEY, data_json TEXT NOT NULL, updated_at TEXT NOT NULL)`)
  ]);
  const adminRow = await db.prepare("SELECT id FROM users WHERE id = ?").bind("usr_admin").first();
  if (!adminRow) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    await db.prepare("INSERT OR IGNORE INTO users (id, username, email, display_name, provider, role, status, kyc_status, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind("usr_admin", "admin", "admin@cryptonexus.ai", "\uCD5C\uACE0 \uAD00\uB9AC\uC790", "admin", "superAdmin", "active", "verified", now, now).run();
    for (const p of createInitialCommunity()) {
      await db.prepare("INSERT OR IGNORE INTO community_posts (id, data_json, created_at) VALUES (?, ?, ?)").bind(p.id, JSON.stringify(p), p.createdAt).run();
    }
    for (const off of createInitialP2POffers()) {
      await db.prepare("INSERT OR IGNORE INTO p2p_offers (id, data_json, created_at) VALUES (?, ?, ?)").bind(off.id, JSON.stringify(off), off.updatedAt).run();
    }
    await db.prepare("INSERT OR IGNORE INTO admin_config (id, data_json, updated_at) VALUES (?, ?, ?)").bind("singleton", JSON.stringify(fallbackState.adminConfig), now).run();
  }
  d1Initialized = true;
}
async function dbGetAdminConfig(env) {
  if (!env.DB) return fallbackState.adminConfig;
  await ensureD1Ready(env.DB);
  const row = await env.DB.prepare("SELECT data_json FROM admin_config WHERE id = ?").bind("singleton").first();
  return row ? JSON.parse(row.data_json) : fallbackState.adminConfig;
}
async function dbSaveAdminConfig(env, cfg) {
  if (!env.DB) {
    fallbackState.adminConfig = cfg;
    return;
  }
  await ensureD1Ready(env.DB);
  await env.DB.prepare("INSERT OR REPLACE INTO admin_config (id, data_json, updated_at) VALUES (?, ?, ?)").bind("singleton", JSON.stringify(cfg), (/* @__PURE__ */ new Date()).toISOString()).run();
}
async function dbGetWallet(env, userId) {
  if (!env.DB) {
    if (!fallbackState.wallets[userId]) fallbackState.wallets[userId] = createInitialWallet();
    return fallbackState.wallets[userId];
  }
  await ensureD1Ready(env.DB);
  const row = await env.DB.prepare("SELECT data_json FROM wallets WHERE user_id = ?").bind(userId).first();
  if (row) return JSON.parse(row.data_json);
  const fresh = createInitialWallet();
  await dbSaveWallet(env, userId, fresh);
  return fresh;
}
async function dbSaveWallet(env, userId, wallet) {
  if (!env.DB) {
    fallbackState.wallets[userId] = wallet;
    return;
  }
  await ensureD1Ready(env.DB);
  await env.DB.prepare("INSERT OR REPLACE INTO wallets (user_id, data_json, updated_at) VALUES (?, ?, ?)").bind(userId, JSON.stringify(wallet), (/* @__PURE__ */ new Date()).toISOString()).run();
}
async function dbFindUserByEmailOrUsername(env, identifier) {
  const clean = identifier.trim().toLowerCase();
  if (!env.DB) {
    return fallbackState.users.find((u) => u.email.toLowerCase() === clean || u.username.toLowerCase() === clean) || null;
  }
  await ensureD1Ready(env.DB);
  const row = await env.DB.prepare("SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ? LIMIT 1").bind(clean, clean).first();
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    displayName: row.display_name,
    provider: row.provider,
    role: row.role === "superAdmin" ? "superAdmin" : "user",
    passwordHash: row.password_hash || void 0,
    passwordSalt: row.password_salt || void 0,
    status: row.status === "suspended" ? "suspended" : "active",
    kycStatus: row.kyc_status || "verified",
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at
  };
}
async function dbFindUserById(env, id) {
  if (!env.DB) return fallbackState.users.find((u) => u.id === id) || null;
  await ensureD1Ready(env.DB);
  const row = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    displayName: row.display_name,
    provider: row.provider,
    role: row.role === "superAdmin" ? "superAdmin" : "user",
    passwordHash: row.password_hash || void 0,
    passwordSalt: row.password_salt || void 0,
    status: row.status === "suspended" ? "suspended" : "active",
    kycStatus: row.kyc_status || "verified",
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at
  };
}
async function dbUpsertUser(env, user) {
  if (!env.DB) {
    const idx = fallbackState.users.findIndex((u) => u.id === user.id);
    if (idx >= 0) fallbackState.users[idx] = user;
    else fallbackState.users.push(user);
    return;
  }
  await ensureD1Ready(env.DB);
  await env.DB.prepare("INSERT OR REPLACE INTO users (id, username, email, display_name, provider, role, password_hash, password_salt, status, kyc_status, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(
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
  ).run();
}
async function fetchJsonSafe(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json", "User-Agent": "CryptoNexusAI/1.0" }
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
  const cached = edgeMarketCache.get("fx");
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }
  const resp = await fetchJsonSafe("https://api.frankfurter.app/latest?from=USD&to=KRW,JPY,CNY", 4e3);
  if (resp.ok && resp.data) {
    const json = resp.data;
    const data = {
      KRW: Number(json?.rates?.KRW || 1395),
      JPY: Number(json?.rates?.JPY || 152.4),
      CNY: Number(json?.rates?.CNY || 7.24),
      source: "Frankfurter ECB Live FX",
      fetchedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    edgeMarketCache.set("fx", { data, expiresAt: Date.now() + 9e5 });
    return data;
  }
  return {
    KRW: 1395,
    JPY: 152.4,
    CNY: 7.24,
    source: resp.status === 429 ? "Rate-Limited (429) - Reference FX" : "Unavailable - Reference FX",
    fetchedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function getLiveTickers() {
  const cached = edgeMarketCache.get("tickers");
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }
  const param = encodeURIComponent(JSON.stringify(TARGET_SYMBOLS));
  const binance = await fetchJsonSafe(`https://api.binance.com/api/v3/ticker/24hr?symbols=${param}`);
  if (binance.ok && Array.isArray(binance.data)) {
    const tickers = binance.data.map((r) => ({
      symbol: r.symbol,
      base: r.symbol.replace("USDT", ""),
      quote: "USDT",
      price: Number(r.lastPrice),
      change24hPct: Number(r.priceChangePercent),
      high24h: Number(r.highPrice),
      low24h: Number(r.lowPrice),
      volume24hUsdt: Number(r.quoteVolume),
      source: "Binance Public REST"
    }));
    const out = { tickers, source: "Binance Public REST", isLive: true, fetchedAt: (/* @__PURE__ */ new Date()).toISOString() };
    edgeMarketCache.set("tickers", { data: out, expiresAt: Date.now() + 6e3 });
    return out;
  }
  const ids = Object.values(BASE_COINGECKO_IDS).join(",");
  const cg = await fetchJsonSafe(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&price_change_percentage=24h`);
  if (cg.ok && Array.isArray(cg.data)) {
    const idToSym = Object.fromEntries(Object.entries(BASE_COINGECKO_IDS).map(([s, id]) => [id, s]));
    const tickers = cg.data.map((r) => {
      const sym = idToSym[String(r.id)] || `${String(r.symbol).toUpperCase()}USDT`;
      return {
        symbol: sym,
        base: sym.replace("USDT", ""),
        quote: "USDT",
        price: Number(r.current_price || 0),
        change24hPct: Number(r.price_change_percentage_24h || 0),
        high24h: Number(r.high_24h || 0),
        low24h: Number(r.low_24h || 0),
        volume24hUsdt: Number(r.total_volume || 0),
        source: "CoinGecko Public REST"
      };
    });
    const out = { tickers, source: "CoinGecko Public REST", isLive: true, fetchedAt: (/* @__PURE__ */ new Date()).toISOString() };
    edgeMarketCache.set("tickers", { data: out, expiresAt: Date.now() + 12e3 });
    return out;
  }
  const rateLimited = binance.status === 429 || cg.status === 429;
  return {
    tickers: [],
    source: rateLimited ? "Free API Rate Limit (429) \u2014 Please retry shortly" : "External Free Market API Unreachable",
    isLive: false,
    rateLimited,
    fetchedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function computeIndicators(candles) {
  const closes = candles.map((c) => c.close);
  const n = closes.length;
  if (n === 0) return { rsi14: 50, ema20: 0, ema50: 0, macd: 0, signal: 0, bbUpper: 0, bbLower: 0, atr14: 0 };
  const calcEma = (arr, period) => {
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
    atr14: Number((trSum / Math.min(14, Math.max(1, n - 1))).toFixed(4))
  };
}
var OKX_BAR = {
  "1m": "1m",
  "5m": "5m",
  "15m": "15m",
  "30m": "30m",
  "1h": "1H",
  "4h": "4H",
  "1d": "1D"
};
var BYBIT_BAR = {
  "1m": "1",
  "5m": "5",
  "15m": "15",
  "30m": "30",
  "1h": "60",
  "4h": "240",
  "1d": "D"
};
var INTERVAL_SECONDS = {
  "1m": 60,
  "5m": 300,
  "15m": 900,
  "30m": 1800,
  "1h": 3600,
  "4h": 14400,
  "1d": 86400
};
var FALLBACK_ANCHOR_PRICE = {
  BTCUSDT: 96e3,
  ETHUSDT: 3600,
  SOLUSDT: 210,
  XRPUSDT: 2.3,
  BNBUSDT: 700,
  ADAUSDT: 1,
  DOGEUSDT: 0.4,
  AVAXUSDT: 45,
  LINKUSDT: 22,
  DOTUSDT: 8,
  TRXUSDT: 0.25,
  UNIUSDT: 14
};
function buildSyntheticCandles(refPrice, interval, limit) {
  const step = INTERVAL_SECONDS[interval] || 3600;
  const now = Math.floor(Date.now() / 1e3);
  const nowAligned = now - now % step;
  const price = refPrice > 0 ? refPrice : 1e3;
  const candles = [];
  let seed = Math.floor(price * 1e3) % 2147483647 || 42;
  const rand = () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
  let close = price * (0.985 + rand() * 0.03);
  for (let i = limit - 1; i >= 0; i--) {
    const time = nowAligned - i * step;
    const open = close;
    const drift = (rand() - 0.5) * price * 6e-3;
    close = Math.max(price * 0.5, open + drift);
    const high = Math.max(open, close) * (1 + rand() * 25e-4);
    const low = Math.min(open, close) * (1 - rand() * 25e-4);
    const volume = price * (5 + rand() * 20);
    candles.push({
      time,
      open: Number(open.toFixed(4)),
      high: Number(high.toFixed(4)),
      low: Number(low.toFixed(4)),
      close: Number(close.toFixed(4)),
      volume: Number(volume.toFixed(2))
    });
  }
  if (candles.length) {
    const last = candles[candles.length - 1];
    last.close = Number(price.toFixed(4));
    last.high = Number(Math.max(last.high, price).toFixed(4));
    last.low = Number(Math.min(last.low, price).toFixed(4));
  }
  return candles;
}
async function getLiveKlines(symbol, interval = "1h", limit = 120) {
  const safeSym = TARGET_SYMBOLS.includes(symbol) ? symbol : "BTCUSDT";
  const cacheKey = `klines:${safeSym}:${interval}:${limit}`;
  const cached = edgeMarketCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }
  const base = safeSym.replace("USDT", "");
  const bin = await fetchJsonSafe(`https://api.binance.com/api/v3/klines?symbol=${safeSym}&interval=${encodeURIComponent(interval)}&limit=${limit}`, 4e3);
  if (bin.ok && Array.isArray(bin.data) && bin.data.length) {
    const candles = bin.data.map((r) => ({
      time: Math.floor(Number(r[0]) / 1e3),
      open: Number(r[1]),
      high: Number(r[2]),
      low: Number(r[3]),
      close: Number(r[4]),
      volume: Number(r[5])
    }));
    const out2 = { candles, indicators: computeIndicators(candles), source: "Binance Public Klines", isLive: true };
    edgeMarketCache.set(cacheKey, { data: out2, expiresAt: Date.now() + 15e3 });
    return out2;
  }
  const okxBar = OKX_BAR[interval] || "1H";
  const okx = await fetchJsonSafe(`https://www.okx.com/api/v5/market/candles?instId=${base}-USDT&bar=${okxBar}&limit=${Math.min(limit, 300)}`, 4e3);
  if (okx.ok && okx.data && Array.isArray(okx.data.data)) {
    const rows = okx.data.data;
    const candles = rows.map((r) => ({
      time: Math.floor(Number(r[0]) / 1e3),
      open: Number(r[1]),
      high: Number(r[2]),
      low: Number(r[3]),
      close: Number(r[4]),
      volume: Number(r[5])
    })).reverse();
    if (candles.length) {
      const out2 = { candles, indicators: computeIndicators(candles), source: "OKX Public Klines", isLive: true };
      edgeMarketCache.set(cacheKey, { data: out2, expiresAt: Date.now() + 15e3 });
      return out2;
    }
  }
  const bybitBar = BYBIT_BAR[interval] || "60";
  const bybit = await fetchJsonSafe(`https://api.bybit.com/v5/market/kline?category=spot&symbol=${safeSym}&interval=${bybitBar}&limit=${Math.min(limit, 200)}`, 4e3);
  if (bybit.ok && bybit.data && bybit.data.result) {
    const list = bybit.data.result.list || [];
    const candles = list.map((r) => ({
      time: Math.floor(Number(r[0]) / 1e3),
      open: Number(r[1]),
      high: Number(r[2]),
      low: Number(r[3]),
      close: Number(r[4]),
      volume: Number(r[5])
    })).reverse();
    if (candles.length) {
      const out2 = { candles, indicators: computeIndicators(candles), source: "Bybit Public Klines", isLive: true };
      edgeMarketCache.set(cacheKey, { data: out2, expiresAt: Date.now() + 15e3 });
      return out2;
    }
  }
  let refPrice = 0;
  try {
    const tk = await getLiveTickers();
    refPrice = tk.tickers.find((t) => t.symbol === safeSym)?.price || 0;
  } catch {
  }
  const anchored = refPrice > 0;
  if (!anchored) refPrice = FALLBACK_ANCHOR_PRICE[safeSym] || 1e3;
  const synthetic = buildSyntheticCandles(refPrice, interval, limit);
  const out = {
    candles: synthetic,
    indicators: computeIndicators(synthetic),
    source: anchored ? "Synthetic (live price anchor)" : "Synthetic (reference)",
    isLive: false
  };
  edgeMarketCache.set(cacheKey, { data: out, expiresAt: Date.now() + 8e3 });
  return out;
}
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method;
    if (pathname.startsWith("/api/")) {
      if (method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": url.origin,
            "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization"
          }
        });
      }
      if (pathname === "/api/health" && method === "GET") {
        const [fx, adminCfg] = await Promise.all([getFxRates(), dbGetAdminConfig(env)]);
        return jsonResponse({
          status: "ok",
          storageMode: env.DB ? "cloudflare-d1" : "edge-memory-fallback",
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          fxSource: fx.source,
          killSwitchActive: adminCfg.killSwitchActive
        });
      }
      if (pathname === "/api/market/tickers" && method === "GET") {
        const [tickerData, fx] = await Promise.all([getLiveTickers(), getFxRates()]);
        return jsonResponse({ ...tickerData, fx }, tickerData.rateLimited ? 429 : 200, "public, max-age=5");
      }
      if (pathname === "/api/market/klines" && method === "GET") {
        const symbol = (url.searchParams.get("symbol") || "BTCUSDT").toUpperCase();
        const interval = url.searchParams.get("interval") || "1h";
        const limit = Math.min(200, Math.max(30, Number(url.searchParams.get("limit") || 120)));
        const data = await getLiveKlines(symbol, interval, limit);
        return jsonResponse(data, 200, "public, max-age=15");
      }
      if (pathname === "/api/market/orderbook" && method === "GET") {
        const symbol = (url.searchParams.get("symbol") || "BTCUSDT").toUpperCase();
        const safeSym = TARGET_SYMBOLS.includes(symbol) ? symbol : "BTCUSDT";
        const resp = await fetchJsonSafe(`https://api.binance.com/api/v3/depth?symbol=${safeSym}&limit=15`);
        if (resp.ok && resp.data) {
          const depth = resp.data;
          const bids = (depth.bids || []).map(([p, q]) => ({ price: Number(p), size: Number(q) }));
          const asks = (depth.asks || []).map(([p, q]) => ({ price: Number(p), size: Number(q) }));
          const bidSum = bids.reduce((a, b) => a + b.price * b.size, 0);
          const askSum = asks.reduce((a, b) => a + b.price * b.size, 0);
          const imbalancePct = bidSum + askSum > 0 ? Number((bidSum / (bidSum + askSum) * 100).toFixed(2)) : 50;
          return jsonResponse({ symbol: safeSym, bids, asks, imbalancePct, source: "Binance Edge Orderbook", isLive: true, fetchedAt: (/* @__PURE__ */ new Date()).toISOString() });
        }
        return jsonResponse({ symbol: safeSym, bids: [], asks: [], imbalancePct: 50, source: resp.status === 429 ? "Rate Limit (429)" : "Orderbook Unavailable", isLive: false, fetchedAt: (/* @__PURE__ */ new Date()).toISOString() });
      }
      if (pathname === "/api/market/arbitrage" && method === "GET") {
        const [tickerData, fx, upbitResp] = await Promise.all([
          getLiveTickers(),
          getFxRates(),
          fetchJsonSafe("https://api.upbit.com/v1/ticker?markets=KRW-BTC,KRW-ETH,KRW-SOL,KRW-XRP,KRW-ADA,KRW-DOGE")
        ]);
        const upbitRates = {};
        if (upbitResp.ok && Array.isArray(upbitResp.data)) {
          for (const item of upbitResp.data) {
            upbitRates[item.market.replace("KRW-", "")] = Number(item.trade_price);
          }
        }
        const pairs = ["BTC", "ETH", "SOL", "XRP", "ADA", "DOGE"].map((coin) => {
          const globalTicker = tickerData.tickers.find((t) => t.base === coin);
          const krwPrice = upbitRates[coin];
          if (!globalTicker || !krwPrice) return null;
          const binanceUsd = globalTicker.price;
          const upbitUsd = krwPrice / fx.KRW;
          const spreadPct = (upbitUsd - binanceUsd) / binanceUsd * 100;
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
            upbitLive: true
          };
        }).filter(Boolean);
        return jsonResponse({ pairs, fx, globalSource: tickerData.source, upbitLive: upbitResp.ok, fetchedAt: (/* @__PURE__ */ new Date()).toISOString() });
      }
      if (pathname === "/api/auth/register" && method === "POST") {
        const body = await request.json();
        const cleanEmail = String(body.email || "").trim().toLowerCase();
        const cleanPassword = String(body.password || "");
        const cleanName = String(body.displayName || cleanEmail.split("@")[0] || "Trader").trim();
        if (!cleanEmail || !cleanEmail.includes("@") || cleanPassword.length < 4) {
          return jsonResponse({ error: "Valid email and password (min 4 chars) required" }, 400);
        }
        if (await dbFindUserByEmailOrUsername(env, cleanEmail)) {
          return jsonResponse({ error: "Email already registered" }, 409);
        }
        const saltBytes = crypto.getRandomValues(new Uint8Array(16));
        const saltHex = toHex(saltBytes);
        const hashHex = await hashPasswordPbkdf2(cleanPassword, saltHex);
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const user = {
          id: `usr_${crypto.randomUUID().slice(0, 8)}`,
          username: cleanEmail.split("@")[0],
          email: cleanEmail,
          displayName: cleanName,
          provider: "email",
          role: "user",
          passwordSalt: saltHex,
          passwordHash: hashHex,
          status: "active",
          kycStatus: "verified",
          createdAt: now,
          lastLoginAt: now
        };
        await dbUpsertUser(env, user);
        await dbSaveWallet(env, user.id, createInitialWallet());
        const token = await signEdgeToken({ userId: user.id, username: user.username, role: user.role, displayName: user.displayName, exp: Date.now() + 864e5 }, getSessionSecret(env));
        return jsonResponse({ token, user: { id: user.id, username: user.username, email: user.email, displayName: user.displayName, provider: user.provider, role: user.role } });
      }
      if (pathname === "/api/auth/login" && method === "POST") {
        const body = await request.json();
        const provider = String(body.provider || "email").toLowerCase();
        if (provider === "email") {
          const cleanEmail = String(body.email || "").trim().toLowerCase();
          const cleanPassword = String(body.password || "");
          const found = await dbFindUserByEmailOrUsername(env, cleanEmail);
          if (found && found.passwordHash && found.passwordSalt) {
            const derived = await hashPasswordPbkdf2(cleanPassword, found.passwordSalt);
            if (!constantTimeEqual(fromHex(derived), fromHex(found.passwordHash))) {
              return jsonResponse({ error: "Invalid email or password" }, 401);
            }
            if (found.status === "suspended") return jsonResponse({ error: "Account suspended" }, 403);
            found.lastLoginAt = (/* @__PURE__ */ new Date()).toISOString();
            await dbUpsertUser(env, found);
            const token3 = await signEdgeToken({ userId: found.id, username: found.username, role: found.role, displayName: found.displayName, exp: Date.now() + 864e5 }, getSessionSecret(env));
            return jsonResponse({ token: token3, user: { id: found.id, username: found.username, email: found.email, displayName: found.displayName, provider: found.provider, role: found.role } });
          }
          if (!cleanEmail || !cleanEmail.includes("@") || cleanPassword.length < 4) {
            return jsonResponse({ error: "Invalid credentials or account not registered" }, 401);
          }
          const saltHex = toHex(crypto.getRandomValues(new Uint8Array(16)));
          const hashHex = await hashPasswordPbkdf2(cleanPassword, saltHex);
          const now2 = (/* @__PURE__ */ new Date()).toISOString();
          const created = {
            id: `usr_${crypto.randomUUID().slice(0, 8)}`,
            username: cleanEmail.split("@")[0],
            email: cleanEmail,
            displayName: cleanEmail.split("@")[0],
            provider: "email",
            role: "user",
            passwordSalt: saltHex,
            passwordHash: hashHex,
            status: "active",
            kycStatus: "verified",
            createdAt: now2,
            lastLoginAt: now2
          };
          await dbUpsertUser(env, created);
          await dbSaveWallet(env, created.id, createInitialWallet());
          const token2 = await signEdgeToken({ userId: created.id, username: created.username, role: created.role, displayName: created.displayName, exp: Date.now() + 864e5 }, getSessionSecret(env));
          return jsonResponse({ token: token2, user: { id: created.id, username: created.username, email: created.email, displayName: created.displayName, provider: created.provider, role: created.role } });
        }
        const allowedProviders = ["google", "naver", "kakao", "telegram", "instagram", "x", "wechat", "guest"];
        if (!allowedProviders.includes(provider)) return jsonResponse({ error: "Unsupported login provider" }, 400);
        const cleanHandle = String(body.handle || `${provider}_trader`).trim();
        const userId = provider === "guest" ? `usr_guest_${crypto.randomUUID().slice(0, 8)}` : `usr_${provider}_${cleanHandle.toLowerCase().replace(/[^a-z0-9_]/g, "") || "member"}`;
        let user = await dbFindUserById(env, userId);
        const now = (/* @__PURE__ */ new Date()).toISOString();
        if (!user) {
          user = {
            id: userId,
            username: cleanHandle,
            email: `${userId}@nexus.session`,
            displayName: provider === "guest" ? "Guest Trader" : `${cleanHandle} (${provider.toUpperCase()})`,
            provider,
            role: "user",
            status: "active",
            kycStatus: provider === "guest" ? "pending" : "verified",
            createdAt: now,
            lastLoginAt: now
          };
          await dbUpsertUser(env, user);
          await dbSaveWallet(env, user.id, createInitialWallet());
        } else {
          if (user.status === "suspended") return jsonResponse({ error: "Account suspended" }, 403);
          user.lastLoginAt = now;
          await dbUpsertUser(env, user);
        }
        const token = await signEdgeToken({ userId: user.id, username: user.username, role: user.role, displayName: user.displayName, exp: Date.now() + 864e5 }, getSessionSecret(env));
        return jsonResponse({ token, user: { id: user.id, username: user.username, email: user.email, displayName: user.displayName, provider: user.provider, role: user.role } });
      }
      if (pathname === "/api/auth/admin-login" && method === "POST") {
        const body = await request.json();
        const expectedId = env.ADMIN_ID || "admin";
        if (String(body.username || "").trim() !== expectedId || !await verifyAdminPbkdf2(String(body.password || ""), env)) {
          return jsonResponse({ error: "Invalid administrator credentials" }, 401);
        }
        const cfg = await dbGetAdminConfig(env);
        cfg.auditLogs.unshift({ id: `AUD-${Date.now()}`, actor: expectedId, action: "ADMIN_LOGIN", detail: "SuperAdmin authenticated via Worker Gateway.", createdAt: (/* @__PURE__ */ new Date()).toISOString() });
        await dbSaveAdminConfig(env, cfg);
        const token = await signEdgeToken({ userId: "usr_admin", username: expectedId, role: "superAdmin", displayName: "\uCD5C\uACE0 \uAD00\uB9AC\uC790", exp: Date.now() + 864e5 }, getSessionSecret(env));
        return jsonResponse({ token, user: { id: "usr_admin", username: expectedId, email: "admin@cryptonexus.ai", displayName: "\uCD5C\uACE0 \uAD00\uB9AC\uC790", role: "superAdmin", provider: "admin" } });
      }
      if (pathname === "/api/auth/logout" && method === "POST") {
        return jsonResponse({ ok: true });
      }
      if (pathname === "/api/workspace/state" && method === "GET") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const [wallet, adminConfig] = await Promise.all([dbGetWallet(env, session.userId), dbGetAdminConfig(env)]);
        return jsonResponse({ wallet, adminConfig: { killSwitchActive: adminConfig.killSwitchActive, maxOrderUsdt: adminConfig.maxOrderUsdt, maxDailyLossPct: adminConfig.maxDailyLossPct, paperTradingDefault: adminConfig.paperTradingDefault } });
      }
      if (pathname === "/api/orders" && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const [wallet, adminConfig] = await Promise.all([dbGetWallet(env, session.userId), dbGetAdminConfig(env)]);
        if (adminConfig.killSwitchActive) return jsonResponse({ error: "Kill Switch is active" }, 403);
        const body = await request.json();
        const cleanSym = String(body.symbol || "BTC/USDT").toUpperCase();
        const base = cleanSym.split("/")[0] || "BTC";
        const cleanSide = body.side === "SELL" ? "SELL" : "BUY";
        const cleanType = body.type === "LIMIT" ? "LIMIT" : "MARKET";
        const cleanAmount = Number(body.amount || 0);
        if (cleanAmount <= 0) return jsonResponse({ error: "Order quantity must be positive" }, 400);
        let execPrice = Number(body.price || 0);
        if (cleanType === "MARKET" || execPrice <= 0) {
          const live = await getLiveTickers();
          execPrice = live.tickers.find((t) => t.base === base)?.price || execPrice || 0;
        }
        if (execPrice <= 0) return jsonResponse({ error: "Live market price unavailable" }, 503);
        const total = Number((execPrice * cleanAmount).toFixed(2));
        if (total > adminConfig.maxOrderUsdt) return jsonResponse({ error: `Exceeds max risk limit (${adminConfig.maxOrderUsdt} USDT)` }, 400);
        const fee = Number((total * 1e-3).toFixed(4));
        if (cleanSide === "BUY") {
          if ((wallet.balances.USDT || 0) < total + fee) return jsonResponse({ error: "Insufficient USDT paper balance" }, 400);
          if (cleanType === "MARKET") {
            wallet.balances.USDT = Number(((wallet.balances.USDT || 0) - total - fee).toFixed(4));
            wallet.balances[base] = Number(((wallet.balances[base] || 0) + cleanAmount).toFixed(6));
          } else {
            wallet.balances.USDT = Number(((wallet.balances.USDT || 0) - total).toFixed(4));
          }
        } else {
          if ((wallet.balances[base] || 0) < cleanAmount) return jsonResponse({ error: `Insufficient ${base} balance` }, 400);
          if (cleanType === "MARKET") {
            wallet.balances[base] = Number(((wallet.balances[base] || 0) - cleanAmount).toFixed(6));
            wallet.balances.USDT = Number(((wallet.balances.USDT || 0) + total - fee).toFixed(4));
          } else {
            wallet.balances[base] = Number(((wallet.balances[base] || 0) - cleanAmount).toFixed(6));
          }
        }
        const orderId = `ORD-${Math.floor(1e4 + Math.random() * 9e4)}`;
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const status = cleanType === "MARKET" ? "FILLED" : "OPEN";
        wallet.orders.unshift({ id: orderId, symbol: cleanSym, side: cleanSide, type: cleanType, price: execPrice, amount: cleanAmount, total, status, createdAt: now });
        if (status === "FILLED") {
          wallet.trades.unshift({ id: `TRD-${Math.floor(1e4 + Math.random() * 9e4)}`, orderId, symbol: cleanSym, side: cleanSide, price: execPrice, amount: cleanAmount, fee, total, executedAt: now });
          wallet.ledger.unshift({ id: `LDG-${Date.now()}`, txHash: `0x${crypto.randomUUID().slice(0, 8)}`, asset: cleanSide === "BUY" ? base : "USDT", change: cleanSide === "BUY" ? cleanAmount : Number((total - fee).toFixed(2)), balanceAfter: cleanSide === "BUY" ? wallet.balances[base] : wallet.balances.USDT, reason: `SPOT_${cleanSide}_FILL`, createdAt: now });
        }
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet });
      }
      const orderCancelMatch = pathname.match(/^\/api\/orders\/([^/]+)\/cancel$/);
      if (orderCancelMatch && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const wallet = await dbGetWallet(env, session.userId);
        const order = wallet.orders.find((o) => o.id === orderCancelMatch[1]);
        if (!order || order.status !== "OPEN") return jsonResponse({ error: "Order cannot be cancelled" }, 400);
        order.status = "CANCELLED";
        const base = order.symbol.split("/")[0];
        if (order.side === "BUY") wallet.balances.USDT = Number(((wallet.balances.USDT || 0) + order.total).toFixed(4));
        else wallet.balances[base] = Number(((wallet.balances[base] || 0) + order.amount).toFixed(6));
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet });
      }
      if (pathname === "/api/wallet/transfer" && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const body = await request.json();
        if (body.action === "RESET") {
          const fresh = createInitialWallet();
          await dbSaveWallet(env, session.userId, fresh);
          return jsonResponse({ wallet: fresh });
        }
        const wallet = await dbGetWallet(env, session.userId);
        const cleanAsset = String(body.asset || "USDT").toUpperCase();
        const amt = Number(body.amount || 0);
        if (amt <= 0) return jsonResponse({ error: "Amount must be positive" }, 400);
        if (body.action === "WITHDRAW") {
          if ((wallet.balances[cleanAsset] || 0) < amt) return jsonResponse({ error: "Insufficient balance" }, 400);
          wallet.balances[cleanAsset] = Number(((wallet.balances[cleanAsset] || 0) - amt).toFixed(6));
        } else {
          wallet.balances[cleanAsset] = Number(((wallet.balances[cleanAsset] || 0) + amt).toFixed(6));
        }
        wallet.ledger.unshift({ id: `LDG-${Date.now()}`, txHash: `0x${crypto.randomUUID().slice(0, 12)}`, asset: cleanAsset, change: body.action === "WITHDRAW" ? -amt : amt, balanceAfter: wallet.balances[cleanAsset], reason: body.action === "WITHDRAW" ? "PAPER_WITHDRAWAL" : "PAPER_DEPOSIT", createdAt: (/* @__PURE__ */ new Date()).toISOString() });
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet });
      }
      if (pathname === "/api/bots" && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const [wallet, adminCfg] = await Promise.all([dbGetWallet(env, session.userId), dbGetAdminConfig(env)]);
        const body = await request.json();
        const bot = {
          id: `BOT-${Math.floor(100 + Math.random() * 900)}`,
          name: String(body.name || "Custom AI Strategy Bot"),
          symbol: String(body.symbol || "BTC/USDT"),
          strategyType: String(body.strategyType || "NL Strategy"),
          buyCondition: String(body.buyCondition || "RSI(14) <= 30"),
          sellCondition: String(body.sellCondition || "TakeProfit +5%"),
          stopLossPct: Number(body.stopLossPct || 3),
          takeProfitPct: Number(body.takeProfitPct || 5),
          allocationUsdt: Number(body.allocationUsdt || 5e3),
          status: adminCfg.killSwitchActive ? "PAUSED" : "RUNNING",
          pnlUsdt: 0,
          pnlPct: 0,
          tradesCount: 0,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        wallet.bots.unshift(bot);
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet, bot });
      }
      const botToggleMatch = pathname.match(/^\/api\/bots\/([^/]+)\/toggle$/);
      if (botToggleMatch && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const [wallet, adminCfg] = await Promise.all([dbGetWallet(env, session.userId), dbGetAdminConfig(env)]);
        const bot = wallet.bots.find((b) => b.id === botToggleMatch[1]);
        if (!bot) return jsonResponse({ error: "Bot not found" }, 404);
        if (adminCfg.killSwitchActive && bot.status !== "RUNNING") return jsonResponse({ error: "Kill Switch active" }, 403);
        bot.status = bot.status === "RUNNING" ? "PAUSED" : "RUNNING";
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ wallet });
      }
      if (pathname === "/api/backtest/run" && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const wallet = await dbGetWallet(env, session.userId);
        const body = await request.json();
        const cleanSym = String(body.symbol || "BTCUSDT").replace("/", "").toUpperCase();
        const klineResp = await getLiveKlines(cleanSym, body.interval || "1h", 160);
        const candles = klineResp.candles;
        if (candles.length < 20) return jsonResponse({ error: "Insufficient historical candle data from free API" }, 503);
        const buyThresh = Number(body.rsiBuy || 35);
        const sellThresh = Number(body.rsiSell || 65);
        const slPct = Number(body.stopLossPct || 3) / 100;
        let equity = 1e4;
        let peak = equity;
        let maxDd = 0;
        let pos = null;
        let wins = 0;
        let losses = 0;
        const equityCurve = [];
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
          const dd = (equity - peak) / peak * 100;
          if (dd < maxDd) maxDd = dd;
          equityCurve.push({ time: candles[i].time, equity: Number(equity.toFixed(2)) });
        }
        const tradesCount = wins + losses;
        const returnPct = Number(((equity - 1e4) / 1e4 * 100).toFixed(2));
        const record = {
          id: `BT-${Math.floor(1e3 + Math.random() * 9e3)}`,
          symbol: cleanSym,
          interval: body.interval || "1h",
          strategyName: body.strategyName || `RSI(${buyThresh}/${sellThresh}) SL ${body.stopLossPct || 3}%`,
          returnPct,
          maxDrawdownPct: Number(maxDd.toFixed(2)),
          winRatePct: tradesCount > 0 ? Number((wins / tradesCount * 100).toFixed(1)) : 50,
          sharpeRatio: Number((returnPct / Math.max(2, Math.abs(maxDd))).toFixed(2)),
          tradesCount,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        wallet.backtests.unshift(record);
        await dbSaveWallet(env, session.userId, wallet);
        return jsonResponse({ backtest: record, equityCurve, candleSource: klineResp.source, wallet });
      }
      if (pathname === "/api/community" && method === "GET") {
        if (!env.DB) return jsonResponse({ posts: fallbackState.community });
        await ensureD1Ready(env.DB);
        const res = await env.DB.prepare("SELECT data_json FROM community_posts ORDER BY created_at DESC").all();
        const posts = (res.results || []).map((r) => JSON.parse(r.data_json));
        return jsonResponse({ posts });
      }
      if (pathname === "/api/community" && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const body = await request.json();
        const cleanTitle = String(body.title || "").trim();
        const cleanContent = String(body.content || "").trim();
        if (!cleanTitle || !cleanContent) return jsonResponse({ error: "Title and content required" }, 400);
        const post = {
          id: `POST-${Date.now()}`,
          authorId: session.userId,
          authorName: session.displayName,
          authorRole: session.role === "superAdmin" ? "ADMIN" : "TRADER",
          category: body.category || "strategy",
          title: { ko: cleanTitle, en: cleanTitle, zh: cleanTitle, ja: cleanTitle },
          content: { ko: cleanContent, en: cleanContent, zh: cleanContent, ja: cleanContent },
          likes: 0,
          likedBy: [],
          comments: [],
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        if (!env.DB) {
          fallbackState.community.unshift(post);
          return jsonResponse({ post, posts: fallbackState.community });
        }
        await ensureD1Ready(env.DB);
        await env.DB.prepare("INSERT INTO community_posts (id, data_json, created_at) VALUES (?, ?, ?)").bind(post.id, JSON.stringify(post), post.createdAt).run();
        const res = await env.DB.prepare("SELECT data_json FROM community_posts ORDER BY created_at DESC").all();
        return jsonResponse({ post, posts: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }
      const likeMatch = pathname.match(/^\/api\/community\/([^/]+)\/like$/);
      if (likeMatch && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        if (!env.DB) {
          const post2 = fallbackState.community.find((p) => p.id === likeMatch[1]);
          if (!post2) return jsonResponse({ error: "Post not found" }, 404);
          if (post2.likedBy.includes(session.userId)) {
            post2.likedBy = post2.likedBy.filter((x) => x !== session.userId);
            post2.likes = Math.max(0, post2.likes - 1);
          } else {
            post2.likedBy.push(session.userId);
            post2.likes += 1;
          }
          return jsonResponse({ posts: fallbackState.community });
        }
        await ensureD1Ready(env.DB);
        const row = await env.DB.prepare("SELECT data_json FROM community_posts WHERE id = ?").bind(likeMatch[1]).first();
        if (!row) return jsonResponse({ error: "Post not found" }, 404);
        const post = JSON.parse(row.data_json);
        if (post.likedBy.includes(session.userId)) {
          post.likedBy = post.likedBy.filter((x) => x !== session.userId);
          post.likes = Math.max(0, post.likes - 1);
        } else {
          post.likedBy.push(session.userId);
          post.likes += 1;
        }
        await env.DB.prepare("UPDATE community_posts SET data_json = ? WHERE id = ?").bind(JSON.stringify(post), post.id).run();
        const res = await env.DB.prepare("SELECT data_json FROM community_posts ORDER BY created_at DESC").all();
        return jsonResponse({ posts: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }
      const commentMatch = pathname.match(/^\/api\/community\/([^/]+)\/comment$/);
      if (commentMatch && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const body = await request.json();
        const text = String(body.text || "").trim();
        if (!text) return jsonResponse({ error: "Comment text required" }, 400);
        if (!env.DB) {
          const post2 = fallbackState.community.find((p) => p.id === commentMatch[1]);
          if (!post2) return jsonResponse({ error: "Post not found" }, 404);
          post2.comments.push({ id: `CMT-${Date.now()}`, authorName: session.displayName, text, createdAt: (/* @__PURE__ */ new Date()).toISOString() });
          return jsonResponse({ posts: fallbackState.community });
        }
        await ensureD1Ready(env.DB);
        const row = await env.DB.prepare("SELECT data_json FROM community_posts WHERE id = ?").bind(commentMatch[1]).first();
        if (!row) return jsonResponse({ error: "Post not found" }, 404);
        const post = JSON.parse(row.data_json);
        post.comments.push({ id: `CMT-${Date.now()}`, authorName: session.displayName, text, createdAt: (/* @__PURE__ */ new Date()).toISOString() });
        await env.DB.prepare("UPDATE community_posts SET data_json = ? WHERE id = ?").bind(JSON.stringify(post), post.id).run();
        const res = await env.DB.prepare("SELECT data_json FROM community_posts ORDER BY created_at DESC").all();
        return jsonResponse({ posts: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }
      if (pathname === "/api/p2p" && method === "GET") {
        if (!env.DB) return jsonResponse({ offers: fallbackState.p2pOffers });
        await ensureD1Ready(env.DB);
        const res = await env.DB.prepare("SELECT data_json FROM p2p_offers ORDER BY id ASC").all();
        return jsonResponse({ offers: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }
      const p2pReqMatch = pathname.match(/^\/api\/p2p\/([^/]+)\/request$/);
      if (p2pReqMatch && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        if (!env.DB) {
          const off2 = fallbackState.p2pOffers.find((o) => o.id === p2pReqMatch[1]);
          if (!off2) return jsonResponse({ error: "Offer not found" }, 404);
          off2.status = "ESCROW_REQUESTED";
          off2.requestedBy = session.displayName;
          off2.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
          return jsonResponse({ offers: fallbackState.p2pOffers });
        }
        await ensureD1Ready(env.DB);
        const row = await env.DB.prepare("SELECT data_json FROM p2p_offers WHERE id = ?").bind(p2pReqMatch[1]).first();
        if (!row) return jsonResponse({ error: "Offer not found" }, 404);
        const off = JSON.parse(row.data_json);
        off.status = "ESCROW_REQUESTED";
        off.requestedBy = session.displayName;
        off.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
        await env.DB.prepare("UPDATE p2p_offers SET data_json = ? WHERE id = ?").bind(JSON.stringify(off), off.id).run();
        const res = await env.DB.prepare("SELECT data_json FROM p2p_offers ORDER BY id ASC").all();
        return jsonResponse({ offers: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }
      if (pathname === "/api/reservations" && method === "GET") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        if (!env.DB) return jsonResponse({ reservations: fallbackState.reservations.filter((r) => r.userId === session.userId) });
        await ensureD1Ready(env.DB);
        const res = await env.DB.prepare("SELECT data_json FROM service_reservations WHERE user_id = ? ORDER BY created_at DESC").bind(session.userId).all();
        return jsonResponse({ reservations: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }
      if (pathname === "/api/reservations" && method === "POST") {
        const session = await extractSession(request, env);
        if (!session) return jsonResponse({ error: "Authentication required" }, 401);
        const body = await request.json();
        const rec = { id: `RSV-${Date.now()}`, userId: session.userId, cat: String(body.cat || "aiStrategy"), subIdx: Number(body.subIdx || 0), createdAt: (/* @__PURE__ */ new Date()).toISOString() };
        if (!env.DB) {
          fallbackState.reservations.unshift(rec);
          return jsonResponse({ reservation: rec, reservations: fallbackState.reservations.filter((r) => r.userId === session.userId) });
        }
        await ensureD1Ready(env.DB);
        await env.DB.prepare("INSERT INTO service_reservations (id, user_id, data_json, created_at) VALUES (?, ?, ?, ?)").bind(rec.id, session.userId, JSON.stringify(rec), rec.createdAt).run();
        const res = await env.DB.prepare("SELECT data_json FROM service_reservations WHERE user_id = ? ORDER BY created_at DESC").bind(session.userId).all();
        return jsonResponse({ reservation: rec, reservations: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }
      if (pathname === "/api/chat" && method === "GET") {
        const session = await extractSession(request, env);
        const threadId = session?.userId || url.searchParams.get("threadUserId") || "guest_visitor";
        if (!env.DB) {
          const list = session?.role === "superAdmin" ? fallbackState.chatMessages : fallbackState.chatMessages.filter((m) => m.threadUserId === threadId);
          return jsonResponse({ messages: list });
        }
        await ensureD1Ready(env.DB);
        const res = session?.role === "superAdmin" ? await env.DB.prepare("SELECT data_json FROM chat_messages ORDER BY created_at ASC").all() : await env.DB.prepare("SELECT data_json FROM chat_messages WHERE thread_user_id = ? ORDER BY created_at ASC").bind(threadId).all();
        return jsonResponse({ messages: (res.results || []).map((r) => JSON.parse(r.data_json)) });
      }
      if (pathname === "/api/chat" && method === "POST") {
        const session = await extractSession(request, env);
        const body = await request.json();
        const isAdmin = body.sender === "admin" && session?.role === "superAdmin";
        const resolvedThreadId = isAdmin ? String(body.threadUserId || "guest_visitor") : session?.userId || String(body.threadUserId || "guest_visitor");
        const msg = {
          id: `MSG-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
          threadUserId: resolvedThreadId,
          threadUserName: isAdmin ? String(body.threadUserName || "Trader") : session?.displayName || String(body.threadUserName || "Visitor"),
          sender: isAdmin ? "admin" : "user",
          senderName: isAdmin ? "\uCD5C\uACE0 \uAD00\uB9AC\uC790" : session?.displayName || String(body.threadUserName || "Visitor"),
          text: String(body.text || "").slice(0, 2e3),
          sourceLang: body.sourceLang || "ko",
          attachmentType: body.attachmentType,
          attachmentName: body.attachmentName,
          attachmentDataUrl: body.attachmentDataUrl ? String(body.attachmentDataUrl).slice(0, 25e5) : void 0,
          audioDurationSec: body.audioDurationSec,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        if (!env.DB) {
          fallbackState.chatMessages.push(msg);
          return jsonResponse({ message: msg });
        }
        await ensureD1Ready(env.DB);
        await env.DB.prepare("INSERT INTO chat_messages (id, thread_user_id, data_json, created_at) VALUES (?, ?, ?, ?)").bind(msg.id, msg.threadUserId, JSON.stringify(msg), msg.createdAt).run();
        return jsonResponse({ message: msg });
      }
      if (pathname === "/api/chat" && method === "DELETE") {
        const session = await extractSession(request, env);
        const threadId = url.searchParams.get("threadUserId") || session?.userId || "guest_visitor";
        if (!env.DB) {
          fallbackState.chatMessages = fallbackState.chatMessages.filter((m) => m.threadUserId !== threadId);
          return jsonResponse({ ok: true });
        }
        await ensureD1Ready(env.DB);
        await env.DB.prepare("DELETE FROM chat_messages WHERE thread_user_id = ?").bind(threadId).run();
        return jsonResponse({ ok: true });
      }
      if (pathname === "/api/translate" && method === "POST") {
        const body = await request.json();
        const cleanText = String(body.text || "").trim();
        if (!cleanText || !body.targetLang || body.sourceLang === body.targetLang) {
          return jsonResponse({ translatedText: cleanText, engine: "passthrough" });
        }
        const pair = `${body.sourceLang || "auto"}|${body.targetLang}`;
        const resp = await fetchJsonSafe(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText.slice(0, 450))}&langpair=${encodeURIComponent(pair)}`, 2500);
        if (resp.status === 429) {
          return jsonResponse({ translatedText: "", error: "\uBB34\uB8CC \uBC88\uC5ED \uC0AC\uC6A9\uB7C9\uC744 \uCD08\uACFC\uD588\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.", engine: "rate-limited-429" }, 429);
        }
        const out = resp.data?.responseData?.translatedText;
        if (out && !out.includes("MYMEMORY WARNING")) {
          return jsonResponse({ translatedText: out, engine: "mymemory-free" });
        }
        return jsonResponse({ translatedText: "", engine: "local-dictionary-fallback" });
      }
      if (pathname.startsWith("/api/admin/")) {
        const session = await extractSession(request, env);
        if (!session || session.role !== "superAdmin") {
          return jsonResponse({ error: "SuperAdmin authorization required" }, 403);
        }
        if (pathname === "/api/admin/overview" && method === "GET") {
          const adminConfig = await dbGetAdminConfig(env);
          if (!env.DB) {
            return jsonResponse({
              users: fallbackState.users.map((u) => ({ id: u.id, username: u.username, email: u.email, displayName: u.displayName, provider: u.provider, role: u.role, status: u.status, kycStatus: u.kycStatus })),
              adminConfig,
              chatMessages: fallbackState.chatMessages
            });
          }
          await ensureD1Ready(env.DB);
          const [uRes, cRes] = await Promise.all([
            env.DB.prepare("SELECT id, username, email, display_name, provider, role, status, kyc_status FROM users").all(),
            env.DB.prepare("SELECT data_json FROM chat_messages ORDER BY created_at ASC").all()
          ]);
          const users = (uRes.results || []).map((r) => ({
            id: r.id,
            username: r.username,
            email: r.email,
            displayName: r.display_name,
            provider: r.provider,
            role: r.role,
            status: r.status,
            kycStatus: r.kyc_status
          }));
          return jsonResponse({ users, adminConfig, chatMessages: (cRes.results || []).map((r) => JSON.parse(r.data_json)) });
        }
        if (pathname === "/api/admin/kill-switch" && method === "POST") {
          const body = await request.json();
          const cfg = await dbGetAdminConfig(env);
          cfg.killSwitchActive = Boolean(body.active);
          cfg.auditLogs.unshift({ id: `AUD-${Date.now()}`, actor: session.username, action: cfg.killSwitchActive ? "KILL_SWITCH_ENGAGED" : "KILL_SWITCH_RELEASED", detail: "Updated via Cloudflare Worker Admin Console.", createdAt: (/* @__PURE__ */ new Date()).toISOString() });
          await dbSaveAdminConfig(env, cfg);
          return jsonResponse({ adminConfig: cfg });
        }
        if (pathname === "/api/admin/risk-limits" && method === "POST") {
          const body = await request.json();
          const cfg = await dbGetAdminConfig(env);
          if (typeof body.maxOrderUsdt === "number" && body.maxOrderUsdt > 0) cfg.maxOrderUsdt = body.maxOrderUsdt;
          if (typeof body.maxDailyLossPct === "number" && body.maxDailyLossPct > 0) cfg.maxDailyLossPct = body.maxDailyLossPct;
          cfg.auditLogs.unshift({ id: `AUD-${Date.now()}`, actor: session.username, action: "RISK_POLICY_UPDATED", detail: `MaxOrder=${cfg.maxOrderUsdt} USDT`, createdAt: (/* @__PURE__ */ new Date()).toISOString() });
          await dbSaveAdminConfig(env, cfg);
          return jsonResponse({ adminConfig: cfg });
        }
        const userStatusMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/status$/);
        if (userStatusMatch && method === "POST") {
          const body = await request.json();
          const nextStatus = body.status === "suspended" ? "suspended" : "active";
          const target = await dbFindUserById(env, userStatusMatch[1]);
          if (!target || target.role === "superAdmin") return jsonResponse({ error: "Cannot modify target user" }, 400);
          target.status = nextStatus;
          await dbUpsertUser(env, target);
          return jsonResponse({ ok: true });
        }
        if (pathname === "/api/admin/cache-purge" && method === "POST") {
          edgeMarketCache.clear();
          return jsonResponse({ ok: true, clearedAt: (/* @__PURE__ */ new Date()).toISOString() });
        }
      }
      return jsonResponse({ error: `API route not found: ${method} ${pathname}` }, 404);
    }
    if (env.ASSETS) {
      const assetResponse = await env.ASSETS.fetch(request);
      const headers = new Headers(assetResponse.headers);
      if (pathname.startsWith("/assets/")) {
        headers.set("Cache-Control", "public, max-age=31536000, immutable");
      } else {
        headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
      }
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers
      });
    }
    return new Response("CRYPTO NEXUS AI Worker Ready", { status: 200 });
  }
};
export {
  worker_default as default
};
