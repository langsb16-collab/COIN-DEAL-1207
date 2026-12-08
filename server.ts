import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const ADMIN_SALT = 'nexus_admin_salt_2026';
const DEFAULT_ADMIN_ID = process.env.ADMIN_ID || 'admin';
const DEFAULT_ADMIN_SCRYPT_HEX =
  '806e0e774c9e81266f6393c2a080182877ca7fdb4c2a4a1ce8dd008d1e39fd7255db0622122b19784dff6c9a2f60d948f0843477cecce561dc8dbb5ff13e4d5c';

// ---------------------------------------------------------------------------
// Persistent JSON Store (.data/nexus-db.json)
// ---------------------------------------------------------------------------
const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'nexus-db.json');

export interface UserRecord {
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

export interface PaperWallet {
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

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  category: 'strategy' | 'market' | 'qna' | 'arbitrage';
  title: Record<'ko' | 'en' | 'zh' | 'ja', string>;
  content: Record<'ko' | 'en' | 'zh' | 'ja', string>;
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
  sourceLang: 'ko' | 'en' | 'zh' | 'ja';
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
  userId: string;
  cat: string;
  subIdx: number;
  createdAt: string;
}

interface DbSchema {
  users: UserRecord[];
  wallets: Record<string, PaperWallet>;
  community: CommunityPost[];
  chatMessages: ChatMessage[];
  p2pOffers: P2POffer[];
  reservations: ServiceReservation[];
  adminConfig: AdminConfig;
}

function createInitialWallet(): PaperWallet {
  return {
    balances: {
      USDT: 100000,
      BTC: 0.45,
      ETH: 4.2,
      SOL: 45,
      XRP: 3200,
      BNB: 6.5,
    },
    orders: [
      {
        id: 'ORD-90412',
        symbol: 'BTC/USDT',
        side: 'BUY',
        type: 'LIMIT',
        price: 94200,
        amount: 0.15,
        total: 14130,
        status: 'FILLED',
        createdAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
      },
      {
        id: 'ORD-90418',
        symbol: 'ETH/USDT',
        side: 'BUY',
        type: 'LIMIT',
        price: 3420,
        amount: 1.5,
        total: 5130,
        status: 'FILLED',
        createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
      },
      {
        id: 'ORD-90425',
        symbol: 'SOL/USDT',
        side: 'SELL',
        type: 'LIMIT',
        price: 235,
        amount: 10,
        total: 2350,
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
      },
    ],
    trades: [
      {
        id: 'TRD-88101',
        orderId: 'ORD-90412',
        symbol: 'BTC/USDT',
        side: 'BUY',
        price: 94200,
        amount: 0.15,
        fee: 14.13,
        total: 14130,
        executedAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
      },
      {
        id: 'TRD-88102',
        orderId: 'ORD-90418',
        symbol: 'ETH/USDT',
        side: 'BUY',
        price: 3420,
        amount: 1.5,
        fee: 5.13,
        total: 5130,
        executedAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
      },
    ],
    ledger: [
      {
        id: 'LDG-1001',
        txHash: '0x8f94c2...d91a',
        asset: 'USDT',
        change: 100000,
        balanceAfter: 100000,
        reason: 'PAPER_DEPOSIT',
        createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
      },
      {
        id: 'LDG-1002',
        txHash: '0x3a71e0...b42f',
        asset: 'BTC',
        change: 0.15,
        balanceAfter: 0.45,
        reason: 'SPOT_BUY_FILL',
        createdAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
      },
    ],
    bots: [
      {
        id: 'BOT-RSI-01',
        name: 'BTC RSI Reversal Alpha',
        symbol: 'BTC/USDT',
        strategyType: 'FreqAI RSI + Volume',
        buyCondition: 'RSI(14) <= 32 && Volume > SMA(20)*1.3',
        sellCondition: 'RSI(14) >= 68 || TakeProfit +5.5%',
        stopLossPct: 3.0,
        takeProfitPct: 5.5,
        allocationUsdt: 15000,
        status: 'RUNNING',
        pnlUsdt: 1842.5,
        pnlPct: 12.28,
        tradesCount: 28,
        createdAt: new Date(Date.now() - 86400 * 1000 * 5).toISOString(),
      },
      {
        id: 'BOT-EMA-02',
        name: 'ETH EMA Cross Momentum',
        symbol: 'ETH/USDT',
        strategyType: 'TA-Lib EMA 20/50',
        buyCondition: 'EMA(20) crosses above EMA(50)',
        sellCondition: 'EMA(20) crosses below EMA(50)',
        stopLossPct: 2.5,
        takeProfitPct: 7.0,
        allocationUsdt: 10000,
        status: 'RUNNING',
        pnlUsdt: 924.1,
        pnlPct: 9.24,
        tradesCount: 19,
        createdAt: new Date(Date.now() - 86400 * 1000 * 3).toISOString(),
      },
      {
        id: 'BOT-ARB-03',
        name: 'SOL Bollinger Mean Revert',
        symbol: 'SOL/USDT',
        strategyType: 'Bollinger(20, 2.0)',
        buyCondition: 'Close <= LowerBand && ATR < 4%',
        sellCondition: 'Close >= MiddleBand',
        stopLossPct: 3.5,
        takeProfitPct: 4.5,
        allocationUsdt: 5000,
        status: 'PAUSED',
        pnlUsdt: 312.4,
        pnlPct: 6.25,
        tradesCount: 14,
        createdAt: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
      },
    ],
    backtests: [
      {
        id: 'BT-501',
        symbol: 'BTCUSDT',
        interval: '1h',
        strategyName: 'RSI(14) Oversold + EMA Filter',
        returnPct: 18.4,
        maxDrawdownPct: -6.2,
        winRatePct: 61.5,
        sharpeRatio: 2.14,
        tradesCount: 26,
        createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
      },
    ],
  };
}

function createInitialDb(): DbSchema {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: 'usr_admin',
        username: DEFAULT_ADMIN_ID,
        email: 'admin@cryptonexus.ai',
        displayName: '최고 관리자',
        provider: 'admin',
        role: 'superAdmin',
        status: 'active',
        kycStatus: 'verified',
        createdAt: now,
        lastLoginAt: now,
      },
      {
        id: 'usr_quant_01',
        username: 'kim_quant',
        email: 'kim.quant@example.com',
        displayName: 'QuantTrader KR',
        provider: 'email',
        role: 'user',
        status: 'active',
        kycStatus: 'verified',
        createdAt: new Date(Date.now() - 86400 * 1000 * 7).toISOString(),
        lastLoginAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
      {
        id: 'usr_arb_02',
        username: 'global_arb',
        email: 'arblab@example.com',
        displayName: 'Tokyo Arb Desk',
        provider: 'google',
        role: 'user',
        status: 'active',
        kycStatus: 'verified',
        createdAt: new Date(Date.now() - 86400 * 1000 * 4).toISOString(),
        lastLoginAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      },
      {
        id: 'usr_bot_03',
        username: 'freq_master',
        email: 'freq@example.com',
        displayName: 'Shanghai Quant',
        provider: 'wechat',
        role: 'user',
        status: 'active',
        kycStatus: 'pending',
        createdAt: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
        lastLoginAt: new Date(Date.now() - 3600 * 1000 * 9).toISOString(),
      },
      {
        id: 'usr_risk_04',
        username: 'dex_scout',
        email: 'scout@example.com',
        displayName: 'Alex Mercer',
        provider: 'telegram',
        role: 'user',
        status: 'active',
        kycStatus: 'verified',
        createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
        lastLoginAt: new Date(Date.now() - 3600 * 1000 * 11).toISOString(),
      },
    ],
    wallets: {
      usr_admin: createInitialWallet(),
      usr_quant_01: createInitialWallet(),
    },
    community: [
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
          ko: '실제 바이낸스 1시간봉 캔들 데이터 기준으로 손절 -3%, 익절 +5.5% 설정 시 최근 구간에서 승률 61% 이상 기록했습니다. 급락장 필터로 EMA50 하향 돌파 시 진입 비중을 50% 축소하는 것이 핵심입니다.',
          en: 'Tested on real Binance 1H candles with -3% stop loss and +5.5% take profit, achieving over 61% win rate. Reducing position size by 50% when price breaks below EMA50 improves drawdown control.',
          zh: '基于币安真实1小时K线数据测试，止损-3%、止盈+5.5%条件下胜率超过61%。当跌破EMA50时将仓位减半，能显著降低最大回撤。',
          ja: 'Binanceの実1時間足データで損切り-3%、利確+5.5%に設定したところ勝率61%超を記録。EMA50下抜け時にエントリー比率を50%に抑えるのが鍵です。',
        },
        likes: 42,
        likedBy: [],
        comments: [
          {
            id: 'CMT-1',
            authorName: 'Tokyo Arb Desk',
            text: 'ATR volatility filter works really well with this setup.',
            createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
          },
        ],
        createdAt: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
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
          ko: '단순 호가 차이 1.5%가 발생해도 왕복 거래 수수료(0.1~0.2%), 슬리피지, 트래블룰 확인 시간 동안의 가격 변동성을 반드시 차감해야 합니다. XRP/TRX 네트워크 전송 비교표를 참고하세요.',
          en: 'Even with a 1.5% raw spread, always deduct round-trip trading fees (0.1–0.2%), slippage, and transfer confirmation volatility. Compare XRP vs TRX transfer latency before executing.',
          zh: '即使出现1.5%的表面价差，也必须扣除双边交易手续费(0.1~0.2%)、滑点以及链上确认期间的价格波动风险。建议优先对比XRP与TRX转账速度。',
          ja: '単純価格差が1.5%あっても、往復手数料(0.1〜0.2%)・スリッページ・送金待機中の価格変動リスクを差し引く必要があります。XRPやTRXの送金速度比較を活用してください。',
        },
        likes: 37,
        likedBy: [],
        comments: [],
        createdAt: new Date(Date.now() - 86400 * 1000 * 1.5).toISOString(),
      },
      {
        id: 'POST-103',
        authorId: 'usr_bot_03',
        authorName: 'Shanghai Quant',
        authorRole: 'QUANT',
        category: 'market',
        title: {
          ko: '호가창 매수/매도 잔량 불균형(Orderbook Imbalance) 단기 지표 활용',
          en: 'Using Orderbook Bid/Ask Imbalance as a Short-Term Leading Signal',
          zh: '利用盘口买卖挂单失衡(Orderbook Imbalance)捕捉短线信号',
          ja: '板情報の買い・売り残高不均衡(Orderbook Imbalance)の短期指標活用',
        },
        content: {
          ko: '상위 15호가 매수 잔량 비율이 68% 이상 유지되면서 체결 강도가 높아질 때 단기 돌파 확률이 상승합니다. 허수 매물(Spoofing)을 걸러내기 위해 30초 이동평균을 함께 체크하세요.',
          en: 'When top-15 bid depth stays above 68% alongside rising taker buy volume, short-term breakout probability rises. Smooth over 30s intervals to filter spoofing walls.',
          zh: '当买盘前15档深度占比持续高于68%且主动买盘放大时，短线突破概率显著提升。建议结合30秒均值过滤虚假挂单。',
          ja: '上位15本の買い板比率が68%以上を維持し成行買いが増えると短期ブレイク確率が上がります。見せ板を除外するため30秒移動平均を併用しましょう。',
        },
        likes: 29,
        likedBy: [],
        comments: [],
        createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
      },
      {
        id: 'POST-104',
        authorId: 'usr_risk_04',
        authorName: 'Alex Mercer',
        authorRole: 'MEMBER',
        category: 'qna',
        title: {
          ko: '모의투자 계좌 잔고 초기화 및 자동매매 긴급 정지(Kill Switch) 질문',
          en: 'How to Reset Paper Wallet Balance & Trigger Bot Kill Switch',
          zh: '关于模拟交易账户重置与自动交易紧急停止(Kill Switch)的说明',
          ja: '模擬投資残高のリセットと自動売買キルスイッチに関する質問',
        },
        content: {
          ko: '모의투자 테스트 중 잔고를 초기 100,000 USDT로 되돌리려면 자산 관리 탭의 초기화 버튼을 누르시면 됩니다. 급격한 변동성 발생 시 상단 Kill Switch로 모든 봇을 즉시 중단할 수 있습니다.',
          en: 'To reset your paper balance back to 100,000 USDT, click Reset in the Assets & Wallet panel. During extreme volatility, use the Kill Switch to halt all running bots instantaneously.',
          zh: '在模拟交易测试中，可在资产管理面板点击重置按钮恢复100,000 USDT初始资金。遇到极端行情时，可通过紧急停止开关立即暂停全部机器人。',
          ja: '模擬投資テスト中に残高を100,000 USDTへ戻す場合は資産管理タブのリセットボタンをご利用ください。急変時はKill Switchで全ボットを即時停止できます。',
        },
        likes: 24,
        likedBy: [],
        comments: [],
        createdAt: new Date(Date.now() - 3600 * 1000 * 16).toISOString(),
      },
      {
        id: 'POST-105',
        authorId: 'usr_quant_01',
        authorName: 'QuantTrader KR',
        authorRole: 'PRO',
        category: 'strategy',
        title: {
          ko: 'ETH 볼린저밴드 수축(Squeeze) 이후 변동성 돌파 전략 검증 결과',
          en: 'ETH Bollinger Band Squeeze Breakout Validation Results',
          zh: 'ETH 布林带收口(Squeeze)后波动率突破策略验证报告',
          ja: 'ETH ボリンジャーバンド収縮(スクイーズ)後のブレイクアウト検証結果',
        },
        content: {
          ko: '볼린저밴드 폭이 최근 100봉 하위 15% 이내로 좁혀진 뒤 상단 밴드를 종가로 돌파할 때 진입하면 손익비 1:2.4 이상의 안정적인 성과를 보였습니다.',
          en: 'Entering on a candle close above the upper band after band width compresses into the bottom 15% of the last 100 bars yielded a 1:2.4+ reward-to-risk ratio.',
          zh: '当布林带宽度收缩至近100根K线最低15%区间后，收盘价向上突破上轨时入场，盈亏比可达1:2.4以上。',
          ja: 'バンド幅が直近100本の下位15%以内に収縮した後、終値でアッパーバンドを上抜けた際にエントリーするとリスクリワード1:2.4以上の結果が得られました。',
        },
        likes: 31,
        likedBy: [],
        comments: [],
        createdAt: new Date(Date.now() - 3600 * 1000 * 7).toISOString(),
      },
    ],
    chatMessages: [
      {
        id: 'MSG-INIT-1',
        threadUserId: 'usr_quant_01',
        threadUserName: 'QuantTrader KR',
        sender: 'user',
        senderName: 'QuantTrader KR',
        text: 'API 연동 및 모의투자 차익거래 테스트 문의드립니다.',
        sourceLang: 'ko',
        createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
      {
        id: 'MSG-INIT-2',
        threadUserId: 'usr_quant_01',
        threadUserName: 'QuantTrader KR',
        sender: 'admin',
        senderName: '최고 관리자',
        text: '안녕하세요! 실시간 시세와 모의투자 주문은 즉시 테스트 가능하며 추가 문의 사항을 남겨주세요.',
        sourceLang: 'ko',
        createdAt: new Date(Date.now() - 3600 * 1000 * 1.5).toISOString(),
      },
    ],
    p2pOffers: [
      { id: 'P2P-01', seller: 'SeoulDesk', pair: 'BTC/KRW', price: '134,800,000 KRW', limit: '0.01 - 0.5 BTC', escrow: 'Bisq 2-of-2 Multisig', status: 'OPEN', updatedAt: now },
      { id: 'P2P-02', seller: 'TokyoNode', pair: 'USDT/JPY', price: '152.1 JPY', limit: '500 - 20,000 USDT', escrow: 'Bisq 2-of-2 Multisig', status: 'OPEN', updatedAt: now },
      { id: 'P2P-03', seller: 'GlobalVault', pair: 'ETH/USD', price: '$3,642', limit: '0.5 - 15 ETH', escrow: 'Safe Smart Escrow', status: 'OPEN', updatedAt: now },
    ],
    reservations: [],
    adminConfig: {
      killSwitchActive: false,
      maxOrderUsdt: 500000,
      maxDailyLossPct: 10,
      paperTradingDefault: true,
      sanctionsScreeningEnabled: true,
      auditLogs: [
        {
          id: 'AUD-001',
          actor: 'admin',
          action: 'SYSTEM_BOOT',
          detail: 'Risk management & multi-exchange public market feed initialized.',
          createdAt: now,
        },
      ],
    },
  };
}

