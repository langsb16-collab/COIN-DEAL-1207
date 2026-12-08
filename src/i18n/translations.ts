import type { LangCode } from '../types/platform';

export const LANG_LABELS: Record<LangCode, string> = {
  ko: '한국어',
  en: 'English',
  zh: '中文',
  ja: '日本語',
};

export interface UiDictionary {
  brandName: string;
  brandTagline: string;
  dayMode: string;
  nightMode: string;
  languageLabel: string;
  logout: string;
  paperBadge: string;
  killSwitchBanner: string;

  // Login Screen
  loginHeroTitle: string;
  loginHeroSubtitle: string;
  loginTabMember: string;
  loginTabSignup: string;
  loginTabAdmin: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  displayNamePlaceholder: string;
  memberLoginBtn: string;
  signupBtn: string;
  socialLoginTitle: string;
  googleLogin: string;
  naverLogin: string;
  kakaoLogin: string;
  telegramLogin: string;
  instagramLogin: string;
  xLogin: string;
  wechatLogin: string;
  emailLoginBtn: string;
  guestLoginBtn: string;
  guestTrialBtn: string;
  adminLoginTitle: string;
  adminIdLabel: string;
  adminPassLabel: string;
  adminLoginBtn: string;
  adminHintText: string;
  loginErrorGeneric: string;
  adminSuperDisplay: string;

  // Navigation
  navDashboard: string;
  navMarkets: string;
  navSpot: string;
  navAiAnalysis: string;
  navAiBots: string;
  navQuant: string;
  navArbitrage: string;
  navWallet: string;
  navCommunity: string;
  navAdmin: string;

  // Dashboard
  kpiPortfolioValue: string;
  kpiActiveBots: string;
  kpiTopSignal: string;
  kpiArbitrageBest: string;
  liveFeedBadge: string;
  cachedFeedBadge: string;
  quickTradeAction: string;
  topMoversTitle: string;
  recentOrdersTitle: string;
  serviceReserveTitle: string;
  serviceReserveCategory: string;
  serviceReserveSub: string;
  serviceReserveConfirm: string;
  serviceReserveSaved: string;
  serviceCatOptions: {
    aiStrategy: string;
    quantConsult: string;
    arbNode: string;
    vipDesk: string;
  };
  serviceSubOptions: {
    aiStrategy: string[];
    quantConsult: string[];
    arbNode: string[];
    vipDesk: string[];
  };

  // Markets
  marketSearchPlaceholder: string;
  marketHeatmapTitle: string;
  marketTableTitle: string;
  colPair: string;
  colPrice: string;
  colChange24h: string;
  colHigh24h: string;
  colLow24h: string;
  colVolume24h: string;
  colAction: string;
  tradeNowBtn: string;

  // Spot Trading
  orderbookTitle: string;
  orderbookImbalance: string;
  bidSide: string;
  askSide: string;
  buyAction: string;
  sellAction: string;
  orderTypeMarket: string;
  orderTypeLimit: string;
  priceLabel: string;
  amountLabel: string;
  totalLabel: string;
  availableBalance: string;
  submitBuyBtn: string;
  submitSellBtn: string;
  openOrdersTab: string;
  tradeHistoryTab: string;
  cancelBtn: string;
  orderSuccessMsg: string;

  // AI Market Radar
  aiRadarTitle: string;
  aiRadarSubtitle: string;
  agentMarketLabel: string;
  agentTechLabel: string;
  agentOrderbookLabel: string;
  agentRiskLabel: string;
  debateBullTitle: string;
  debateBearTitle: string;
  debateRiskTitle: string;
  dataBasisLabel: string;
  confidenceLabel: string;

  // AI Auto-Trading
  nlStrategyTitle: string;
  nlStrategyPlaceholder: string;
  nlParseBtn: string;
  nlDeployBotBtn: string;
  nlPreset1: string;
  nlPreset2: string;
  activeBotsTitle: string;
  botStatusRunning: string;
  botStatusPaused: string;
  pauseBot: string;
  resumeBot: string;
  strategyMarketTitle: string;
  cloneStrategyBtn: string;

  // Quant Backtest
  quantTitle: string;
  quantSubtitle: string;
  runBacktestBtn: string;
  rsiBuyLabel: string;
  rsiSellLabel: string;
  stopLossLabel: string;
  cumReturnLabel: string;
  maxDrawdownLabel: string;
  winRateLabel: string;
  sharpeLabel: string;
  backtestHistoryTitle: string;

  // Arbitrage
  arbTitle: string;
  arbSubtitle: string;
  arbAmountLabel: string;
  arbBinancePrice: string;
  arbUpbitPrice: string;
  arbSpreadPct: string;
  arbEstProfit: string;
  arbDisclaimer: string;

  // Wallet & DEX & P2P
  walletTitle: string;
  depositBtn: string;
  withdrawBtn: string;
  resetPaperBtn: string;
  ledgerTitle: string;
  dexSwapTitle: string;
  dexSwapBtn: string;
  p2pTitle: string;
  p2pMatchBtn: string;
  p2pRequestedLabel: string;
  p2pOpenLabel: string;

  // Community
  communityTitle: string;
  newPostBtn: string;
  postTitlePlaceholder: string;
  postContentPlaceholder: string;
  publishPostBtn: string;
  inquiryBtn: string;
  callBtn: string;
  likeBtn: string;
  commentPlaceholder: string;
  addCommentBtn: string;

  // Admin Console
  adminConsoleTitle: string;
  adminKillSwitchTitle: string;
  adminKillSwitchDesc: string;
  adminKillEngage: string;
  adminKillRelease: string;
  adminRiskSave: string;
  adminUsersTab: string;
  adminChatDeskTab: string;
  adminAuditTab: string;
  adminPurgeCache: string;
  adminSuspendBtn: string;
  adminActivateBtn: string;
  adminReplyPlaceholder: string;
  adminSendReplyBtn: string;

  // Floating Support Chat & Voice/Video Call
  chatTitle: string;
  chatWelcome: string;
  chatPlaceholder: string;
  chatSendBtn: string;
  chatAutoTranslate: string;
  chatTranslateTarget: string;
  chatVoiceCall: string;
  chatVideoCall: string;
  chatPhotoUpload: string;
  chatFileUpload: string;
  chatRecord30s: string;
  chatRecordingStop: string;
  chatClearHistory: string;
  chatClearedNotice: string;
  chatAdminBadge: string;
  chatSpeakBtn: string;
  chatRateLimit429: string;
  callConnecting: string;
  callActive: string;
  callMute: string;
  callSpeaker: string;
  callEnd: string;
  callMicFallback: string;

  // Floating FAQ
  faqTitle: string;
  faqSubtitle: string;
  faqSearchPlaceholder: string;
  faqCountLabel: string;
}

