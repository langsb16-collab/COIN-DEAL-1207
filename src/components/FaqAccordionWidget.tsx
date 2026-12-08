import React, { useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import type { LangCode } from '../types/platform';
import { FAQ_ITEMS } from '../i18n/faqData';
import { TRANSLATIONS } from '../i18n/translations';

interface FaqAccordionWidgetProps {
  lang: LangCode;
  bottomOffsetClass?: string;
}

export const FaqAccordionWidget: React.FC<FaqAccordionWidgetProps> = ({
  lang,
  bottomOffsetClass = 'bottom-4 sm:bottom-5',
}) => {
  const t = TRANSLATIONS[lang];
  const [isOpen, setIsOpen] = useState(false);
  const [openId, setOpenId] = useState<number | null>(1);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'platform' | 'trading' | 'ai' | 'security'>('all');

  const filtered = FAQ_ITEMS.filter((item) => {
    const matchesCat = catFilter === 'all' || item.category === catFilter;
    const qText = item.q[lang].toLowerCase();
    const aText = item.a[lang].toLowerCase();
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || qText.includes(query) || aText.includes(query);
    return matchesCat && matchesSearch;
  });

  const catLabels: Record<'all' | 'platform' | 'trading' | 'ai' | 'security', Record<LangCode, string>> = {
    all: { ko: '전체 (30)', en: 'All (30)', zh: '全部 (30)', ja: 'すべて (30)' },
    platform: { ko: '플랫폼', en: 'Platform', zh: '平台', ja: 'プラットフォーム' },
    trading: { ko: '거래·백테스트', en: 'Trading', zh: '交易回测', ja: '取引・検証' },
    ai: { ko: 'AI 전략', en: 'AI Bots', zh: 'AI策略', ja: 'AI戦略' },
    security: { ko: '보안·채팅', en: 'Security', zh: '安全客服', ja: 'セキュリティ' },
  };

  return (
    <div className={`fixed right-3 sm:right-5 z-50 ${bottomOffsetClass}`}>
      {/* Bottom-Right Orange Square Robot Icon Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={t.faqTitle}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#FF7A1A] to-[#EA580C] hover:brightness-105 text-white shadow-xl shadow-orange-500/40 border-2 border-white/80 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        >
          {/* Crisp Square Robot Illustration SVG */}
          <svg
            viewBox="0 0 48 48"
            className="w-9 h-9 sm:w-10 sm:h-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <line x1="24" y1="5" x2="24" y2="11" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <circle cx="24" cy="4.5" r="2.5" fill="#FEF08A" />
            <rect x="9" y="11" width="30" height="24" rx="5" fill="white" fillOpacity="0.18" stroke="white" strokeWidth="2.8" />
            <rect x="14" y="18" width="6.5" height="6.5" rx="1.5" fill="white" />
            <rect x="27.5" y="18" width="6.5" height="6.5" rx="1.5" fill="white" />
            <rect x="17" y="28.5" width="14" height="2.8" rx="1.4" fill="#FEF08A" />
            <rect x="5" y="19" width="4" height="8" rx="1.5" fill="white" />
            <rect x="39" y="19" width="4" height="8" rx="1.5" fill="white" />
            <rect x="15" y="37" width="18" height="5" rx="2.5" fill="white" fillOpacity="0.9" />
          </svg>
        </button>
      )}

      {/* Slide-Down 30-Item FAQ Accordion Drawer */}
      {isOpen && (
        <div className="w-[calc(100vw-24px)] sm:w-[440px] h-[65vh] sm:h-[60vh] min-h-[460px] max-h-[680px] rounded-2xl bg-white dark:bg-[#1A1E29] border border-[#CBD5E1] dark:border-[#3A4256] shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="font-extrabold text-sm sm:text-base truncate">{t.faqTitle}</div>
              <div className="text-xs opacity-90 truncate">{t.faqSubtitle}</div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close"
              className="w-9 h-9 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search + Category Filter */}
          <div className="p-3 border-b border-[#DCE2EA] dark:border-[#2E3546] space-y-2.5 bg-[#F8FAFC] dark:bg-[#14171F] shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.faqSearchPlaceholder}
                className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white dark:bg-[#1B1F2A] border border-[#CBD5E1] dark:border-[#3A4256] text-xs sm:text-sm text-[#1A1D24] dark:text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['all', 'platform', 'trading', 'ai', 'security'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    catFilter === cat
                      ? 'bg-orange-500 text-white'
                      : 'bg-white dark:bg-[#1B1F2A] text-[#475569] dark:text-[#CBD5E1] border border-[#DCE2EA] dark:border-[#2E3546]'
                  }`}
                >
                  {catLabels[cat][lang]}
                </button>
              ))}
            </div>
          </div>

          {/* 30-Question Slide-Down Accordion List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-[#F4F6F9] dark:bg-[#131722]">
            {filtered.map((item) => {
              const expanded = openId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-white dark:bg-[#1B1F2A] border border-[#DCE2EA] dark:border-[#2E3546] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(expanded ? null : item.id)}
                    className="w-full px-3.5 py-3 text-left flex items-center justify-between gap-2 cursor-pointer hover:bg-[#F8FAFC] dark:hover:bg-[#222736]"
                  >
                    <span className="text-sm font-bold text-[#1A1D24] dark:text-[#F1F5F9] leading-snug">
                      {item.q[lang]}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-orange-500 shrink-0 transition-transform duration-200 ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="px-3.5 pb-3.5 pt-1 text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed border-t border-[#EEF2F6] dark:border-[#242938] animate-slide-down">
                      {item.a[lang]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