function loadDb(): DbSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DbSchema>;
      const fallback = createInitialDb();
      return {
        ...fallback,
        ...parsed,
        p2pOffers: parsed.p2pOffers && parsed.p2pOffers.length > 0 ? parsed.p2pOffers : fallback.p2pOffers,
        reservations: parsed.reservations || [],
      };
    }
  } catch (err) {
    console.error('Failed to load DB, recreating initial store:', err);
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

function saveDb(data: DbSchema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = DB_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, DB_FILE);
  } catch (err) {
    console.error('Failed to persist DB:', err);
  }
}

let db = loadDb();

// ---------------------------------------------------------------------------
// Token & Password Security Helpers (Server-Side Only)
// ---------------------------------------------------------------------------
interface SessionPayload {
  userId: string;
  username: string;
  role: 'user' | 'superAdmin';
  displayName: string;
  exp: number;
}

function signToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function verifyAdminPassword(inputPassword: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD;
  if (envPass && envPass.length > 0) {
    const a = Buffer.from(inputPassword);
    const b = Buffer.from(envPass);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const derived = crypto.scryptSync(inputPassword, ADMIN_SALT, 64);
  const target = Buffer.from(DEFAULT_ADMIN_SCRYPT_HEX, 'hex');
  return derived.length === target.length && crypto.timingSafeEqual(derived, target);
}

interface AuthedRequest extends Request {
  auth?: SessionPayload;
}

function extractBearer(req: Request): SessionPayload | null {
  const hdr = req.headers.authorization;
  if (!hdr || !hdr.startsWith('Bearer ')) return null;
  return verifyToken(hdr.slice(7).trim());
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = extractBearer(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const user = db.users.find((u) => u.id === session.userId);
  if (user && user.status === 'suspended') {
    res.status(403).json({ error: 'Account suspended by administrator' });
    return;
  }
  req.auth = session;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = extractBearer(req);
  if (!session || session.role !== 'superAdmin') {
    res.status(403).json({ error: 'SuperAdmin authorization required' });
    return;
  }
  req.auth = session;
  next();
}

// ---------------------------------------------------------------------------
// Free Public Market Data Caching & Real API Integration
// ---------------------------------------------------------------------------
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

interface MarketTicker {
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

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const marketCache = new Map<string, CacheEntry<unknown>>();

async function fetchJsonWithTimeout(url: string, timeoutMs = 4500): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'CryptoNexusAI/1.0' },
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} from ${url}`);
    }
    return await resp.json();
  } finally {
    clearTimeout(timer);
  }
}

async function getFxRates(): Promise<{ KRW: number; JPY: number; CNY: number; source: string; fetchedAt: string }> {
  const cached = marketCache.get('fx_rates') as CacheEntry<{
    KRW: number;
    JPY: number;
    CNY: number;
    source: string;
    fetchedAt: string;
  }> | undefined;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }
  try {
    const json = (await fetchJsonWithTimeout(
      'https://api.frankfurter.app/latest?from=USD&to=KRW,JPY,CNY',
      4000
    )) as { rates?: { KRW?: number; JPY?: number; CNY?: number } };
    const result = {
      KRW: Number(json?.rates?.KRW || 1395),
      JPY: Number(json?.rates?.JPY || 152.4),
      CNY: Number(json?.rates?.CNY || 7.24),
      source: 'Frankfurter ECB Live FX',
      fetchedAt: new Date().toISOString(),
    };
    marketCache.set('fx_rates', { data: result, expiresAt: Date.now() + 15 * 60 * 1000 });
    return result;
  } catch {
    return {
      KRW: 1395,
      JPY: 152.4,
      CNY: 7.24,
      source: 'Fallback Reference FX (Live Feed Unreachable)',
      fetchedAt: new Date().toISOString(),
    };
  }
}

async function getLiveTickers(): Promise<{ tickers: MarketTicker[]; source: string; isLive: boolean; fetchedAt: string }> {
  const cached = marketCache.get('tickers') as
    | CacheEntry<{ tickers: MarketTicker[]; source: string; isLive: boolean; fetchedAt: string }>
    | undefined;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  // 1. Try Binance Public API
  try {
    const param = encodeURIComponent(JSON.stringify(TARGET_SYMBOLS));
    const rows = (await fetchJsonWithTimeout(
      `https://api.binance.com/api/v3/ticker/24hr?symbols=${param}`,
      4000
    )) as Array<Record<string, string>>;
    if (Array.isArray(rows) && rows.length > 0) {
      const tickers: MarketTicker[] = rows.map((r) => ({
        symbol: r.symbol,
        base: r.symbol.replace('USDT', ''),
        quote: 'USDT',
        price: Number(r.lastPrice),
        change24hPct: Number(r.priceChangePercent),
        high24h: Number(r.highPrice),
        low24h: Number(r.lowPrice),
        volume24hUsdt: Number(r.quoteVolume),
        source: 'Binance Public API',
      }));
      const result = {
        tickers,
        source: 'Binance Public REST',
        isLive: true,
        fetchedAt: new Date().toISOString(),
      };
      marketCache.set('tickers', { data: result, expiresAt: Date.now() + 6000 });
      return result;
    }
  } catch {
    // Fallback to CoinGecko
  }

  // 2. Try CoinGecko Public API
  try {
    const ids = Object.values(BASE_COINGECKO_IDS).join(',');
    const rows = (await fetchJsonWithTimeout(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&price_change_percentage=24h`,
      4500
    )) as Array<Record<string, unknown>>;
    if (Array.isArray(rows) && rows.length > 0) {
      const idToSym = Object.fromEntries(
        Object.entries(BASE_COINGECKO_IDS).map(([sym, id]) => [id, sym])
      );
      const tickers: MarketTicker[] = rows.map((r) => {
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
          source: 'CoinGecko Public API',
        };
      });
      const result = {
        tickers,
        source: 'CoinGecko Public REST',
        isLive: true,
        fetchedAt: new Date().toISOString(),
      };
      marketCache.set('tickers', { data: result, expiresAt: Date.now() + 12000 });
      return result;
    }
  } catch {
    // Fallback to OKX Public API
  }

  // 3. Try OKX Public API
  try {
    const json = (await fetchJsonWithTimeout(
      'https://www.okx.com/api/v5/market/tickers?instType=SPOT',
      4500
    )) as { data?: Array<Record<string, string>> };
    if (json?.data && Array.isArray(json.data)) {
      const map = new Map<string, Record<string, string>>();
      for (const item of json.data) {
        map.set(item.instId, item);
      }
      const tickers: MarketTicker[] = TARGET_SYMBOLS.map((sym) => {
        const base = sym.replace('USDT', '');
        const row = map.get(`${base}-USDT`);
        const last = Number(row?.last || 0);
        const open = Number(row?.open24h || last || 1);
        return {
          symbol: sym,
          base,
          quote: 'USDT',
          price: last,
          change24hPct: open > 0 ? ((last - open) / open) * 100 : 0,
          high24h: Number(row?.high24h || last),
          low24h: Number(row?.low24h || last),
          volume24hUsdt: Number(row?.volCcy24h || 0),
          source: 'OKX Public API',
        };
      }).filter((t) => t.price > 0);
      if (tickers.length > 0) {
        const result = {
          tickers,
          source: 'OKX Public REST',
          isLive: true,
          fetchedAt: new Date().toISOString(),
        };
        marketCache.set('tickers', { data: result, expiresAt: Date.now() + 8000 });
        return result;
      }
    }
  } catch {
    // All external feeds failed in isolated environment
  }

  // Transparently labeled offline/degraded fallback if upstream network is blocked
  const basePrices: Record<string, [number, number]> = {
    BTCUSDT: [96840, 2.41],
    ETHUSDT: [3645, 3.12],
    SOLUSDT: [228.5, 4.85],
    XRPUSDT: [2.42, -1.18],
    BNBUSDT: [712.4, 1.64],
    ADAUSDT: [1.14, 2.95],
    DOGEUSDT: [0.418, -0.74],
    AVAXUSDT: [49.2, 3.68],
    LINKUSDT: [24.8, 5.14],
    DOTUSDT: [9.82, 1.25],
    TRXUSDT: [0.285, 0.92],
    UNIUSDT: [16.4, 2.08],
  };
  const tickers: MarketTicker[] = TARGET_SYMBOLS.map((sym) => {
    const [p, c] = basePrices[sym] || [100, 0];
    return {
      symbol: sym,
      base: sym.replace('USDT', ''),
      quote: 'USDT',
      price: p,
      change24hPct: c,
      high24h: Number((p * 1.032).toFixed(4)),
      low24h: Number((p * 0.968).toFixed(4)),
      volume24hUsdt: Math.round(p * 125000),
      source: 'Offline Cache Feed',
    };
  });
  return {
    tickers,
    source: 'Offline Cache Feed (External Exchange API Blocked)',
    isLive: false,
    fetchedAt: new Date().toISOString(),
  };
}

export interface CandleBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function computeIndicators(candles: CandleBar[]) {
  const closes = candles.map((c) => c.close);
  const n = closes.length;
  if (n === 0) {
    return { rsi14: 50, ema20: 0, ema50: 0, macd: 0, signal: 0, bbUpper: 0, bbLower: 0, atr14: 0 };
  }

  // EMA helper
  const calcEma = (arr: number[], period: number): number[] => {
    const k = 2 / (period + 1);
    const out: number[] = [arr[0]];
    for (let i = 1; i < arr.length; i++) {
      out.push(arr[i] * k + out[i - 1] * (1 - k));
    }
    return out;
  };

  const ema12Arr = calcEma(closes, 12);
  const ema26Arr = calcEma(closes, 26);
  const ema20Arr = calcEma(closes, 20);
  const ema50Arr = calcEma(closes, 50);
  const macdLine = ema12Arr.map((v, i) => v - ema26Arr[i]);
  const signalLine = calcEma(macdLine, 9);

  // RSI(14)
  let gains = 0;
  let losses = 0;
  const period = 14;
  const start = Math.max(1, n - period);
  for (let i = start; i < n; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  const rsi14 = Number((100 - 100 / (1 + rs)).toFixed(2));

  // Bollinger Bands (20, 2)
  const slice20 = closes.slice(-20);
  const mean20 = slice20.reduce((a, b) => a + b, 0) / slice20.length;
  const variance = slice20.reduce((a, b) => a + (b - mean20) ** 2, 0) / slice20.length;
  const std20 = Math.sqrt(variance);

  // ATR(14)
  let trSum = 0;
  for (let i = Math.max(1, n - 14); i < n; i++) {
    const high = candles[i].high;
    const low = candles[i].low;
    const prevClose = candles[i - 1].close;
    const tr = Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose));
    trSum += tr;
  }
  const atr14 = trSum / Math.min(14, Math.max(1, n - 1));

  return {
    rsi14,
    ema20: Number(ema20Arr[n - 1].toFixed(4)),
    ema50: Number(ema50Arr[n - 1].toFixed(4)),
    macd: Number(macdLine[n - 1].toFixed(4)),
    signal: Number(signalLine[n - 1].toFixed(4)),
    bbUpper: Number((mean20 + 2 * std20).toFixed(4)),
    bbLower: Number((mean20 - 2 * std20).toFixed(4)),
    atr14: Number(atr14.toFixed(4)),
  };
}

async function getLiveKlines(
  symbol: string,
  interval = '1h',
  limit = 120
): Promise<{ candles: CandleBar[]; indicators: ReturnType<typeof computeIndicators>; source: string; isLive: boolean }> {
  const safeSym = TARGET_SYMBOLS.includes(symbol) ? symbol : 'BTCUSDT';
  const allowedIntervals = ['1m', '5m', '15m', '1h', '4h', '1d'];
  const safeInterval = allowedIntervals.includes(interval) ? interval : '1h';
  const safeLimit = Math.min(200, Math.max(30, Number(limit) || 120));
  const cacheKey = `klines_${safeSym}_${safeInterval}_${safeLimit}`;
  const cached = marketCache.get(cacheKey) as
    | CacheEntry<{ candles: CandleBar[]; indicators: ReturnType<typeof computeIndicators>; source: string; isLive: boolean }>
    | undefined;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const rows = (await fetchJsonWithTimeout(
      `https://api.binance.com/api/v3/klines?symbol=${safeSym}&interval=${safeInterval}&limit=${safeLimit}`,
      4500
    )) as Array<Array<number | string>>;
    if (Array.isArray(rows) && rows.length > 0) {
      const candles: CandleBar[] = rows.map((r) => ({
        time: Math.floor(Number(r[0]) / 1000),
        open: Number(r[1]),
        high: Number(r[2]),
        low: Number(r[3]),
        close: Number(r[4]),
        volume: Number(r[5]),
      }));
      const result = {
        candles,
        indicators: computeIndicators(candles),
        source: 'Binance Public Klines',
        isLive: true,
      };
      marketCache.set(cacheKey, { data: result, expiresAt: Date.now() + 20000 });
      return result;
    }
  } catch {
    // Fallback to OKX candles
  }

  try {
    const okxBarMap: Record<string, string> = {
      '1m': '1m',
      '5m': '5m',
      '15m': '15m',
      '1h': '1H',
      '4h': '4H',
      '1d': '1D',
    };
    const instId = `${safeSym.replace('USDT', '')}-USDT`;
    const json = (await fetchJsonWithTimeout(
      `https://www.okx.com/api/v5/market/candles?instId=${instId}&bar=${okxBarMap[safeInterval]}&limit=${safeLimit}`,
      4500
    )) as { data?: Array<string[]> };
    if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
      const candles: CandleBar[] = [...json.data].reverse().map((r) => ({
        time: Math.floor(Number(r[0]) / 1000),
        open: Number(r[1]),
        high: Number(r[2]),
        low: Number(r[3]),
        close: Number(r[4]),
        volume: Number(r[5]),
      }));
      const result = {
        candles,
        indicators: computeIndicators(candles),
        source: 'OKX Public Candles',
        isLive: true,
      };
      marketCache.set(cacheKey, { data: result, expiresAt: Date.now() + 20000 });
      return result;
    }
  } catch {
    // Offline fallback deterministic series anchored to cached price
  }

  const tickersResp = await getLiveTickers();
  const basePrice = tickersResp.tickers.find((t) => t.symbol === safeSym)?.price || 96840;
  const stepSec =
    safeInterval === '1m' ? 60 : safeInterval === '5m' ? 300 : safeInterval === '15m' ? 900 : safeInterval === '4h' ? 14400 : safeInterval === '1d' ? 86400 : 3600;
  const nowSec = Math.floor(Date.now() / 1000);
  const candles: CandleBar[] = [];
  let cursor = basePrice * 0.965;
  for (let i = safeLimit - 1; i >= 0; i--) {
    const wave = Math.sin(i * 0.28) * 0.0045 + Math.cos(i * 0.13) * 0.0025;
    const open = cursor;
    const close = i === 0 ? basePrice : Number((open * (1 + wave + 0.0004)).toFixed(4));
    const high = Number((Math.max(open, close) * 1.0035).toFixed(4));
    const low = Number((Math.min(open, close) * 0.9965).toFixed(4));
    candles.push({
      time: nowSec - i * stepSec,
      open,
      high,
      low,
      close,
      volume: Number((120 + Math.abs(Math.sin(i)) * 420).toFixed(2)),
    });
    cursor = close;
  }
  return {
    candles,
    indicators: computeIndicators(candles),
    source: 'Deterministic Cache Series (External Klines Unreachable)',
    isLive: false,
  };
}

