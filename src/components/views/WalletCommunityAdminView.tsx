import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowRightLeft,
  Shield,
  MessageSquare,
  Phone,
  ThumbsUp,
  Send,
  AlertOctagon,
  RefreshCw,
  Users,
  FileText,
  Plus,
} from 'lucide-react';
import type {
  AdminConfig,
  ChatMessage,
  CommunityPost,
  LangCode,
  MarketTicker,
  P2POffer,
  PaperWallet,
  UserSession,
} from '../../types/platform';
import { TRANSLATIONS } from '../../i18n/translations';
import { idbGet, idbSet } from '../../utils/indexedDbStore';

interface WalletDexP2PViewProps {
  lang: LangCode;
  token: string;
  tickers: MarketTicker[];
  wallet: PaperWallet;
  onWalletUpdate: (w: PaperWallet) => void;
}

export const WalletDexP2PView: React.FC<WalletDexP2PViewProps> = ({
  lang,
  token,
  tickers,
  wallet,
  onWalletUpdate,
}) => {
  const t = TRANSLATIONS[lang];
  const [swapInAsset, setSwapInAsset] = useState('USDT');
  const [swapOutAsset, setSwapOutAsset] = useState('ETH');
  const [swapAmount, setSwapAmount] = useState(1000);
  const [swapFeedback, setSwapFeedback] = useState('');
  const [p2pOffers, setP2pOffers] = useState<P2POffer[]>([]);
  const [p2pFeedback, setP2pFeedback] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadP2P() {
      const cached = await idbGet<P2POffer[]>('nexus_p2p_offers');
      if (!cancelled && cached && cached.length > 0) {
        setP2pOffers(cached);
      }
      try {
        const resp = await fetch('/api/p2p');
        if (!resp.ok) return;
        const json = (await resp.json()) as { offers?: P2POffer[] };
        if (!cancelled && Array.isArray(json.offers)) {
          setP2pOffers(json.offers);
          await idbSet('nexus_p2p_offers', json.offers);
        }
      } catch {
        // Retain IndexedDB snapshot on offline transition
      }
    }
    loadP2P();
    return () => {
      cancelled = true;
    };
  }, []);

  async function walletAction(action: 'DEPOSIT' | 'WITHDRAW' | 'RESET') {
    const resp = await fetch('/api/wallet/transfer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action,
        asset: 'USDT',
        amount: action === 'DEPOSIT' ? 10000 : 1000,
      }),
    });
    const json = (await resp.json()) as { wallet?: PaperWallet };
    if (resp.ok && json.wallet) onWalletUpdate(json.wallet);
  }

  const outTicker = tickers.find((tk) => tk.base === swapOutAsset);
  const outPrice = outTicker?.price || 3645;
  const estSwapOut = swapInAsset === 'USDT' ? (swapAmount / outPrice) * 0.997 : swapAmount * outPrice * 0.997;

  async function executeDexSim() {
    const resp = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        symbol: `${swapOutAsset}/USDT`,
        side: 'BUY',
        type: 'MARKET',
        amount: Number((swapAmount / outPrice).toFixed(4)),
      }),
    });
    const json = (await resp.json()) as { wallet?: PaperWallet; error?: string };
    if (resp.ok && json.wallet) {
      onWalletUpdate(json.wallet);
      setSwapFeedback(`DEX Swap OK: +${estSwapOut.toFixed(4)} ${swapOutAsset}`);
      setTimeout(() => setSwapFeedback(''), 3500);
    } else {
      setSwapFeedback(json.error || t.loginErrorGeneric);
    }
  }

  async function requestP2PEscrow(offer: P2POffer) {
    try {
      const resp = await fetch(`/api/p2p/${offer.id}/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const json = (await resp.json()) as { offers?: P2POffer[]; error?: string };
      if (resp.ok && Array.isArray(json.offers)) {
        setP2pOffers(json.offers);
        await idbSet('nexus_p2p_offers', json.offers);
        setP2pFeedback(`${offer.id} (${offer.pair}) · ${t.p2pRequestedLabel}`);
        setTimeout(() => setP2pFeedback(''), 3500);
      } else {
        setP2pFeedback(json.error || t.loginErrorGeneric);
      }
    } catch {
      setP2pFeedback(t.loginErrorGeneric);
    }
  }

  return (
    <div className="w-full max-w-none space-y-5">
      {/* Portfolio Balances & Controls */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-[#1A1D24] dark:text-white flex items-center gap-2">
            <Wallet className="w-6 h-6 text-orange-500" />
            <span>{t.walletTitle}</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => walletAction('DEPOSIT')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              {t.depositBtn}
            </button>
            <button
              type="button"
              onClick={() => walletAction('WITHDRAW')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
            >
              {t.withdrawBtn}
            </button>
            <button
              type="button"
              onClick={() => walletAction('RESET')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-rose-500 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer"
            >
              {t.resetPaperBtn}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(wallet.balances).map(([asset, qty]) => (
            <div
              key={asset}
              className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#DCE2EA] dark:border-[#2E3546]"
            >
              <div className="text-xs font-bold text-[#64748B]">{asset}</div>
              <div className="text-lg font-mono font-black text-[#1A1D24] dark:text-white mt-0.5">
                {qty.toLocaleString(undefined, { maximumFractionDigits: 4 })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DEX Swap + P2P Escrow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-4">
          <h3 className="text-lg font-extrabold text-[#1A1D24] dark:text-white flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-sky-500" />
            <span>{t.dexSwapTitle}</span>
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#64748B]">Pay Asset (USDT)</label>
              <input
                type="number"
                min={10}
                value={swapAmount}
                onChange={(e) => setSwapAmount(Number(e.target.value))}
                className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono font-bold text-sm text-[#1A1D24] dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#64748B]">Receive Token</label>
              <select
                value={swapOutAsset}
                onChange={(e) => {
                  setSwapInAsset('USDT');
                  setSwapOutAsset(e.target.value);
                }}
                className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-bold text-sm text-[#1A1D24] dark:text-white"
              >
                {['ETH', 'BTC', 'SOL', 'UNI', 'LINK'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] text-xs font-mono flex justify-between">
            <span>Est. Output (0.3% Pool Fee):</span>
            <strong className="text-emerald-500">
              {estSwapOut.toFixed(5)} {swapOutAsset}
            </strong>
          </div>
          <button
            type="button"
            onClick={executeDexSim}
            className="w-full min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
          >
            {t.dexSwapBtn}
          </button>
          {swapFeedback && <p className="text-xs font-bold text-emerald-500">{swapFeedback}</p>}
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-3">
          <h3 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">{t.p2pTitle}</h3>
          <div className="space-y-2.5">
            {p2pOffers.map((off) => (
              <div
                key={off.id}
                className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#DCE2EA] dark:border-[#2E3546] flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-sm text-[#1A1D24] dark:text-white">
                    {off.seller} · {off.pair}{' '}
                    <span
                      className={`text-xs font-mono ${
                        off.status === 'ESCROW_REQUESTED'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-[#64748B] dark:text-[#94A3B8]'
                      }`}
                    >
                      · {off.status === 'ESCROW_REQUESTED' ? t.p2pRequestedLabel : t.p2pOpenLabel}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-[#64748B]">
                    {off.price} | {off.limit} | {off.escrow}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => requestP2PEscrow(off)}
                  className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
                >
                  {t.p2pMatchBtn}
                </button>
              </div>
            ))}
          </div>
          {p2pFeedback && <p className="text-xs font-bold text-emerald-500">{p2pFeedback}</p>}
        </div>
      </div>

      {/* Double-Entry Ledger */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-3">
        <h3 className="text-lg font-extrabold text-[#1A1D24] dark:text-white">{t.ledgerTitle}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE2EA] dark:border-[#2E3546] text-[#64748B]">
                <th className="py-2 pr-4">TX Hash</th>
                <th className="py-2 pr-4">Asset</th>
                <th className="py-2 pr-4">Reason</th>
                <th className="py-2 pr-4 text-right">Delta</th>
                <th className="py-2 text-right">Balance After</th>
              </tr>
            </thead>
            <tbody>
              {wallet.ledger.slice(0, 12).map((entry) => (
                <tr key={entry.id} className="border-b border-[#EEF2F6] dark:border-[#242938]">
                  <td className="py-2 pr-4 font-mono text-xs text-[#64748B]">{entry.txHash}</td>
                  <td className="py-2 pr-4 font-bold">{entry.asset}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{entry.reason}</td>
                  <td
                    className={`py-2 pr-4 font-mono font-bold text-right ${
                      entry.change >= 0 ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {entry.change >= 0 ? '+' : ''}
                    {entry.change}
                  </td>
                  <td className="py-2 font-mono text-right">{entry.balanceAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface CommunityViewProps {
  lang: LangCode;
  token: string;
  onOpenInquiryChat: (topic: string) => void;
  onOpenVoiceCall: (targetName: string) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  lang,
  token,
  onOpenInquiryChat,
  onOpenVoiceCall,
}) => {
  const t = TRANSLATIONS[lang];
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'strategy' | 'market' | 'qna' | 'arbitrage'>('strategy');
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  async function loadPosts() {
    const resp = await fetch('/api/community');
    const json = (await resp.json()) as { posts?: CommunityPost[] };
    if (json.posts) setPosts(json.posts);
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    const resp = await fetch('/api/community', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ category, title, content, lang }),
    });
    const json = (await resp.json()) as { posts?: CommunityPost[] };
    if (resp.ok && json.posts) {
      setPosts(json.posts);
      setTitle('');
      setContent('');
      setShowNew(false);
    }
  }

  async function handleLike(postId: string) {
    const resp = await fetch(`/api/community/${postId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = (await resp.json()) as { posts?: CommunityPost[] };
    if (resp.ok && json.posts) setPosts(json.posts);
  }

  async function handleComment(postId: string) {
    const text = (commentMap[postId] || '').trim();
    if (!text) return;
    const resp = await fetch(`/api/community/${postId}/comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text }),
    });
    const json = (await resp.json()) as { posts?: CommunityPost[] };
    if (resp.ok && json.posts) {
      setPosts(json.posts);
      setCommentMap((prev) => ({ ...prev, [postId]: '' }));
    }
  }

  return (
    <div className="w-full max-w-none space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-[#1A1D24] dark:text-white">
          {t.communityTitle}
        </h2>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newPostBtn}</span>
        </button>
      </div>

      {showNew && (
        <form
          onSubmit={handlePublish}
          className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-orange-500/50 p-5 space-y-3"
        >
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'strategy' | 'market' | 'qna' | 'arbitrage')}
            className="min-h-[42px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm font-bold"
          >
            <option value="strategy">Strategy</option>
            <option value="market">Market</option>
            <option value="arbitrage">Arbitrage</option>
            <option value="qna">Q&A</option>
          </select>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.postTitlePlaceholder}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm font-bold text-[#1A1D24] dark:text-white"
          />
          <textarea
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.postContentPlaceholder}
            className="w-full p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm text-[#1A1D24] dark:text-white"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm cursor-pointer"
          >
            {t.publishPostBtn}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {posts.map((post) => (
          <article
            key={post.id}
            className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                <span className="font-bold text-[#1A1D24] dark:text-[#F1F5F9]">
                  {post.authorName} · {post.authorRole} · {post.category.toUpperCase()}
                </span>
                <span className="font-mono">{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 className="text-lg font-extrabold text-[#1A1D24] dark:text-white leading-snug">
                {post.title[lang] || post.title.ko}
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {post.content[lang] || post.content.ko}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#DCE2EA] dark:border-[#2E3546]">
              {/* Action Buttons: Like, Inquiry -> opens Left Chat, Call -> opens Left Chat Voice Call */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleLike(post.id)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#EEF2F6] dark:bg-[#14171F] text-xs font-bold text-[#1A1D24] dark:text-white flex items-center gap-1.5 cursor-pointer hover:border-orange-500"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-orange-500" />
                  <span>
                    {t.likeBtn} ({post.likes})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenInquiryChat(post.title[lang] || post.title.ko)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0ABAB5] hover:bg-[#089e9a] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{t.inquiryBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenVoiceCall(post.authorName)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{t.callBtn}</span>
                </button>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (
                <div className="space-y-1 text-xs bg-[#F8FAFC] dark:bg-[#14171F] p-2.5 rounded-xl">
                  {post.comments.map((c) => (
                    <div key={c.id} className="text-[#374151] dark:text-[#CBD5E1]">
                      <strong className="text-[#1A1D24] dark:text-white">{c.authorName}:</strong> {c.text}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentMap[post.id] || ''}
                  onChange={(e) => setCommentMap((p) => ({ ...p, [post.id]: e.target.value }))}
                  placeholder={t.commentPlaceholder}
                  className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-xs text-[#1A1D24] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => handleComment(post.id)}
                  className="min-h-[38px] px-3 rounded-lg bg-slate-900 dark:bg-orange-500 text-white text-xs font-bold cursor-pointer"
                >
                  {t.addCommentBtn}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

interface AdminConsoleViewProps {
  lang: LangCode;
  token: string;
  onAdminConfigSync: (cfg: AdminConfig) => void;
}

export const AdminConsoleView: React.FC<AdminConsoleViewProps> = ({
  lang,
  token,
  onAdminConfigSync,
}) => {
  const t = TRANSLATIONS[lang];
  const [tab, setTab] = useState<'users' | 'chat' | 'audit'>('users');
  const [users, setUsers] = useState<Array<UserSession & { status: string; kycStatus: string }>>([]);
  const [adminConfig, setAdminConfig] = useState<AdminConfig | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [maxOrderInput, setMaxOrderInput] = useState(500000);
  const [maxLossInput, setMaxLossInput] = useState(10);
  const [replyText, setReplyText] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState('');

  async function loadOverview() {
    const resp = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) return;
    const json = (await resp.json()) as {
      users: Array<UserSession & { status: string; kycStatus: string }>;
      adminConfig: AdminConfig;
      chatMessages: ChatMessage[];
    };
    setUsers(json.users);
    setAdminConfig(json.adminConfig);
    onAdminConfigSync(json.adminConfig);
    setMaxOrderInput(json.adminConfig.maxOrderUsdt);
    setMaxLossInput(json.adminConfig.maxDailyLossPct);
    setChatMessages(json.chatMessages);
    if (!selectedThreadId && json.chatMessages.length > 0) {
      setSelectedThreadId(json.chatMessages[0].threadUserId);
    }
  }

  useEffect(() => {
    loadOverview();
    const timer = setInterval(loadOverview, 5000);
    return () => clearInterval(timer);
  }, []);

  async function toggleKillSwitch() {
    if (!adminConfig) return;
    const resp = await fetch('/api/admin/kill-switch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active: !adminConfig.killSwitchActive }),
    });
    const json = (await resp.json()) as { adminConfig?: AdminConfig };
    if (resp.ok && json.adminConfig) {
      setAdminConfig(json.adminConfig);
      onAdminConfigSync(json.adminConfig);
    }
  }

  async function saveRiskLimits(e: React.FormEvent) {
    e.preventDefault();
    const resp = await fetch('/api/admin/risk-limits', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        maxOrderUsdt: maxOrderInput,
        maxDailyLossPct: maxLossInput,
      }),
    });
    const json = (await resp.json()) as { adminConfig?: AdminConfig };
    if (resp.ok && json.adminConfig) {
      setAdminConfig(json.adminConfig);
      onAdminConfigSync(json.adminConfig);
      setStatusNotice('Risk limits saved.');
      setTimeout(() => setStatusNotice(''), 2500);
    }
  }

  async function toggleUserStatus(userId: string, current: string) {
    await fetch(`/api/admin/users/${userId}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: current === 'active' ? 'suspended' : 'active' }),
    });
    loadOverview();
  }

  async function sendAdminReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyText.trim() || !selectedThreadId) return;
    await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        threadUserId: selectedThreadId,
        sender: 'admin',
        text: replyText.trim(),
        sourceLang: lang,
      }),
    });
    setReplyText('');
    loadOverview();
  }

  async function purgeCache() {
    await fetch('/api/admin/cache-purge', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    setStatusNotice('Edge & market caches cleared.');
    setTimeout(() => setStatusNotice(''), 2500);
    loadOverview();
  }

  const threadIds = Array.from(new Set(chatMessages.map((m) => m.threadUserId)));
  const activeThreadMessages = chatMessages.filter((m) => m.threadUserId === selectedThreadId);

  return (
    <div className="w-full max-w-none space-y-5">
      {/* Top Kill Switch & Risk Policy Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#1B1F2A] border border-rose-500/40 p-5 space-y-3">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-extrabold text-lg">
            <AlertOctagon className="w-6 h-6 shrink-0" />
            <span>{t.adminKillSwitchTitle}</span>
          </div>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">{t.adminKillSwitchDesc}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={toggleKillSwitch}
              className={`min-h-[46px] px-5 py-2.5 rounded-xl font-extrabold text-sm text-white cursor-pointer ${
                adminConfig?.killSwitchActive
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {adminConfig?.killSwitchActive ? t.adminKillRelease : t.adminKillEngage}
            </button>
            <button
              type="button"
              onClick={purgeCache}
              className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#3A4256] text-sm font-bold text-[#1A1D24] dark:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t.adminPurgeCache}</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={saveRiskLimits}
          className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#1A1D24] dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-orange-500" />
              <span>{t.adminConsoleTitle}</span>
            </h2>
            {statusNotice && <span className="text-xs font-bold text-emerald-500">{statusNotice}</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="text-xs font-bold text-[#64748B]">Max Order (USDT)</label>
              <input
                type="number"
                value={maxOrderInput}
                onChange={(e) => setMaxOrderInput(Number(e.target.value))}
                className="w-full min-h-[42px] mt-1 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono text-sm font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#64748B]">Max Daily Loss (%)</label>
              <input
                type="number"
                value={maxLossInput}
                onChange={(e) => setMaxLossInput(Number(e.target.value))}
                className="w-full min-h-[42px] mt-1 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] font-mono text-sm font-bold"
              />
            </div>
            <button
              type="submit"
              className="min-h-[42px] px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold cursor-pointer"
            >
              {t.adminRiskSave}
            </button>
          </div>
        </form>
      </div>

      {/* Sub-Tabs */}
      <div className="rounded-2xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] p-5 space-y-4">
        <div className="flex flex-wrap gap-2 border-b border-[#DCE2EA] dark:border-[#2E3546] pb-3">
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer ${
              tab === 'users'
                ? 'bg-orange-500 text-white'
                : 'bg-[#EEF2F6] dark:bg-[#14171F] text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t.adminUsersTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer ${
              tab === 'chat'
                ? 'bg-orange-500 text-white'
                : 'bg-[#EEF2F6] dark:bg-[#14171F] text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>{t.adminChatDeskTab} ({threadIds.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer ${
              tab === 'audit'
                ? 'bg-orange-500 text-white'
                : 'bg-[#EEF2F6] dark:bg-[#14171F] text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.adminAuditTab}</span>
          </button>
        </div>

        {tab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#DCE2EA] dark:border-[#2E3546] text-[#64748B]">
                  <th className="py-2 pr-4">User</th>
                  <th className="py-2 pr-4">Provider</th>
                  <th className="py-2 pr-4">KYC / OpenSanctions</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-[#EEF2F6] dark:border-[#242938]">
                    <td className="py-2.5 pr-4 font-bold">
                      {u.displayName} <span className="text-xs font-mono text-[#64748B]">({u.username})</span>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs">{u.provider}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs text-emerald-500">{u.kycStatus}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs font-bold">{u.status}</td>
                    <td className="py-2.5 text-right">
                      {u.role !== 'superAdmin' && (
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(u.id, u.status)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold text-white cursor-pointer ${
                            u.status === 'active' ? 'bg-rose-600' : 'bg-emerald-600'
                          }`}
                        >
                          {u.status === 'active' ? t.adminSuspendBtn : t.adminActivateBtn}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 space-y-2 border-r border-[#DCE2EA] dark:border-[#2E3546] pr-3">
              {threadIds.map((tid) => {
                const last = chatMessages.filter((m) => m.threadUserId === tid).slice(-1)[0];
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setSelectedThreadId(tid)}
                    className={`w-full text-left p-3 rounded-xl border cursor-pointer ${
                      selectedThreadId === tid
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-[#DCE2EA] dark:border-[#2E3546] bg-[#F8FAFC] dark:bg-[#14171F]'
                    }`}
                  >
                    <div className="font-bold text-sm">{last?.threadUserName || tid}</div>
                    <div className="text-xs text-[#64748B] truncate mt-0.5">{last?.text}</div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 flex flex-col justify-between gap-3">
              <div className="max-h-72 overflow-y-auto space-y-2 p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F]">
                {activeThreadMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-2.5 rounded-xl text-sm max-w-[85%] ${
                      m.sender === 'admin'
                        ? 'ml-auto bg-orange-500 text-white'
                        : 'bg-white dark:bg-[#1E2330] text-[#1A1D24] dark:text-white border border-[#DCE2EA] dark:border-[#2E3546]'
                    }`}
                  >
                    <div className="text-xs font-bold opacity-80">{m.senderName}</div>
                    <div>{m.text}</div>
                  </div>
                ))}
              </div>

              <form onSubmit={sendAdminReply} className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={t.adminReplyPlaceholder}
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm text-[#1A1D24] dark:text-white"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.adminSendReplyBtn}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {(adminConfig?.auditLogs || []).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#DCE2EA] dark:border-[#2E3546] flex flex-wrap justify-between gap-2 text-xs font-mono"
              >
                <span>
                  <strong>[{log.action}]</strong> {log.detail} (by {log.actor})
                </span>
                <span className="text-[#64748B]">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