export const TRANSLATIONS: Record<LangCode, UiDictionary> = {
  ko: {
    brandName: 'CRYPTO NEXUS AI',
    brandTagline: '글로벌 멀티 거래소 통합 트레이딩 & 퀀트 AI 터미널',
    dayMode: '주간',
    nightMode: '야간',
    languageLabel: '언어',
    logout: '로그아웃',
    paperBadge: '모의투자 안전모드',
    killSwitchBanner: '관리자 긴급 정지(Kill Switch)가 활성화되어 신규 주문 및 봇 실행이 일시 중단되었습니다.',

    loginHeroTitle: '글로벌 암호화폐 통합 AI 트레이딩 플랫폼',
    loginHeroSubtitle: '실시간 멀티 거래소 시세, TradingView 캔들 차트, TA-Lib 기술적 지표, 퀀트 백테스트 및 다국어 자동번역 지원까지 하나로 연결합니다.',
    loginTabMember: '회원 로그인',
    loginTabSignup: '회원가입',
    loginTabAdmin: '최고 관리자',
    emailPlaceholder: '이메일 또는 아이디 입력',
    passwordPlaceholder: '비밀번호 입력 (4자 이상)',
    displayNamePlaceholder: '표시 이름 (예: 김퀀트)',
    memberLoginBtn: '이메일 로그인',
    signupBtn: '회원가입 완료 및 시작',
    socialLoginTitle: '간편 소셜 · 메신저 · 게스트 로그인',
    googleLogin: 'Google 로그인',
    naverLogin: '네이버 로그인',
    kakaoLogin: '카카오 로그인',
    telegramLogin: 'Telegram 로그인',
    instagramLogin: 'Instagram 로그인',
    xLogin: 'X 로그인',
    wechatLogin: '위쳇 계정으로 로그인',
    emailLoginBtn: '이메일 로그인',
    guestLoginBtn: '게스트 로그인',
    guestTrialBtn: '게스트 체험모드 접속',
    adminLoginTitle: '관리자 전용 보안 로그인',
    adminIdLabel: '관리자 아이디',
    adminPassLabel: '관리자 비밀번호',
    adminLoginBtn: '최고 관리자 접속',
    adminHintText: '최고 관리자 인증 후 회원·거래·위험통제·실시간 상담 관제가 가능합니다.',
    loginErrorGeneric: '로그인 정보를 다시 확인해 주세요.',
    adminSuperDisplay: '최고 관리자',

    navDashboard: '통합 대시보드',
    navMarkets: '글로벌 마켓',
    navSpot: '현물 거래',
    navAiAnalysis: 'AI 시장 분석',
    navAiBots: 'AI 자동매매',
    navQuant: '퀀트 연구소',
    navArbitrage: '차익거래',
    navWallet: '자산·지갑·DEX',
    navCommunity: '커뮤니티',
    navAdmin: '관리자 관제',

    kpiPortfolioValue: '모의투자 총 평가자산',
    kpiActiveBots: '가동 중인 AI 전략봇',
    kpiTopSignal: '실시간 기술적 시그널',
    kpiArbitrageBest: '최대 거래소 가격차',
    liveFeedBadge: '실시간 무료 공개 API 연동',
    cachedFeedBadge: '오프라인 캐시 스냅샷',
    quickTradeAction: '바로 현물거래',
    topMoversTitle: '글로벌 주요 코인 실시간 시세',
    recentOrdersTitle: '최근 주문 및 체결 현황',
    serviceReserveTitle: '맞춤형 트레이딩·퀀트 서비스 예약',
    serviceReserveCategory: '서비스 분야 선택',
    serviceReserveSub: '세부 프로그램 선택',
    serviceReserveConfirm: '예약 신청 저장',
    serviceReserveSaved: '예약이 계정에 저장되었습니다.',
    serviceCatOptions: {
      aiStrategy: 'AI 자동매매 전략 세팅',
      quantConsult: '퀀트 백테스트 검증',
      arbNode: '글로벌 차익거래 분석',
      vipDesk: '기관·전담 리스크 관제',
    },
    serviceSubOptions: {
      aiStrategy: ['FreqAI RSI 역추세 봇 구축', 'EMA 골든크로스 추세추종', '볼린저밴드 변동성 돌파'],
      quantConsult: ['과거 1년 데이터 과최적화 점검', '샤프지수·최대낙폭 스트레스 테스트', '멀티 코인 포트폴리오 리밸런싱'],
      arbNode: ['업비트-바이낸스 김프 실시간 알림', '수수료·송금비용 차감 순수익 계산', '유동성 호가 슬리피지 분석'],
      vipDesk: ['Kill Switch 위험 한도 정책 설정', '다중서명 콜드월렛 분리 보관 설계', 'AML/KYC 제재 스크리닝 연동'],
    },

    marketSearchPlaceholder: '코인 심볼 또는 이름 검색 (예: BTC, ETH, SOL)',
    marketHeatmapTitle: '실시간 마켓 히트맵',
    marketTableTitle: '글로벌 거래소 통합 시세표',
    colPair: '마켓 페어',
    colPrice: '현재가 (USDT)',
    colChange24h: '24시간 등락률',
    colHigh24h: '24H 고가',
    colLow24h: '24H 저가',
    colVolume24h: '24H 거래대금',
    colAction: '거래 실행',
    tradeNowBtn: '주문하기',

    orderbookTitle: '실시간 호가창 (Orderbook)',
    orderbookImbalance: '매수 잔량 우위',
    bidSide: '매수 호가',
    askSide: '매도 호가',
    buyAction: '매수',
    sellAction: '매도',
    orderTypeMarket: '시장가',
    orderTypeLimit: '지정가',
    priceLabel: '주문 가격 (USDT)',
    amountLabel: '주문 수량',
    totalLabel: '예상 주문총액 (USDT)',
    availableBalance: '주문 가능 잔고',
    submitBuyBtn: '매수 주문 실행',
    submitSellBtn: '매도 주문 실행',
    openOrdersTab: '미체결 주문',
    tradeHistoryTab: '체결 내역',
    cancelBtn: '취소',
    orderSuccessMsg: '주문이 정상 처리되어 원장에 기록되었습니다.',

    aiRadarTitle: 'AI 멀티에이전트 시장 레이더',
    aiRadarSubtitle: '실제 수집된 캔들 및 호가 데이터를 기반으로 TA-Lib 지표를 연산하여 객관적 근거를 제시합니다.',
    agentMarketLabel: '시장 추세 에이전트',
    agentTechLabel: 'TA-Lib 기술적 지표',
    agentOrderbookLabel: '호가 불균형 분석',
    agentRiskLabel: '변동성 위험등급',
    debateBullTitle: '상승 관점 (추세 에이전트)',
    debateBearTitle: '하락 관점 (역추세 에이전트)',
    debateRiskTitle: '위험관리 에이전트 권고',
    dataBasisLabel: '분석 근거 데이터',
    confidenceLabel: '지표 일치도',

    nlStrategyTitle: 'AI 자연어 자동매매 전략 제작소',
    nlStrategyPlaceholder: '예: 비트코인 RSI가 30 이하일 때 매수하고 손절 3%, 익절 6%로 모의투자 봇을 만들어줘',
    nlParseBtn: '자연어 조건 분석',
    nlDeployBotBtn: '전략 봇 생성 및 실행',
    nlPreset1: 'BTC RSI 30 이하 매수 · 손절 3% · 익절 6%',
    nlPreset2: 'ETH EMA20 상향돌파 매수 · 손절 2.5%',
    activeBotsTitle: '자동매매 봇 관제센터',
    botStatusRunning: '실행중',
    botStatusPaused: '일시정지',
    pauseBot: '일시정지',
    resumeBot: '재개',
    strategyMarketTitle: '검증 전략 마켓플레이스',
    cloneStrategyBtn: '내 봇으로 복제',

    quantTitle: '퀀트 연구소 · 실시간 캔들 백테스트',
    quantSubtitle: '실제 과거 캔들 데이터에 수수료(0.1%)와 손절 규칙을 반영하여 전략 성과를 검증합니다.',
    runBacktestBtn: '백테스트 실행',
    rsiBuyLabel: 'RSI 매수 기준',
    rsiSellLabel: 'RSI 매도 기준',
    stopLossLabel: '손절 기준 (%)',
    cumReturnLabel: '누적 수익률',
    maxDrawdownLabel: '최대 낙폭 (MDD)',
    winRateLabel: '승률',
    sharpeLabel: '샤프 지수',
    backtestHistoryTitle: '최근 백테스트 실행 기록',

    arbTitle: '실시간 글로벌 차익거래 분석기',
    arbSubtitle: '업비트 원화 시세와 바이낸스 USDT 시세를 실시간 환율로 환산하여 수수료 차감 후 순차익을 계산합니다.',
    arbAmountLabel: '시뮬레이션 투자금 (원)',
    arbBinancePrice: '바이낸스 (USD)',
    arbUpbitPrice: '업비트 (KRW / 환산 USD)',
    arbSpreadPct: '표면 가격차 (프리미엄)',
    arbEstProfit: '수수료 차감 예상 순차익',
    arbDisclaimer: '실제 체결 시 송금 지연, 출금 제한, 호가 슬리피지에 따라 수익이 달라질 수 있습니다.',

    walletTitle: '통합 디지털 자산 · 지갑 · DEX · P2P',
    depositBtn: '모의 입금 (+10,000 USDT)',
    withdrawBtn: '모의 출금 (-1,000 USDT)',
    resetPaperBtn: '모의계좌 초기화',
    ledgerTitle: '복식부기 거래 원장 (Double-Entry Ledger)',
    dexSwapTitle: 'Uniswap v3 스타일 DEX 토큰 스왑 견적',
    dexSwapBtn: '스왑 시뮬레이션 실행',
    p2pTitle: 'Bisq 스타일 P2P 에스크로 오더북',
    p2pMatchBtn: '에스크로 거래 요청',
    p2pRequestedLabel: '에스크로 요청됨',
    p2pOpenLabel: '거래 가능',

    communityTitle: '글로벌 트레이더 커뮤니티 & 전략 토론',
    newPostBtn: '새 게시글 작성',
    postTitlePlaceholder: '게시글 제목을 입력하세요',
    postContentPlaceholder: '트레이딩 전략, 시장 분석 또는 질문을 입력하세요',
    publishPostBtn: '게시글 등록',
    inquiryBtn: '문의',
    callBtn: '전화걸기',
    likeBtn: '추천',
    commentPlaceholder: '댓글을 입력하세요...',
    addCommentBtn: '등록',

    adminConsoleTitle: '최고 관리자 통합 관제 센터',
    adminKillSwitchTitle: '전역 자동매매 긴급 정지 (Kill Switch)',
    adminKillSwitchDesc: '활성화 시 모든 회원의 자동매매 봇이 일시 정지되며 신규 주문이 차단됩니다.',
    adminKillEngage: '긴급 정지 가동',
    adminKillRelease: '긴급 정지 해제',
    adminRiskSave: '리스크 정책 저장',
    adminUsersTab: '회원 및 KYC/제재 심사',
    adminChatDeskTab: '실시간 고객 상담 답변',
    adminAuditTab: '보안 감사 로그',
    adminPurgeCache: '마켓 캐시 초기화',
    adminSuspendBtn: '계정 정지',
    adminActivateBtn: '정상 전환',
    adminReplyPlaceholder: '사용자에게 전송할 관리자 답변 입력...',
    adminSendReplyBtn: '답변 전송',

    chatTitle: '실시간 글로벌 자동번역 고객지원',
    chatWelcome: '안녕하세요! CRYPTO NEXUS AI 실시간 고객지원입니다. 자동번역 채팅, 30초 음성 녹음, 음성/영상 통화를 바로 이용할 수 있습니다.',
    chatPlaceholder: '메시지를 입력하세요 (자동번역 지원)...',
    chatSendBtn: '전송',
    chatAutoTranslate: '실시간 자동번역',
    chatTranslateTarget: '번역 대상',
    chatVoiceCall: '음성 채팅',
    chatVideoCall: '영상 채팅',
    chatPhotoUpload: '사진 전송',
    chatFileUpload: '파일 전송',
    chatRecord30s: '30초 음성 녹음',
    chatRecordingStop: '녹음 완료 및 전송',
    chatClearHistory: '채팅 기록 삭제',
    chatClearedNotice: '채팅 기록이 삭제되었습니다.',
    chatAdminBadge: '최고 관리자',
    chatSpeakBtn: '음성 읽기',
    chatRateLimit429: '무료 번역 요청 제한(429) — 잠시 후 다시 시도해 주세요.',
    callConnecting: '보안 WebRTC 음성/영상 채널 연결 중...',
    callActive: '통화 연결됨 (실시간 마이크/오디오 활성)',
    callMute: '마이크 음소거',
    callSpeaker: '스피커',
    callEnd: '통화 종료',
    callMicFallback: '브라우저 마이크 권한이 없거나 제한되어 시뮬레이션 오디오 채널로 연결되었습니다.',

    faqTitle: '자주 묻는 질문 (FAQ 30선)',
    faqSubtitle: '플랫폼 핵심 기능, 무료 공개 API, 모의투자 및 보안 정책 안내',
    faqSearchPlaceholder: '질문 키워드 검색 (예: 차트, 백테스트, 보안, 수수료)',
    faqCountLabel: '총 30개 질문·답변',
  },

  en: {
    brandName: 'CRYPTO NEXUS AI',
    brandTagline: 'Global Multi-Exchange Trading & Quant Intelligence Terminal',
    dayMode: 'Day',
    nightMode: 'Night',
    languageLabel: 'Language',
    logout: 'Logout',
    paperBadge: 'Paper Trading Safe Mode',
    killSwitchBanner: 'Admin Kill Switch is active. New orders and automated bots are temporarily paused.',

    loginHeroTitle: 'Global AI Multi-Exchange Crypto Terminal',
    loginHeroSubtitle: 'Unifying live multi-exchange orderbooks, TradingView candlestick charts, TA-Lib technical indicators, quantitative backtesting, and live translated support.',
    loginTabMember: 'Member Sign In',
    loginTabSignup: 'Create Account',
    loginTabAdmin: 'Super Admin',
    emailPlaceholder: 'Enter email or username',
    passwordPlaceholder: 'Enter password (min 4 chars)',
    displayNamePlaceholder: 'Display Name (e.g. Alex Quant)',
    memberLoginBtn: 'Sign In with Email',
    signupBtn: 'Complete Sign Up & Enter',
    socialLoginTitle: 'Quick Social · Messenger · Guest Access',
    googleLogin: 'Sign in with Google',
    naverLogin: 'Sign in with Naver',
    kakaoLogin: 'Sign in with Kakao',
    telegramLogin: 'Sign in with Telegram',
    instagramLogin: 'Sign in with Instagram',
    xLogin: 'Sign in with X',
    wechatLogin: 'Sign in with WeChat',
    emailLoginBtn: 'Email Sign In',
    guestLoginBtn: 'Guest Sign In',
    guestTrialBtn: 'Enter Guest Trial Mode',
    adminLoginTitle: 'Restricted Administrator Console Login',
    adminIdLabel: 'Admin ID',
    adminPassLabel: 'Admin Password',
    adminLoginBtn: 'Authenticate Super Admin',
    adminHintText: 'Super Admin access enables user governance, kill-switch risk controls, and live support desk replies.',
    loginErrorGeneric: 'Please check your credentials and try again.',
    adminSuperDisplay: 'Super Admin',

    navDashboard: 'Dashboard',
    navMarkets: 'Global Markets',
    navSpot: 'Spot Trading',
    navAiAnalysis: 'AI Market Radar',
    navAiBots: 'AI Auto-Trading',
    navQuant: 'Quant Lab',
    navArbitrage: 'Arbitrage',
    navWallet: 'Assets & DEX',
    navCommunity: 'Community',
    navAdmin: 'Admin Console',

    kpiPortfolioValue: 'Paper Portfolio Equity',
    kpiActiveBots: 'Active Strategy Bots',
    kpiTopSignal: 'Live Technical Signal',
    kpiArbitrageBest: 'Top Exchange Spread',
    liveFeedBadge: 'Live Free Public API',
    cachedFeedBadge: 'Offline Snapshot Cache',
    quickTradeAction: 'Open Spot Trade',
    topMoversTitle: 'Global Real-Time Market Tickers',
    recentOrdersTitle: 'Recent Orders & Fills',
    serviceReserveTitle: 'Book Quant & Trading Workspace Service',
    serviceReserveCategory: 'Select Service Category',
    serviceReserveSub: 'Select Specific Program',
    serviceReserveConfirm: 'Confirm Reservation',
    serviceReserveSaved: 'Reservation saved to your account.',
    serviceCatOptions: {
      aiStrategy: 'AI Bot Strategy Setup',
      quantConsult: 'Quant Backtest Audit',
      arbNode: 'Global Arbitrage Desk',
      vipDesk: 'Institutional Risk Control',
    },
    serviceSubOptions: {
      aiStrategy: ['FreqAI RSI Mean Reversion Bot', 'EMA Golden Cross Trend Follower', 'Bollinger Band Volatility Breakout'],
      quantConsult: ['1-Year Overfitting & Walk-Forward Check', 'Sharpe & Max Drawdown Stress Test', 'Multi-Asset Portfolio Rebalancing'],
      arbNode: ['Upbit vs Binance Live Spread Alert', 'Fee & Transfer Cost Net Profit Model', 'Orderbook Slippage Depth Audit'],
      vipDesk: ['Kill Switch Risk Limit Policy Setup', 'Multi-Sig Cold Wallet Custody Flow', 'AML/KYC Sanctions Screening Integration'],
    },

    marketSearchPlaceholder: 'Search coin symbol or name (e.g. BTC, ETH, SOL)',
    marketHeatmapTitle: 'Real-Time Market Heatmap',
    marketTableTitle: 'Unified Global Exchange Market Board',
    colPair: 'Market Pair',
    colPrice: 'Last Price (USDT)',
    colChange24h: '24h Change',
    colHigh24h: '24h High',
    colLow24h: '24h Low',
    colVolume24h: '24h Volume',
    colAction: 'Action',
    tradeNowBtn: 'Trade',

    orderbookTitle: 'Live Orderbook',
    orderbookImbalance: 'Bid Depth Ratio',
    bidSide: 'Bids',
    askSide: 'Asks',
    buyAction: 'Buy',
    sellAction: 'Sell',
    orderTypeMarket: 'Market',
    orderTypeLimit: 'Limit',
    priceLabel: 'Order Price (USDT)',
    amountLabel: 'Quantity',
    totalLabel: 'Est. Total (USDT)',
    availableBalance: 'Available Balance',
    submitBuyBtn: 'Place Buy Order',
    submitSellBtn: 'Place Sell Order',
    openOrdersTab: 'Open Orders',
    tradeHistoryTab: 'Trade Fills',
    cancelBtn: 'Cancel',
    orderSuccessMsg: 'Order processed and recorded on the ledger.',

    aiRadarTitle: 'AI Multi-Agent Market Radar',
    aiRadarSubtitle: 'Computes deterministic TA-Lib indicators and orderbook depth metrics directly from live candle feeds.',
    agentMarketLabel: 'Market Trend Agent',
    agentTechLabel: 'TA-Lib Indicators',
    agentOrderbookLabel: 'Orderbook Imbalance',
    agentRiskLabel: 'Volatility Risk Grade',
    debateBullTitle: 'Bullish Thesis (Trend Agent)',
    debateBearTitle: 'Bearish Thesis (Counter-Trend Agent)',
    debateRiskTitle: 'Risk Manager Recommendation',
    dataBasisLabel: 'Analysis Data Basis',
    confidenceLabel: 'Indicator Alignment',

    nlStrategyTitle: 'AI Natural-Language Strategy Studio',
    nlStrategyPlaceholder: 'e.g., Buy BTC when RSI is below 30 with 3% stop loss and 6% take profit',
    nlParseBtn: 'Parse Strategy Rules',
    nlDeployBotBtn: 'Create & Launch Bot',
    nlPreset1: 'Buy BTC RSI <= 30 · SL 3% · TP 6%',
    nlPreset2: 'Buy ETH EMA20 Cross Above · SL 2.5%',
    activeBotsTitle: 'Automated Trading Bot Control Center',
    botStatusRunning: 'Running',
    botStatusPaused: 'Paused',
    pauseBot: 'Pause',
    resumeBot: 'Resume',
    strategyMarketTitle: 'Verified Strategy Marketplace',
    cloneStrategyBtn: 'Clone to My Bots',

    quantTitle: 'Quant Lab · Historical Candle Backtester',
    quantSubtitle: 'Simulates RSI/EMA strategies over real historical candles including 0.1% trading fees and stop-loss rules.',
    runBacktestBtn: 'Run Backtest',
    rsiBuyLabel: 'RSI Entry Threshold',
    rsiSellLabel: 'RSI Exit Threshold',
    stopLossLabel: 'Stop Loss (%)',
    cumReturnLabel: 'Cumulative Return',
    maxDrawdownLabel: 'Max Drawdown',
    winRateLabel: 'Win Rate',
    sharpeLabel: 'Sharpe Ratio',
    backtestHistoryTitle: 'Recent Backtest Runs',

    arbTitle: 'Real-Time Global Arbitrage Analyzer',
    arbSubtitle: 'Compares Upbit KRW and Binance USDT prices using live ECB FX rates after deducting trading and transfer fees.',
    arbAmountLabel: 'Simulation Capital (KRW)',
    arbBinancePrice: 'Binance (USD)',
    arbUpbitPrice: 'Upbit (KRW / USD Eq.)',
    arbSpreadPct: 'Raw Spread %',
    arbEstProfit: 'Est. Net Profit After Fees',
    arbDisclaimer: 'Real execution outcomes vary due to network transfer latency, withdrawal limits, and orderbook slippage.',

    walletTitle: 'Digital Assets · Wallet · DEX · P2P',
    depositBtn: 'Paper Deposit (+10,000 USDT)',
    withdrawBtn: 'Paper Withdraw (-1,000 USDT)',
    resetPaperBtn: 'Reset Paper Account',
    ledgerTitle: 'Double-Entry Accounting Ledger',
    dexSwapTitle: 'Uniswap v3 Style DEX Swap Estimator',
    dexSwapBtn: 'Simulate Token Swap',
    p2pTitle: 'Bisq Style P2P Escrow Orderbook',
    p2pMatchBtn: 'Request Escrow Trade',
    p2pRequestedLabel: 'Escrow Requested',
    p2pOpenLabel: 'Open',

    communityTitle: 'Global Trader Community & Strategy Forum',
    newPostBtn: 'Create New Post',
    postTitlePlaceholder: 'Enter post headline',
    postContentPlaceholder: 'Share your quantitative strategy, market insight, or question',
    publishPostBtn: 'Publish Post',
    inquiryBtn: 'Inquiry',
    callBtn: 'Call',
    likeBtn: 'Like',
    commentPlaceholder: 'Write a comment...',
    addCommentBtn: 'Post',

    adminConsoleTitle: 'Super Admin Command Center',
    adminKillSwitchTitle: 'Global Automated Trading Kill Switch',
    adminKillSwitchDesc: 'When engaged, all automated trading bots pause immediately and new order submissions are blocked.',
    adminKillEngage: 'Engage Kill Switch',
    adminKillRelease: 'Release Kill Switch',
    adminRiskSave: 'Save Risk Limits',
    adminUsersTab: 'Users & KYC/AML Screening',
    adminChatDeskTab: 'Live Support Chat Desk',
    adminAuditTab: 'Security Audit Logs',
    adminPurgeCache: 'Purge Market Cache',
    adminSuspendBtn: 'Suspend',
    adminActivateBtn: 'Activate',
    adminReplyPlaceholder: 'Type administrator reply to user...',
    adminSendReplyBtn: 'Send Reply',

    chatTitle: 'Live Multilingual Support Desk',
    chatWelcome: 'Welcome to CRYPTO NEXUS AI Live Support! Auto-translation chat, 30s voice notes, and voice/video calls are ready.',
    chatPlaceholder: 'Type a message (auto-translation enabled)...',
    chatSendBtn: 'Send',
    chatAutoTranslate: 'Auto-Translate',
    chatTranslateTarget: 'Target',
    chatVoiceCall: 'Voice Chat',
    chatVideoCall: 'Video Chat',
    chatPhotoUpload: 'Send Photo',
    chatFileUpload: 'Send File',
    chatRecord30s: '30s Voice Record',
    chatRecordingStop: 'Stop & Send Audio',
    chatClearHistory: 'Clear Chat History',
    chatClearedNotice: 'Chat conversation history has been cleared.',
    chatAdminBadge: 'Super Admin',
    chatSpeakBtn: 'Listen',
    chatRateLimit429: 'Free translation rate limit (429) — please retry shortly.',
    callConnecting: 'Connecting secure WebRTC voice/video channel...',
    callActive: 'Call Connected (Live Microphone / Audio Active)',
    callMute: 'Mute Mic',
    callSpeaker: 'Speaker',
    callEnd: 'End Call',
    callMicFallback: 'Microphone permission unavailable; connected via simulated WebRTC audio channel.',

    faqTitle: 'Frequently Asked Questions (30 Items)',
    faqSubtitle: 'Platform capabilities, free public APIs, paper trading, and risk controls',
    faqSearchPlaceholder: 'Search FAQ keywords (e.g. chart, backtest, security, fee)',
    faqCountLabel: '30 Questions & Answers',
  },

  zh: {
    brandName: 'CRYPTO NEXUS AI',
    brandTagline: '全球多交易所聚合交易与量化AI终端',
    dayMode: '日间',
    nightMode: '夜间',
    languageLabel: '语言',
    logout: '退出登录',
    paperBadge: '模拟交易安全模式',
    killSwitchBanner: '管理员紧急停止开关(Kill Switch)已激活，所有新订单和自动机器人已暂停。',

    loginHeroTitle: '全球数字资产聚合AI交易平台',
    loginHeroSubtitle: '集实时多交易所行情、TradingView专业K线、TA-Lib技术指标、量化回测与多语言实时翻译客服于一体。',
    loginTabMember: '会员登录',
    loginTabSignup: '注册账号',
    loginTabAdmin: '超级管理员',
    emailPlaceholder: '请输入邮箱或用户名',
    passwordPlaceholder: '请输入密码（至少4位）',
    displayNamePlaceholder: '显示名称（例如：量化先锋）',
    memberLoginBtn: '邮箱登录',
    signupBtn: '完成注册并进入',
    socialLoginTitle: '快捷社交 · 即时通讯 · 游客体验登录',
    googleLogin: 'Google 登录',
    naverLogin: 'Naver 登录',
    kakaoLogin: 'Kakao 登录',
    telegramLogin: 'Telegram 登录',
    instagramLogin: 'Instagram 登录',
    xLogin: 'X 登录',
    wechatLogin: '微信账号登录',
    emailLoginBtn: '邮箱登录',
    guestLoginBtn: '游客登录',
    guestTrialBtn: '进入游客体验模式',
    adminLoginTitle: '管理员安全控制台登录',
    adminIdLabel: '管理员账号',
    adminPassLabel: '管理员密码',
    adminLoginBtn: '超级管理员登录',
    adminHintText: '超级管理员登录后可管控用户权限、风控限额、紧急停止开关及实时客服回复。',
    loginErrorGeneric: '请检查登录信息后重试。',
    adminSuperDisplay: '超级管理员',

    navDashboard: '综合仪表盘',
    navMarkets: '全球市场',
    navSpot: '现货交易',
    navAiAnalysis: 'AI市场雷达',
    navAiBots: 'AI自动交易',
    navQuant: '量化研究所',
    navArbitrage: '跨所套利',
    navWallet: '资产与钱包',
    navCommunity: '策略社区',
    navAdmin: '管理后台',

    kpiPortfolioValue: '模拟账户总资产',
    kpiActiveBots: '运行中AI策略机器人',
    kpiTopSignal: '实时技术面信号',
    kpiArbitrageBest: '最高跨所价差',
    liveFeedBadge: '实时免费公开API直连',
    cachedFeedBadge: '离线缓存快照',
    quickTradeAction: '立即现货交易',
    topMoversTitle: '全球主流币种实时行情',
    recentOrdersTitle: '近期委托与成交记录',
    serviceReserveTitle: '专属量化与交易服务预约',
    serviceReserveCategory: '选择服务类别',
    serviceReserveSub: '选择具体项目',
    serviceReserveConfirm: '确认提交预约',
    serviceReserveSaved: '服务预约已保存至您的账户。',
    serviceCatOptions: {
      aiStrategy: 'AI自动交易策略配置',
      quantConsult: '量化回测与风控评估',
      arbNode: '全球跨所套利分析',
      vipDesk: '机构级风控与托管顾问',
    },
    serviceSubOptions: {
      aiStrategy: ['FreqAI RSI超卖反转策略', 'EMA均线金叉趋势跟随', '布林带收口波动率突破'],
      quantConsult: ['一年期历史数据防过拟合检验', '夏普比率与最大回撤压力测试', '多币种投资组合再平衡'],
      arbNode: ['Upbit与币安溢价实时预警', '手续费与链上转账净收益测算', '盘口深度与滑点损耗评估'],
      vipDesk: ['Kill Switch风控限额配置', '多签冷钱包资产隔离方案', 'AML/KYC制裁名单筛查接入'],
    },

    marketSearchPlaceholder: '搜索币种代码或名称（如 BTC, ETH, SOL）',
    marketHeatmapTitle: '实时市场热力图',
    marketTableTitle: '全球交易所聚合行情表',
    colPair: '交易对',
    colPrice: '最新价 (USDT)',
    colChange24h: '24H涨跌幅',
    colHigh24h: '24H最高',
    colLow24h: '24H最低',
    colVolume24h: '24H成交额',
    colAction: '操作',
    tradeNowBtn: '去交易',

    orderbookTitle: '实时买卖盘口',
    orderbookImbalance: '买盘深度占比',
    bidSide: '买盘',
    askSide: '卖盘',
    buyAction: '买入',
    sellAction: '卖出',
    orderTypeMarket: '市价单',
    orderTypeLimit: '限价单',
    priceLabel: '委托价格 (USDT)',
    amountLabel: '委托数量',
    totalLabel: '预计成交额 (USDT)',
    availableBalance: '可用余额',
    submitBuyBtn: '提交买入订单',
    submitSellBtn: '提交卖出订单',
    openOrdersTab: '当前委托',
    tradeHistoryTab: '历史成交',
    cancelBtn: '撤单',
    orderSuccessMsg: '订单已执行并写入复式记账账本。',

    aiRadarTitle: 'AI多智能体市场雷达',
    aiRadarSubtitle: '直接基于真实K线与盘口数据计算TA-Lib技术指标，提供客观可验证的分析依据。',
    agentMarketLabel: '市场趋势智能体',
    agentTechLabel: 'TA-Lib技术指标',
    agentOrderbookLabel: '盘口失衡度',
    agentRiskLabel: '波动率风险评级',
    debateBullTitle: '看多观点（趋势智能体）',
    debateBearTitle: '看空观点（反转智能体）',
    debateRiskTitle: '风控官建议',
    dataBasisLabel: '分析数据依据',
    confidenceLabel: '指标一致性',

    nlStrategyTitle: 'AI自然语言策略工坊',
    nlStrategyPlaceholder: '例如：当BTC的RSI低于30时买入，设置止损3%、止盈6%的模拟策略',
    nlParseBtn: '解析策略条件',
    nlDeployBotBtn: '创建并启动机器人',
    nlPreset1: 'BTC RSI <= 30 买入 · 止损3% · 止盈6%',
    nlPreset2: 'ETH EMA20 金叉买入 · 止损2.5%',
    activeBotsTitle: '自动交易机器人控制中心',
    botStatusRunning: '运行中',
    botStatusPaused: '已暂停',
    pauseBot: '暂停',
    resumeBot: '恢复',
    strategyMarketTitle: '已验证策略市场',
    cloneStrategyBtn: '克隆到我的机器人',

    quantTitle: '量化研究所 · 真实K线回测引擎',
    quantSubtitle: '基于真实历史K线运行策略回测，计入0.1%交易手续费与止损风控条件。',
    runBacktestBtn: '运行回测',
    rsiBuyLabel: 'RSI买入阈值',
    rsiSellLabel: 'RSI卖出阈值',
    stopLossLabel: '止损比例 (%)',
    cumReturnLabel: '累计收益率',
    maxDrawdownLabel: '最大回撤',
    winRateLabel: '胜率',
    sharpeLabel: '夏普比率',
    backtestHistoryTitle: '近期回测记录',

    arbTitle: '全球跨交易所套利分析器',
    arbSubtitle: '实时对比Upbit韩元价格与币安USDT价格，按实时汇率换算并扣除手续费后计算理论净收益。',
    arbAmountLabel: '模拟套利本金 (KRW)',
    arbBinancePrice: '币安 (USD)',
    arbUpbitPrice: 'Upbit (KRW / 折合USD)',
    arbSpreadPct: '表面价差 (%)',
    arbEstProfit: '扣除费用后理论净利',
    arbDisclaimer: '实际套利收益受链上转账延迟、提币限制及盘口滑点影响，存在不确定性。',

    walletTitle: '数字资产 · 钱包 · DEX · P2P',
    depositBtn: '模拟充值 (+10,000 USDT)',
    withdrawBtn: '模拟提现 (-1,000 USDT)',
    resetPaperBtn: '重置模拟账户',
    ledgerTitle: '复式记账交易账本',
    dexSwapTitle: 'Uniswap v3 风格 DEX 兑换估算',
    dexSwapBtn: '执行模拟兑换',
    p2pTitle: 'Bisq 风格 P2P 托管挂单簿',
    p2pMatchBtn: '发起托管交易',
    p2pRequestedLabel: '托管已请求',
    p2pOpenLabel: '可交易',

    communityTitle: '全球交易员社区与策略论坛',
    newPostBtn: '发布新帖',
    postTitlePlaceholder: '请输入帖子标题',
    postContentPlaceholder: '分享您的量化策略、行情分析或提问',
    publishPostBtn: '发布帖子',
    inquiryBtn: '咨询',
    callBtn: '拨打电话',
    likeBtn: '点赞',
    commentPlaceholder: '输入评论内容...',
    addCommentBtn: '发送',

    adminConsoleTitle: '超级管理员统一控制中心',
    adminKillSwitchTitle: '全局自动交易紧急停止 (Kill Switch)',
    adminKillSwitchDesc: '开启后将立即暂停全部自动交易机器人并拦截所有新订单。',
    adminKillEngage: '启动紧急停止',
    adminKillRelease: '解除紧急停止',
    adminRiskSave: '保存风控规则',
    adminUsersTab: '会员与KYC/制裁筛查',
    adminChatDeskTab: '实时客服消息回复',
    adminAuditTab: '安全审计日志',
    adminPurgeCache: '清理行情缓存',
    adminSuspendBtn: '封禁账号',
    adminActivateBtn: '恢复正常',
    adminReplyPlaceholder: '输入发送给用户的管理员回复...',
    adminSendReplyBtn: '发送回复',

    chatTitle: '全球实时自动翻译客服',
    chatWelcome: '您好！欢迎使用 CRYPTO NEXUS AI 实时客服。支持自动翻译聊天、30秒语音录制及语音/视频通话。',
    chatPlaceholder: '请输入消息（支持实时自动翻译）...',
    chatSendBtn: '发送',
    chatAutoTranslate: '实时自动翻译',
    chatTranslateTarget: '目标语言',
    chatVoiceCall: '语音聊天',
    chatVideoCall: '视频聊天',
    chatPhotoUpload: '发送图片',
    chatFileUpload: '发送文件',
    chatRecord30s: '30秒语音录制',
    chatRecordingStop: '停止并发送语音',
    chatClearHistory: '清空聊天记录',
    chatClearedNotice: '聊天记录已清空。',
    chatAdminBadge: '超级管理员',
    chatSpeakBtn: '语音朗读',
    chatRateLimit429: '免费翻译请求受限 (429) — 请稍后再试。',
    callConnecting: '正在连接加密 WebRTC 语音/视频通道...',
    callActive: '通话已连接（麦克风/音频通道已激活）',
    callMute: '静音',
    callSpeaker: '扬声器',
    callEnd: '挂断通话',
    callMicFallback: '未检测到麦克风权限，已切换至模拟WebRTC音频通道。',

    faqTitle: '常见问题解答 (FAQ 30问)',
    faqSubtitle: '平台功能介绍、免费公开API、模拟交易与安全风控指南',
    faqSearchPlaceholder: '搜索问题关键词（如：K线、回测、安全、手续费）',
    faqCountLabel: '共30条常见问题',
  },

  ja: {
    brandName: 'CRYPTO NEXUS AI',
    brandTagline: 'グローバル統合暗号資産取引・クオンツAIターミナル',
    dayMode: '昼間',
    nightMode: '夜間',
    languageLabel: '言語',
    logout: 'ログアウト',
    paperBadge: '模擬取引セーフモード',
    killSwitchBanner: '管理者キルスイッチが作動中のため、新規注文および自動売買ボットは一時停止されています。',

    loginHeroTitle: 'グローバル暗号資産統合AI取引プラットフォーム',
    loginHeroSubtitle: 'マルチ取引所のリアルタイム価格、TradingViewチャート、TA-Lib指標、クオンツバックテスト、多言語自動翻訳サポートを統合。',
    loginTabMember: '会員ログイン',
    loginTabSignup: '新規登録',
    loginTabAdmin: '最高管理者',
    emailPlaceholder: 'メールアドレスまたはIDを入力',
    passwordPlaceholder: 'パスワードを入力（4文字以上）',
    displayNamePlaceholder: '表示名（例：佐藤クオンツ）',
    memberLoginBtn: 'メールでログイン',
    signupBtn: '登録を完了して開始',
    socialLoginTitle: 'SNS · メッセンジャー · ゲストログイン',
    googleLogin: 'Google ログイン',
    naverLogin: 'Naver ログイン',
    kakaoLogin: 'Kakao ログイン',
    telegramLogin: 'Telegram ログイン',
    instagramLogin: 'Instagram ログイン',
    xLogin: 'X ログイン',
    wechatLogin: 'WeChat アカウントでログイン',
    emailLoginBtn: 'メールログイン',
    guestLoginBtn: 'ゲストログイン',
    guestTrialBtn: 'ゲスト体験モードへ',
    adminLoginTitle: '管理者専用セキュリティログイン',
    adminIdLabel: '管理者ID',
    adminPassLabel: '管理者パスワード',
    adminLoginBtn: '最高管理者ログイン',
    adminHintText: '最高管理者認証後、会員管理・リスク制御・キルスイッチ・顧客チャット対応が可能です。',
    loginErrorGeneric: 'ログイン情報を確認して再試行してください。',
    adminSuperDisplay: '最高管理者',

    navDashboard: '統合ダッシュボード',
    navMarkets: 'グローバル市場',
    navSpot: '現物取引',
    navAiAnalysis: 'AI市場レーダー',
    navAiBots: 'AI自動売買',
    navQuant: 'クオンツ研究所',
    navArbitrage: '裁定取引分析',
    navWallet: '資産・ウォレット',
    navCommunity: 'コミュニティ',
    navAdmin: '管理者コンソール',

    kpiPortfolioValue: '模擬投資 総評価資産',
    kpiActiveBots: '稼働中のAI戦略ボット',
    kpiTopSignal: 'リアルタイム技術シグナル',
    kpiArbitrageBest: '最大取引所間スプレッド',
    liveFeedBadge: '無料公開APIリアルタイム連携',
    cachedFeedBadge: 'オフラインキャッシュスナップショット',
    quickTradeAction: '今すぐ現物取引',
    topMoversTitle: '主要暗号資産 リアルタイム相場',
    recentOrdersTitle: '最近の注文・約定履歴',
    serviceReserveTitle: 'トレーディング・クオンツサービス予約',
    serviceReserveCategory: 'サービス分野を選択',
    serviceReserveSub: '詳細プログラムを選択',
    serviceReserveConfirm: '予約を確定する',
    serviceReserveSaved: '予約内容がアカウントに保存されました。',
    serviceCatOptions: {
      aiStrategy: 'AI自動売買戦略構築',
      quantConsult: 'クオンツバックテスト検証',
      arbNode: 'グローバル裁定取引分析',
      vipDesk: '機関向けリスク統制設計',
    },
    serviceSubOptions: {
      aiStrategy: ['FreqAI RSI逆張りボット構築', 'EMAゴールデンクロス順張り', 'ボリンジャーバンド収縮ブレイク'],
      quantConsult: ['過去1年データ過剰最適化チェック', 'シャープレシオ・MDDストレステスト', 'マルチコイン資産リバランス'],
      arbNode: ['Upbit・Binance価格差アラート', '手数料・送金コスト差引純利益試算', '板厚・スリッページ詳細分析'],
      vipDesk: ['Kill Switch損失限度ポリシー設定', 'マルチシグコールドウォレット設計', 'AML/KYC制裁スクリーニング連携'],
    },

    marketSearchPlaceholder: '銘柄コードまたは名前で検索（例：BTC, ETH, SOL）',
    marketHeatmapTitle: 'リアルタイム市場ヒートマップ',
    marketTableTitle: 'グローバル取引所統合相場表',
    colPair: 'ペア',
    colPrice: '現在価格 (USDT)',
    colChange24h: '24時間騰落率',
    colHigh24h: '24H高値',
    colLow24h: '24H安値',
    colVolume24h: '24H出来高',
    colAction: '操作',
    tradeNowBtn: '取引する',

    orderbookTitle: 'リアルタイム板情報',
    orderbookImbalance: '買い板優勢率',
    bidSide: '買い気配',
    askSide: '売り気配',
    buyAction: '買い',
    sellAction: '売り',
    orderTypeMarket: '成行',
    orderTypeLimit: '指値',
    priceLabel: '注文価格 (USDT)',
    amountLabel: '数量',
    totalLabel: '予想約定金額 (USDT)',
    availableBalance: '注文可能残高',
    submitBuyBtn: '買い注文を実行',
    submitSellBtn: '売り注文を実行',
    openOrdersTab: '未約定注文',
    tradeHistoryTab: '約定履歴',
    cancelBtn: '取消',
    orderSuccessMsg: '注文が処理され、元帳に記録されました。',

    aiRadarTitle: 'AIマルチエージェント市場レーダー',
    aiRadarSubtitle: '実際のローソク足・板情報からTA-Lib指標を算出し、客観的な分析根拠を提示します。',
    agentMarketLabel: '市場トレンド分析AI',
    agentTechLabel: 'TA-Lib技術指標',
    agentOrderbookLabel: '板不均衡分析',
    agentRiskLabel: 'ボラティリティ危険度',
    debateBullTitle: '強気見解（トレンドAI）',
    debateBearTitle: '弱気見解（逆張りAI）',
    debateRiskTitle: 'リスク管理AI推奨事項',
    dataBasisLabel: '分析根拠データ',
    confidenceLabel: '指標一致度',

    nlStrategyTitle: 'AI自然言語自動売買スタジオ',
    nlStrategyPlaceholder: '例：BTCのRSIが30以下で買い、損切り3%、利確6%の模擬ボットを作成',
    nlParseBtn: '自然言語条件を解析',
    nlDeployBotBtn: 'ボットを作成して起動',
    nlPreset1: 'BTC RSI <= 30 買い · 損切り3% · 利確6%',
    nlPreset2: 'ETH EMA20 上抜け買い · 損切り2.5%',
    activeBotsTitle: '自動売買ボット管制センター',
    botStatusRunning: '稼働中',
    botStatusPaused: '一時停止',
    pauseBot: '停止',
    resumeBot: '再開',
    strategyMarketTitle: '検証済み戦略マーケット',
    cloneStrategyBtn: '自分のボットに複製',

    quantTitle: 'クオンツ研究所 · 履歴データバックテスト',
    quantSubtitle: '実ローソク足データに取引手数料(0.1%)と損切りルールを適用して検証します。',
    runBacktestBtn: 'バックテスト実行',
    rsiBuyLabel: 'RSI買い基準',
    rsiSellLabel: 'RSI売り基準',
    stopLossLabel: '損切り基準 (%)',
    cumReturnLabel: '累積収益率',
    maxDrawdownLabel: '最大ドローダウン',
    winRateLabel: '勝率',
    sharpeLabel: 'シャープレシオ',
    backtestHistoryTitle: '最近のバックテスト履歴',

    arbTitle: 'リアルタイム裁定取引アナライザー',
    arbSubtitle: 'Upbit円/ウォン建て価格とBinance USDT価格をリアルタイム為替で換算し、手数料差引後の純利益を算出します。',
    arbAmountLabel: 'シミュレーション資金 (KRW)',
    arbBinancePrice: 'Binance (USD)',
    arbUpbitPrice: 'Upbit (KRW / USD換算)',
    arbSpreadPct: '表面価格差 (%)',
    arbEstProfit: '手数料差引後の予想純利益',
    arbDisclaimer: '実際の取引では送金遅延・出金制限・スリッページにより収益が変動する場合があります。',

    walletTitle: '統合デジタル資産 · ウォレット · DEX · P2P',
    depositBtn: '模擬入金 (+10,000 USDT)',
    withdrawBtn: '模擬出金 (-1,000 USDT)',
    resetPaperBtn: '模擬口座リセット',
    ledgerTitle: '複式簿記取引元帳',
    dexSwapTitle: 'Uniswap v3 スタイル DEX スワップ見積',
    dexSwapBtn: 'スワップを実行',
    p2pTitle: 'Bisq スタイル P2P エスクロー板',
    p2pMatchBtn: 'エスクロー取引を要請',
    p2pRequestedLabel: 'エスクロー要請済み',
    p2pOpenLabel: '取引可能',

    communityTitle: 'グローバルトレーダーコミュニティ',
    newPostBtn: '新規投稿を作成',
    postTitlePlaceholder: '投稿タイトルを入力',
    postContentPlaceholder: '戦略・市場分析・質問内容を入力してください',
    publishPostBtn: '投稿を公開',
    inquiryBtn: 'お問い合わせ',
    callBtn: '電話をかける',
    likeBtn: 'いいね',
    commentPlaceholder: 'コメントを入力...',
    addCommentBtn: '送信',

    adminConsoleTitle: '最高管理者 統合管制コンソール',
    adminKillSwitchTitle: '全体自動売買緊急停止 (Kill Switch)',
    adminKillSwitchDesc: '有効化すると全ユーザーの自動売買ボットが一時停止し、新規注文がブロックされます。',
    adminKillEngage: '緊急停止を実行',
    adminKillRelease: '緊急停止を解除',
    adminRiskSave: 'リスク制限を保存',
    adminUsersTab: '会員・KYC/制裁審査',
    adminChatDeskTab: 'リアルタイム顧客チャット対応',
    adminAuditTab: 'セキュリティ監査ログ',
    adminPurgeCache: '相場キャッシュ初期化',
    adminSuspendBtn: 'アカウント停止',
    adminActivateBtn: '有効化',
    adminReplyPlaceholder: 'ユーザーへの管理者返信を入力...',
    adminSendReplyBtn: '返信を送信',

    chatTitle: '多言語自動翻訳サポートチャット',
    chatWelcome: 'こんにちは！CRYPTO NEXUS AI サポート窓口です。自動翻訳チャット、30秒音声録音、音声/ビデオ通話がご利用いただけます。',
    chatPlaceholder: 'メッセージを入力（自動翻訳対応）...',
    chatSendBtn: '送信',
    chatAutoTranslate: 'リアルタイム自動翻訳',
    chatTranslateTarget: '翻訳先',
    chatVoiceCall: '音声チャット',
    chatVideoCall: 'ビデオチャット',
    chatPhotoUpload: '画像送信',
    chatFileUpload: 'ファイル送信',
    chatRecord30s: '30秒音声録音',
    chatRecordingStop: '録音停止して送信',
    chatClearHistory: 'チャット履歴削除',
    chatClearedNotice: 'チャット履歴が削除されました。',
    chatAdminBadge: '最高管理者',
    chatSpeakBtn: '音声読み上げ',
    chatRateLimit429: '無料翻訳の利用制限 (429) — しばらくしてからお試しください。',
    callConnecting: '暗号化 WebRTC 音声/ビデオ回線へ接続中...',
    callActive: '通話接続済み（マイク・音声アクティブ）',
    callMute: 'ミュート',
    callSpeaker: 'スピーカー',
    callEnd: '通話終了',
    callMicFallback: 'マイク権限が制限されているため、シミュレーション音声チャネルに接続しました。',

    faqTitle: 'よくある質問 (FAQ 30選)',
    faqSubtitle: 'プラットフォーム機能、無料公開API、模擬取引・セキュリティ案内',
    faqSearchPlaceholder: 'キーワード検索（例：チャート、バックテスト、手数料）',
    faqCountLabel: '全30件のQ&A',
  },
};