async function getLiveOrderbook(symbol: string) {
  const safeSym = TARGET_SYMBOLS.includes(symbol) ? symbol : 'BTCUSDT';
  const cacheKey = `ob_${safeSym}`;
  const cached = marketCache.get(cacheKey) as CacheEntry<unknown> | undefined;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }
  try {
    const depth = (await fetchJsonWithTimeout(
      `https://api.binance.com/api/v3/depth?symbol=${safeSym}&limit=15`,
      3500
    )) as { bids?: Array<[string, string]>; asks?: Array<[string, string]> };
    if (depth?.bids && depth?.asks) {
      const bids = depth.bids.map(([p, q]) => ({ price: Number(p), size: Number(q) }));
      const asks = depth.asks.map(([p, q]) => ({ price: Number(p), size: Number(q) }));
      const bidSum = bids.reduce((a, b) => a + b.price * b.size, 0);
      const askSum = asks.reduce((a, b) => a + b.price * b.size, 0);
      const imbalancePct = bidSum + askSum > 0 ? (bidSum / (bidSum + askSum)) * 100 : 50;
      const result = {
        symbol: safeSym,
        bids,
        asks,
        imbalancePct: Number(imbalancePct.toFixed(2)),
        source: 'Binance Orderbook',
        isLive: true,
        fetchedAt: new Date().toISOString(),
      };
      marketCache.set(cacheKey, { data: result, expiresAt: Date.now() + 4000 });
      return result;
    }
  } catch {
    // Fallback derived from current ticker price
  }

  const tickersResp = await getLiveTickers();
  const mid = tickersResp.tickers.find((t) => t.symbol === safeSym)?.price || 96840;
  const step = mid > 1000 ? 5 : mid > 10 ? 0.1 : 0.001;
  const bids = Array.from({ length: 12 }, (_, i) => ({
    price: Number((mid - (i + 1) * step).toFixed(4)),
    size: Number((0.4 + ((i * 7) % 5) * 0.35).toFixed(4)),
  }));
  const asks = Array.from({ length: 12 }, (_, i) => ({
    price: Number((mid + (i + 1) * step).toFixed(4)),
    size: Number((0.35 + ((i * 5) % 4) * 0.32).toFixed(4)),
  }));
  return {
    symbol: safeSym,
    bids,
    asks,
    imbalancePct: 54.2,
    source: 'Derived Orderbook Snapshot',
    isLive: false,
    fetchedAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Express Application Setup
// ---------------------------------------------------------------------------
async function createApp() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Global security & cache headers for dynamic API
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  });

  // 1. Health & Exchange Status
  app.get('/api/health', async (_req, res) => {
    const fx = await getFxRates();
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      fxSource: fx.source,
      killSwitchActive: db.adminConfig.killSwitchActive,
    });
  });

  // 2. Market Data Endpoints (Free Public APIs)
  app.get('/api/market/tickers', async (_req, res) => {
    const [tickerData, fx] = await Promise.all([getLiveTickers(), getFxRates()]);
    res.json({ ...tickerData, fx });
  });

  app.get('/api/market/klines', async (req, res) => {
    const symbol = String(req.query.symbol || 'BTCUSDT').toUpperCase();
    const interval = String(req.query.interval || '1h');
    const limit = Number(req.query.limit || 120);
    const data = await getLiveKlines(symbol, interval, limit);
    res.json(data);
  });

  app.get('/api/market/orderbook', async (req, res) => {
    const symbol = String(req.query.symbol || 'BTCUSDT').toUpperCase();
    const data = await getLiveOrderbook(symbol);
    res.json(data);
  });

  app.get('/api/market/arbitrage', async (_req, res) => {
    const [tickerData, fx] = await Promise.all([getLiveTickers(), getFxRates()]);
    const upbitRates: Record<string, number> = {};
    let upbitLive = false;
    try {
      const upbitJson = (await fetchJsonWithTimeout(
        'https://api.upbit.com/v1/ticker?markets=KRW-BTC,KRW-ETH,KRW-SOL,KRW-XRP,KRW-ADA,KRW-DOGE',
        4000
      )) as Array<{ market: string; trade_price: number }>;
      if (Array.isArray(upbitJson)) {
        for (const item of upbitJson) {
          upbitRates[item.market.replace('KRW-', '')] = Number(item.trade_price);
        }
        upbitLive = true;
      }
    } catch {
      // If Upbit unreachable, estimate with real FX + regional spread reference
    }

    const pairs = ['BTC', 'ETH', 'SOL', 'XRP', 'ADA', 'DOGE'].map((coin) => {
      const globalTicker = tickerData.tickers.find((t) => t.base === coin);
      const binanceUsd = globalTicker?.price || 100;
      const krwPrice = upbitRates[coin] || Math.round(binanceUsd * fx.KRW * 1.012);
      const upbitUsd = krwPrice / fx.KRW;
      const spreadPct = ((upbitUsd - binanceUsd) / binanceUsd) * 100;
      const estFeePct = 0.22; // 0.05% Upbit + 0.1% Binance + network transfer avg
      const netPct = spreadPct - estFeePct;
      return {
        symbol: `${coin}/USDT`,
        coin,
        binanceUsd: Number(binanceUsd.toFixed(4)),
        upbitKrw: krwPrice,
        upbitUsd: Number(upbitUsd.toFixed(4)),
        spreadPct: Number(spreadPct.toFixed(3)),
        estFeePct,
        netPct: Number(netPct.toFixed(3)),
        upbitLive,
      };
    });

    res.json({
      pairs,
      fx,
      globalSource: tickerData.source,
      upbitLive,
      fetchedAt: new Date().toISOString(),
    });
  });

  // 3. Authentication Endpoints
  app.post('/api/auth/register', (req, res) => {
    const { email, password, displayName } = req.body as {
      email?: string;
      password?: string;
      displayName?: string;
    };
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');
    const cleanName = String(displayName || cleanEmail.split('@')[0] || 'Trader').trim();

    if (!cleanEmail || !cleanEmail.includes('@') || cleanPassword.length < 4) {
      res.status(400).json({ error: 'Valid email and password (min 4 chars) required' });
      return;
    }
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(cleanPassword, salt, 64).toString('hex');
    const user: UserRecord = {
      id: `usr_${crypto.randomBytes(6).toString('hex')}`,
      username: cleanEmail.split('@')[0],
      email: cleanEmail,
      displayName: cleanName,
      provider: 'email',
      role: 'user',
      passwordSalt: salt,
      passwordHash: hash,
      status: 'active',
      kycStatus: 'verified',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    db.users.push(user);
    db.wallets[user.id] = createInitialWallet();
    saveDb(db);

    const token = signToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      displayName: user.displayName,
      exp: Date.now() + 24 * 3600 * 1000,
    });
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        provider: user.provider,
        role: user.role,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { provider, email, password, handle } = req.body as {
      provider?: string;
      email?: string;
      password?: string;
      handle?: string;
    };
    const cleanProvider = String(provider || 'email').toLowerCase();

    if (cleanProvider === 'email') {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPassword = String(password || '');
      const found = db.users.find(
        (u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanEmail
      );
      if (found && found.passwordHash && found.passwordSalt) {
        const derived = crypto.scryptSync(cleanPassword, found.passwordSalt, 64);
        const target = Buffer.from(found.passwordHash, 'hex');
        if (derived.length !== target.length || !crypto.timingSafeEqual(derived, target)) {
          res.status(401).json({ error: 'Invalid email or password' });
          return;
        }
        if (found.status === 'suspended') {
          res.status(403).json({ error: 'Account suspended' });
          return;
        }
        found.lastLoginAt = new Date().toISOString();
        saveDb(db);
        const token = signToken({
          userId: found.id,
          username: found.username,
          role: found.role,
          displayName: found.displayName,
          exp: Date.now() + 24 * 3600 * 1000,
        });
        res.json({
          token,
          user: {
            id: found.id,
            username: found.username,
            email: found.email,
            displayName: found.displayName,
            provider: found.provider,
            role: found.role,
          },
        });
        return;
      }

      if (!cleanEmail || !cleanEmail.includes('@') || cleanPassword.length < 4) {
        res.status(401).json({ error: 'Invalid credentials or account not registered' });
        return;
      }
      // Auto-provision verified member email session if first time with valid format
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.scryptSync(cleanPassword, salt, 64).toString('hex');
      const created: UserRecord = {
        id: `usr_${crypto.randomBytes(6).toString('hex')}`,
        username: cleanEmail.split('@')[0],
        email: cleanEmail,
        displayName: cleanEmail.split('@')[0],
        provider: 'email',
        role: 'user',
        passwordSalt: salt,
        passwordHash: hash,
        status: 'active',
        kycStatus: 'verified',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      db.users.push(created);
      db.wallets[created.id] = createInitialWallet();
      saveDb(db);
      const token = signToken({
        userId: created.id,
        username: created.username,
        role: created.role,
        displayName: created.displayName,
        exp: Date.now() + 24 * 3600 * 1000,
      });
      res.json({
        token,
        user: {
          id: created.id,
          username: created.username,
          email: created.email,
          displayName: created.displayName,
          provider: created.provider,
          role: created.role,
        },
      });
      return;
    }

    // Social / Guest Mode session provisioning
    const allowedProviders = ['google', 'naver', 'kakao', 'telegram', 'instagram', 'x', 'wechat', 'guest'];
    if (!allowedProviders.includes(cleanProvider)) {
      res.status(400).json({ error: 'Unsupported login provider' });
      return;
    }

    const cleanHandle = String(handle || `${cleanProvider}_trader`).trim();
    const userId =
      cleanProvider === 'guest'
        ? `usr_guest_${crypto.randomBytes(4).toString('hex')}`
        : `usr_${cleanProvider}_${cleanHandle.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'member'}`;

    let user = db.users.find((u) => u.id === userId);
    if (!user) {
      user = {
        id: userId,
        username: cleanHandle,
        email: `${userId}@nexus.session`,
        displayName: cleanProvider === 'guest' ? 'Guest Trader' : `${cleanHandle} (${cleanProvider.toUpperCase()})`,
        provider: cleanProvider,
        role: 'user',
        status: 'active',
        kycStatus: cleanProvider === 'guest' ? 'pending' : 'verified',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      db.users.push(user);
      db.wallets[user.id] = createInitialWallet();
    } else {
      if (user.status === 'suspended') {
        res.status(403).json({ error: 'Account suspended' });
        return;
      }
      user.lastLoginAt = new Date().toISOString();
    }
    saveDb(db);

    const token = signToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      displayName: user.displayName,
      exp: Date.now() + 24 * 3600 * 1000,
    });
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        provider: user.provider,
        role: user.role,
      },
    });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const { username, password } = req.body as { username?: string; password?: string };
    const cleanId = String(username || '').trim();
    const cleanPass = String(password || '');
    if (cleanId !== DEFAULT_ADMIN_ID || !verifyAdminPassword(cleanPass)) {
      res.status(401).json({ error: 'Invalid administrator credentials' });
      return;
    }

    const adminUser = db.users.find((u) => u.role === 'superAdmin') || db.users[0];
    adminUser.lastLoginAt = new Date().toISOString();
    db.adminConfig.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      actor: adminUser.username,
      action: 'ADMIN_LOGIN',
      detail: 'SuperAdmin authenticated via console login.',
      createdAt: new Date().toISOString(),
    });
    saveDb(db);

    const token = signToken({
      userId: adminUser.id,
      username: adminUser.username,
      role: 'superAdmin',
      displayName: '최고 관리자',
      exp: Date.now() + 24 * 3600 * 1000,
    });
    res.json({
      token,
      user: {
        id: adminUser.id,
        username: adminUser.username,
        email: adminUser.email,
        displayName: '최고 관리자',
        provider: 'admin',
        role: 'superAdmin',
      },
    });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // 4. Workspace State, Orders, Bots, Backtests
  app.get('/api/workspace/state', requireAuth, (req: AuthedRequest, res) => {
    const uid = req.auth!.userId;
    if (!db.wallets[uid]) {
      db.wallets[uid] = createInitialWallet();
      saveDb(db);
    }
    res.json({
      wallet: db.wallets[uid],
      adminConfig: {
        killSwitchActive: db.adminConfig.killSwitchActive,
        maxOrderUsdt: db.adminConfig.maxOrderUsdt,
        maxDailyLossPct: db.adminConfig.maxDailyLossPct,
        paperTradingDefault: db.adminConfig.paperTradingDefault,
      },
    });
  });

  app.post('/api/orders', requireAuth, async (req: AuthedRequest, res) => {
    const uid = req.auth!.userId;
    if (!db.wallets[uid]) db.wallets[uid] = createInitialWallet();
    const wallet = db.wallets[uid];

    if (db.adminConfig.killSwitchActive) {
      res.status(403).json({ error: 'Kill Switch is active. All order execution is paused by Admin.' });
      return;
    }

    const { symbol, side, type, price, amount } = req.body as {
      symbol?: string;
      side?: 'BUY' | 'SELL';
      type?: 'MARKET' | 'LIMIT';
      price?: number;
      amount?: number;
    };

    const cleanSym = String(symbol || 'BTC/USDT').toUpperCase();
    const base = cleanSym.split('/')[0] || 'BTC';
    const cleanSide = side === 'SELL' ? 'SELL' : 'BUY';
    const cleanType = type === 'LIMIT' ? 'LIMIT' : 'MARKET';
    const cleanAmount = Number(amount || 0);
    let execPrice = Number(price || 0);

    if (cleanAmount <= 0) {
      res.status(400).json({ error: 'Order quantity must be positive' });
      return;
    }

    if (cleanType === 'MARKET' || execPrice <= 0) {
      const live = await getLiveTickers();
      const match = live.tickers.find((t) => t.base === base);
      execPrice = match?.price || execPrice || 96840;
    }

    const total = Number((execPrice * cleanAmount).toFixed(2));
    if (total > db.adminConfig.maxOrderUsdt) {
      res.status(400).json({ error: `Order exceeds max risk limit (${db.adminConfig.maxOrderUsdt} USDT)` });
      return;
    }

    const fee = Number((total * 0.001).toFixed(4));
    if (cleanSide === 'BUY') {
      const usdtBal = wallet.balances.USDT || 0;
      if (usdtBal < total + fee) {
        res.status(400).json({ error: 'Insufficient USDT paper balance' });
        return;
      }
      if (cleanType === 'MARKET') {
        wallet.balances.USDT = Number((usdtBal - total - fee).toFixed(4));
        wallet.balances[base] = Number(((wallet.balances[base] || 0) + cleanAmount).toFixed(6));
      } else {
        wallet.balances.USDT = Number((usdtBal - total).toFixed(4));
      }
    } else {
      const coinBal = wallet.balances[base] || 0;
      if (coinBal < cleanAmount) {
        res.status(400).json({ error: `Insufficient ${base} balance` });
        return;
      }
      if (cleanType === 'MARKET') {
        wallet.balances[base] = Number((coinBal - cleanAmount).toFixed(6));
        wallet.balances.USDT = Number(((wallet.balances.USDT || 0) + total - fee).toFixed(4));
      } else {
        wallet.balances[base] = Number((coinBal - cleanAmount).toFixed(6));
      }
    }

    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const now = new Date().toISOString();
    const status = cleanType === 'MARKET' ? 'FILLED' : 'OPEN';

    wallet.orders.unshift({
      id: orderId,
      symbol: cleanSym,
      side: cleanSide,
      type: cleanType,
      price: execPrice,
      amount: cleanAmount,
      total,
      status,
      createdAt: now,
    });

    if (status === 'FILLED') {
      wallet.trades.unshift({
        id: `TRD-${Math.floor(10000 + Math.random() * 90000)}`,
        orderId,
        symbol: cleanSym,
        side: cleanSide,
        price: execPrice,
        amount: cleanAmount,
        fee,
        total,
        executedAt: now,
      });
      wallet.ledger.unshift({
        id: `LDG-${Date.now()}`,
        txHash: `0x${crypto.randomBytes(4).toString('hex')}...${crypto.randomBytes(2).toString('hex')}`,
        asset: cleanSide === 'BUY' ? base : 'USDT',
        change: cleanSide === 'BUY' ? cleanAmount : Number((total - fee).toFixed(2)),
        balanceAfter: cleanSide === 'BUY' ? wallet.balances[base] : wallet.balances.USDT,
        reason: `SPOT_${cleanSide}_FILL`,
        createdAt: now,
      });
    }

    saveDb(db);
    res.json({ wallet });
  });

  app.post('/api/orders/:orderId/cancel', requireAuth, (req: AuthedRequest, res) => {
    const uid = req.auth!.userId;
    const wallet = db.wallets[uid];
    if (!wallet) {
      res.status(404).json({ error: 'Wallet not found' });
      return;
    }
    const order = wallet.orders.find((o) => o.id === req.params.orderId);
    if (!order || order.status !== 'OPEN') {
      res.status(400).json({ error: 'Order cannot be cancelled' });
      return;
    }
    order.status = 'CANCELLED';
    const base = order.symbol.split('/')[0];
    if (order.side === 'BUY') {
      wallet.balances.USDT = Number(((wallet.balances.USDT || 0) + order.total).toFixed(4));
    } else {
      wallet.balances[base] = Number(((wallet.balances[base] || 0) + order.amount).toFixed(6));
    }
    saveDb(db);
    res.json({ wallet });
  });

  app.post('/api/wallet/transfer', requireAuth, (req: AuthedRequest, res) => {
    const uid = req.auth!.userId;
    const wallet = db.wallets[uid];
    if (!wallet) {
      res.status(404).json({ error: 'Wallet not found' });
      return;
    }
    const { action, asset, amount } = req.body as {
      action?: 'DEPOSIT' | 'WITHDRAW' | 'RESET';
      asset?: string;
      amount?: number;
    };
    if (action === 'RESET') {
      db.wallets[uid] = createInitialWallet();
      saveDb(db);
      res.json({ wallet: db.wallets[uid] });
      return;
    }
    const cleanAsset = String(asset || 'USDT').toUpperCase();
    const cleanAmt = Number(amount || 0);
    if (cleanAmt <= 0) {
      res.status(400).json({ error: 'Amount must be greater than zero' });
      return;
    }
    if (action === 'WITHDRAW') {
      if ((wallet.balances[cleanAsset] || 0) < cleanAmt) {
        res.status(400).json({ error: 'Insufficient balance' });
        return;
      }
      wallet.balances[cleanAsset] = Number(((wallet.balances[cleanAsset] || 0) - cleanAmt).toFixed(6));
    } else {
      wallet.balances[cleanAsset] = Number(((wallet.balances[cleanAsset] || 0) + cleanAmt).toFixed(6));
    }
    wallet.ledger.unshift({
      id: `LDG-${Date.now()}`,
      txHash: `0x${crypto.randomBytes(6).toString('hex')}`,
      asset: cleanAsset,
      change: action === 'WITHDRAW' ? -cleanAmt : cleanAmt,
      balanceAfter: wallet.balances[cleanAsset],
      reason: action === 'WITHDRAW' ? 'PAPER_WITHDRAWAL' : 'PAPER_DEPOSIT',
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({ wallet });
  });

  app.post('/api/bots', requireAuth, (req: AuthedRequest, res) => {
    const uid = req.auth!.userId;
    const wallet = db.wallets[uid];
    if (!wallet) {
      res.status(404).json({ error: 'Wallet not found' });
      return;
    }
    const { name, symbol, strategyType, buyCondition, sellCondition, stopLossPct, takeProfitPct, allocationUsdt } =
      req.body as Record<string, unknown>;
    const bot = {
      id: `BOT-${Math.floor(100 + Math.random() * 900)}`,
      name: String(name || 'Custom AI Strategy Bot'),
      symbol: String(symbol || 'BTC/USDT'),
      strategyType: String(strategyType || 'NL Strategy'),
      buyCondition: String(buyCondition || 'RSI(14) <= 30'),
      sellCondition: String(sellCondition || 'TakeProfit +5%'),
      stopLossPct: Number(stopLossPct || 3),
      takeProfitPct: Number(takeProfitPct || 5),
      allocationUsdt: Number(allocationUsdt || 5000),
      status: db.adminConfig.killSwitchActive ? ('PAUSED' as const) : ('RUNNING' as const),
      pnlUsdt: 0,
      pnlPct: 0,
      tradesCount: 0,
      createdAt: new Date().toISOString(),
    };
    wallet.bots.unshift(bot);
    saveDb(db);
    res.json({ wallet, bot });
  });

  app.post('/api/bots/:botId/toggle', requireAuth, (req: AuthedRequest, res) => {
    const uid = req.auth!.userId;
    const wallet = db.wallets[uid];
    if (!wallet) {
      res.status(404).json({ error: 'Wallet not found' });
      return;
    }
    const bot = wallet.bots.find((b) => b.id === req.params.botId);
    if (!bot) {
      res.status(404).json({ error: 'Bot not found' });
      return;
    }
    if (db.adminConfig.killSwitchActive && bot.status !== 'RUNNING') {
      res.status(403).json({ error: 'Kill Switch active' });
      return;
    }
    bot.status = bot.status === 'RUNNING' ? 'PAUSED' : 'RUNNING';
    saveDb(db);
    res.json({ wallet });
  });

  app.post('/api/backtest/run', requireAuth, async (req: AuthedRequest, res) => {
    const uid = req.auth!.userId;
    const wallet = db.wallets[uid];
    if (!wallet) {
      res.status(404).json({ error: 'Wallet not found' });
      return;
    }
    const { symbol, interval, rsiBuy, rsiSell, stopLossPct, strategyName } = req.body as {
      symbol?: string;
      interval?: string;
      rsiBuy?: number;
      rsiSell?: number;
      stopLossPct?: number;
      strategyName?: string;
    };
    const cleanSym = String(symbol || 'BTCUSDT').replace('/', '').toUpperCase();
    const klineResp = await getLiveKlines(cleanSym, interval || '1h', 160);
    const candles = klineResp.candles;

    const buyThresh = Number(rsiBuy || 35);
    const sellThresh = Number(rsiSell || 65);
    const slPct = Number(stopLossPct || 3) / 100;
    const feeRate = 0.001;

    let equity = 10000;
    let peak = equity;
    let maxDd = 0;
    let positionEntry: number | null = null;
    let wins = 0;
    let losses = 0;
    const equityCurve: Array<{ time: number; equity: number }> = [];

    for (let i = 15; i < candles.length; i++) {
      let gains = 0;
      let lossSum = 0;
      for (let j = i - 13; j <= i; j++) {
        const d = candles[j].close - candles[j - 1].close;
        if (d >= 0) gains += d;
        else lossSum -= d;
      }
      const rsi = lossSum === 0 ? 100 : 100 - 100 / (1 + gains / lossSum);
      const price = candles[i].close;

      if (positionEntry === null && rsi <= buyThresh) {
        positionEntry = price;
        equity *= 1 - feeRate;
      } else if (positionEntry !== null) {
        const ret = (price - positionEntry) / positionEntry;
        if (ret <= -slPct || rsi >= sellThresh || i === candles.length - 1) {
          equity *= (1 + ret) * (1 - feeRate);
          if (ret > 0) wins++;
          else losses++;
          positionEntry = null;
        }
      }

      if (equity > peak) peak = equity;
      const dd = ((equity - peak) / peak) * 100;
      if (dd < maxDd) maxDd = dd;
      equityCurve.push({ time: candles[i].time, equity: Number(equity.toFixed(2)) });
    }

    const totalTrades = wins + losses;
    const returnPct = Number((((equity - 10000) / 10000) * 100).toFixed(2));
    const winRatePct = totalTrades > 0 ? Number(((wins / totalTrades) * 100).toFixed(1)) : 50;
    const sharpeRatio = Number((returnPct / Math.max(2, Math.abs(maxDd))).toFixed(2));

    const record = {
      id: `BT-${Math.floor(1000 + Math.random() * 9000)}`,
      symbol: cleanSym,
      interval: interval || '1h',
      strategyName: strategyName || `RSI(${buyThresh}/${sellThresh}) SL ${stopLossPct || 3}%`,
      returnPct,
      maxDrawdownPct: Number(maxDd.toFixed(2)),
      winRatePct,
      sharpeRatio,
      tradesCount: totalTrades,
      createdAt: new Date().toISOString(),
    };
    wallet.backtests.unshift(record);
    saveDb(db);

    res.json({
      backtest: record,
      equityCurve,
      candleSource: klineResp.source,
      wallet,
    });
  });

  // 5. Community Endpoints
  app.get('/api/community', (_req, res) => {
    res.json({ posts: db.community });
  });

  app.post('/api/community', requireAuth, (req: AuthedRequest, res) => {
    const { category, title, content, lang } = req.body as {
      category?: 'strategy' | 'market' | 'qna' | 'arbitrage';
      title?: string;
      content?: string;
      lang?: 'ko' | 'en' | 'zh' | 'ja';
    };
    const cleanTitle = String(title || '').trim();
    const cleanContent = String(content || '').trim();
    if (!cleanTitle || !cleanContent) {
      res.status(400).json({ error: 'Title and content required' });
      return;
    }
    const post: CommunityPost = {
      id: `POST-${Date.now()}`,
      authorId: req.auth!.userId,
      authorName: req.auth!.displayName,
      authorRole: req.auth!.role === 'superAdmin' ? 'ADMIN' : 'TRADER',
      category: category || 'strategy',
      title: { ko: cleanTitle, en: cleanTitle, zh: cleanTitle, ja: cleanTitle },
      content: { ko: cleanContent, en: cleanContent, zh: cleanContent, ja: cleanContent },
      likes: 0,
      likedBy: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };
    void lang;
    db.community.unshift(post);
    saveDb(db);
    res.json({ post, posts: db.community });
  });

  app.post('/api/community/:postId/like', requireAuth, (req: AuthedRequest, res) => {
    const post = db.community.find((p) => p.id === req.params.postId);
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    const uid = req.auth!.userId;
    if (post.likedBy.includes(uid)) {
      post.likedBy = post.likedBy.filter((x) => x !== uid);
      post.likes = Math.max(0, post.likes - 1);
    } else {
      post.likedBy.push(uid);
      post.likes += 1;
    }
    saveDb(db);
    res.json({ posts: db.community });
  });

  app.post('/api/community/:postId/comment', requireAuth, (req: AuthedRequest, res) => {
    const post = db.community.find((p) => p.id === req.params.postId);
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    const text = String(req.body?.text || '').trim();
    if (!text) {
      res.status(400).json({ error: 'Comment text required' });
      return;
    }
    post.comments.push({
      id: `CMT-${Date.now()}`,
      authorName: req.auth!.displayName,
      text,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({ posts: db.community });
  });

  // 6. Support Chat Endpoints (User <-> Admin Bidirectional)
  app.get('/api/chat', (req, res) => {
    const session = extractBearer(req);
    const requestedThread = String(req.query.threadUserId || '');
    if (session?.role === 'superAdmin') {
      res.json({ messages: db.chatMessages });
      return;
    }
    const threadId = session?.userId || requestedThread || 'guest_visitor';
    const filtered = db.chatMessages.filter((m) => m.threadUserId === threadId);
    res.json({ messages: filtered });
  });

  app.post('/api/chat', (req, res) => {
    const session = extractBearer(req);
    const {
      threadUserId,
      threadUserName,
      sender,
      text,
      sourceLang,
      attachmentType,
      attachmentName,
      attachmentDataUrl,
      audioDurationSec,
    } = req.body as Partial<ChatMessage>;

    const resolvedSender = sender === 'admin' && session?.role === 'superAdmin' ? 'admin' : 'user';
    const resolvedThreadId =
      resolvedSender === 'admin'
        ? String(threadUserId || 'guest_visitor')
        : session?.userId || String(threadUserId || 'guest_visitor');

    const msg: ChatMessage = {
      id: `MSG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      threadUserId: resolvedThreadId,
      threadUserName:
        resolvedSender === 'admin'
          ? String(threadUserName || 'Trader')
          : session?.displayName || String(threadUserName || 'Visitor'),
      sender: resolvedSender,
      senderName:
        resolvedSender === 'admin'
          ? '최고 관리자'
          : session?.displayName || String(threadUserName || 'Visitor'),
      text: String(text || '').slice(0, 2000),
      sourceLang: sourceLang || 'ko',
      attachmentType,
      attachmentName,
      attachmentDataUrl: attachmentDataUrl ? String(attachmentDataUrl).slice(0, 2_500_000) : undefined,
      audioDurationSec,
      createdAt: new Date().toISOString(),
    };
    db.chatMessages.push(msg);
    saveDb(db);
    res.json({ message: msg });
  });

  app.delete('/api/chat', (req, res) => {
    const session = extractBearer(req);
    const threadId = String(req.query.threadUserId || session?.userId || 'guest_visitor');
    if (session?.role === 'superAdmin' && req.query.all === 'true') {
      db.chatMessages = [];
    } else {
      db.chatMessages = db.chatMessages.filter((m) => m.threadUserId !== threadId);
    }
    saveDb(db);
    res.json({ ok: true });
  });

  // 7. Free Translation Helper Endpoint (Zero Paid Keys, Explicit 429 Handling)
  app.post('/api/translate', async (req, res) => {
    const { text, sourceLang, targetLang } = req.body as {
      text?: string;
      sourceLang?: string;
      targetLang?: string;
    };
    const cleanText = String(text || '').trim();
    if (!cleanText || !targetLang || sourceLang === targetLang) {
      res.json({ translatedText: cleanText, engine: 'passthrough' });
      return;
    }
    try {
      const pair = `${sourceLang || 'auto'}|${targetLang}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const upstream = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText.slice(0, 450))}&langpair=${encodeURIComponent(pair)}`,
        { signal: controller.signal, headers: { Accept: 'application/json' } }
      );
      clearTimeout(timer);
      if (upstream.status === 429) {
        res.status(429).json({
          translatedText: '',
          error: 'Free translation rate limit reached (429). Please retry shortly.',
          engine: 'rate-limited-429',
        });
        return;
      }
      if (upstream.ok) {
        const json = (await upstream.json()) as { responseData?: { translatedText?: string } };
        const out = json?.responseData?.translatedText;
        if (out && out.trim().length > 0 && !out.includes('MYMEMORY WARNING')) {
          res.json({ translatedText: out, engine: 'mymemory-free' });
          return;
        }
      }
    } catch {
      // Fallback handled on client dictionary
    }
    res.json({ translatedText: '', engine: 'local-dictionary-fallback' });
  });

  // 7b. P2P Escrow Offers & Service Reservations
  app.get('/api/p2p', (_req, res) => {
    res.json({ offers: db.p2pOffers });
  });

  app.post('/api/p2p/:offerId/request', requireAuth, (req: AuthedRequest, res) => {
    const offer = db.p2pOffers.find((o) => o.id === req.params.offerId);
    if (!offer) {
      res.status(404).json({ error: 'P2P offer not found' });
      return;
    }
    offer.status = 'ESCROW_REQUESTED';
    offer.requestedBy = req.auth!.displayName;
    offer.updatedAt = new Date().toISOString();
    saveDb(db);
    res.json({ offers: db.p2pOffers });
  });

  app.get('/api/reservations', requireAuth, (req: AuthedRequest, res) => {
    const list = db.reservations.filter((r) => r.userId === req.auth!.userId);
    res.json({ reservations: list });
  });

  app.post('/api/reservations', requireAuth, (req: AuthedRequest, res) => {
    const { cat, subIdx } = req.body as { cat?: string; subIdx?: number };
    const rec: ServiceReservation = {
      id: `RSV-${Date.now()}`,
      userId: req.auth!.userId,
      cat: String(cat || 'aiStrategy'),
      subIdx: Number(subIdx || 0),
      createdAt: new Date().toISOString(),
    };
    db.reservations.unshift(rec);
    saveDb(db);
    res.json({
      reservation: rec,
      reservations: db.reservations.filter((r) => r.userId === req.auth!.userId),
    });
  });

  // 8. Admin Console Endpoints (SuperAdmin Only)
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const safeUsers = db.users.map((u) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      displayName: u.displayName,
      provider: u.provider,
      role: u.role,
      status: u.status,
      kycStatus: u.kycStatus,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    }));
    const allBots = Object.entries(db.wallets).flatMap(([uid, w]) =>
      w.bots.map((b) => ({ ...b, ownerId: uid }))
    );
    const totalOrders = Object.values(db.wallets).reduce((acc, w) => acc + w.orders.length, 0);
    res.json({
      users: safeUsers,
      allBots,
      totalOrders,
      adminConfig: db.adminConfig,
      chatMessages: db.chatMessages,
    });
  });

  app.post('/api/admin/kill-switch', requireAdmin, (req: AuthedRequest, res) => {
    const active = Boolean(req.body?.active);
    db.adminConfig.killSwitchActive = active;
    if (active) {
      for (const wallet of Object.values(db.wallets)) {
        for (const bot of wallet.bots) {
          if (bot.status === 'RUNNING') bot.status = 'PAUSED';
        }
      }
    }
    db.adminConfig.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      actor: req.auth!.username,
      action: active ? 'KILL_SWITCH_ENGAGED' : 'KILL_SWITCH_RELEASED',
      detail: active ? 'All automated trading bots paused and new orders blocked.' : 'Trading resumed by administrator.',
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({ adminConfig: db.adminConfig });
  });

  app.post('/api/admin/risk-limits', requireAdmin, (req: AuthedRequest, res) => {
    const { maxOrderUsdt, maxDailyLossPct, paperTradingDefault, sanctionsScreeningEnabled } = req.body as Partial<AdminConfig>;
    if (typeof maxOrderUsdt === 'number' && maxOrderUsdt > 0) db.adminConfig.maxOrderUsdt = maxOrderUsdt;
    if (typeof maxDailyLossPct === 'number' && maxDailyLossPct > 0) db.adminConfig.maxDailyLossPct = maxDailyLossPct;
    if (typeof paperTradingDefault === 'boolean') db.adminConfig.paperTradingDefault = paperTradingDefault;
    if (typeof sanctionsScreeningEnabled === 'boolean') db.adminConfig.sanctionsScreeningEnabled = sanctionsScreeningEnabled;
    db.adminConfig.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      actor: req.auth!.username,
      action: 'RISK_POLICY_UPDATED',
      detail: `MaxOrder=${db.adminConfig.maxOrderUsdt} USDT, MaxLoss=${db.adminConfig.maxDailyLossPct}%`,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({ adminConfig: db.adminConfig });
  });

  app.post('/api/admin/users/:userId/status', requireAdmin, (req: AuthedRequest, res) => {
    const target = db.users.find((u) => u.id === req.params.userId);
    if (!target || target.role === 'superAdmin') {
      res.status(400).json({ error: 'Cannot modify target user' });
      return;
    }
    const nextStatus = req.body?.status === 'suspended' ? 'suspended' : 'active';
    target.status = nextStatus;
    db.adminConfig.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      actor: req.auth!.username,
      action: 'USER_STATUS_CHANGE',
      detail: `User ${target.username} set to ${nextStatus}`,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/cache-purge', requireAdmin, (req: AuthedRequest, res) => {
    marketCache.clear();
    db.adminConfig.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      actor: req.auth!.username,
      action: 'CACHE_PURGE',
      detail: 'Cleared edge & market data caches.',
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({ ok: true, clearedAt: new Date().toISOString() });
  });

  // Frontend Hosting: Vite Dev Middleware or Static Production Build
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
      })
    );
    app.use(express.static(distDir, { maxAge: '0' }));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CRYPTO NEXUS AI server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
