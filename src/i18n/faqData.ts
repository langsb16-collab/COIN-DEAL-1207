import type { LangCode } from '../types/platform';

export interface FaqItem {
  id: number;
  category: 'platform' | 'trading' | 'ai' | 'security';
  q: Record<LangCode, string>;
  a: Record<LangCode, string>;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 1,
    category: 'platform',
    q: {
      ko: '01. CRYPTO NEXUS AI는 어떤 플랫폼인가요?',
      en: '01. What is CRYPTO NEXUS AI?',
      zh: '01. CRYPTO NEXUS AI 是一个怎样的平台？',
      ja: '01. CRYPTO NEXUS AI はどのようなプラットフォームですか？',
    },
    a: {
      ko: '글로벌 거래소 시세 통합, TradingView 캔들 차트, TA-Lib 기반 AI 시장 분석, 자연어 자동매매 전략, 퀀트 백테스트, 차익거래 계산 및 모의투자를 하나로 통합한 금융 터미널입니다.',
      en: 'It is a unified crypto terminal integrating multi-exchange live feeds, TradingView candlestick charts, TA-Lib market radar, natural-language strategy bots, quantitative backtesting, arbitrage analysis, and paper trading.',
      zh: '它是一个集全球多交易所行情、TradingView专业K线、TA-Lib技术分析、自然语言策略机器人、量化回测、跨所套利与模拟交易于一体的综合金融终端。',
      ja: 'グローバル取引所の統合相場、TradingViewチャート、TA-Lib分析、自然言語ボット、クオンツバックテスト、裁定取引分析、模擬投資を統合した取引ターミナルです。',
    },
  },
  {
    id: 2,
    category: 'platform',
    q: {
      ko: '02. 유료 API 비용이나 별도 구독 결제가 발생하나요?',
      en: '02. Are there any paid API fees or hidden subscriptions?',
      zh: '02. 是否会产生付费API费用或自动扣款订阅？',
      ja: '02. 有料API料金や自動課金は発生しますか？',
    },
    a: {
      ko: '아니요. 본 플랫폼은 Binance·CoinGecko·OKX·Upbit·Frankfurter 등 무료 공개 API와 자체 내장 연산 엔진만을 사용하며 유료 AI API나 자동 결제를 일절 사용하지 않습니다.',
      en: 'No. The platform strictly relies on free public APIs (Binance, CoinGecko, OKX, Upbit, Frankfurter FX) and deterministic local/server computation engines with zero paid APIs or billing.',
      zh: '不会。本平台严格仅使用Binance、CoinGecko、OKX、Upbit、Frankfurter等免费公开API及本地/服务器算法引擎，绝不接入任何付费API或自动扣费。',
      ja: 'いいえ。本プラットフォームはBinance・CoinGecko・OKX・Upbit・Frankfurterなどの無料公開APIと独自演算エンジンのみを使用し、有料APIや自動課金は一切ありません。',
    },
  },
  {
    id: 3,
    category: 'trading',
    q: {
      ko: '03. 모의투자 모드에서 실제 자산 손실이 발생하나요?',
      en: '03. Can I lose real funds while using Paper Trading mode?',
      zh: '03. 使用模拟交易模式会导致真实资金亏损吗？',
      ja: '03. 模擬投資モードで実際の資産が失われることはありますか？',
    },
    a: {
      ko: '절대 발생하지 않습니다. 모든 주문은 초기 100,000 USDT 가상 원장에 기록되며 언제든지 자산 탭에서 잔고를 초기화할 수 있습니다.',
      en: 'Never. All orders execute against your isolated 100,000 USDT virtual paper ledger, which you can reset anytime in the Assets & Wallet panel.',
      zh: '绝对不会。所有订单均在独立的100,000 USDT模拟账本中撮合记录，您可随时在资产管理页重置账户资金。',
      ja: '絶対にありません。すべての注文は100,000 USDTの仮想元帳で処理され、資産タブからいつでも初期状態へリセットできます。',
    },
  },
  {
    id: 4,
    category: 'trading',
    q: {
      ko: '04. 실시간 캔들 차트는 어떤 라이브러리를 사용하나요?',
      en: '04. Which charting engine powers the candlestick view?',
      zh: '04. 实时K线图表采用了什么开源引擎？',
      ja: '04. リアルタイムローソク足チャートには何を使用していますか？',
    },
    a: {
      ko: 'TradingView의 Apache 2.0 공개소스인 Lightweight Charts를 적용하여 1분봉부터 일봉까지 부드러운 줌, 크로스헤어 및 실시간 가격 추적을 지원합니다.',
      en: 'We integrate TradingView Lightweight Charts (Apache 2.0 open source), delivering smooth zooming, crosshair inspection, and multi-timeframe OHLCV rendering from 1m to 1d.',
      zh: '平台集成了TradingView开源的Lightweight Charts引擎，支持1分钟至日线级别的流畅缩放、十字光标定位与实时行情渲染。',
      ja: 'TradingViewのApache 2.0オープンソースであるLightweight Chartsを採用し、1分足から日足まで滑らかなズームとクロスヘア操作に対応しています。',
    },
  },
  {
    id: 5,
    category: 'ai',
    q: {
      ko: '05. AI 시장 레이더의 분석 결과는 어떻게 계산되나요?',
      en: '05. How does the AI Market Radar calculate signals?',
      zh: '05. AI市场雷达的分析信号是如何计算得出的？',
      ja: '05. AI市場レーダーの分析シグナルはどのように計算されますか？',
    },
    a: {
      ko: '실제 수집된 OHLCV 캔들과 호가 데이터를 기반으로 RSI(14), EMA(20/50), MACD, 볼린저밴드, ATR(14), 매수·매도 호가 불균형 비율을 실시간 연산하여 근거와 함께 표시합니다.',
      en: 'It computes RSI(14), EMA(20/50), MACD, Bollinger Bands, ATR(14), and Orderbook Bid/Ask Imbalance directly from fetched OHLCV candles and live depth data.',
      zh: '基于实时采集的K线和盘口深度数据，通过TA-Lib算法实时计算RSI(14)、EMA(20/50)、MACD、布林带、ATR(14)及买卖盘失衡率并展示推导依据。',
      ja: '実取得したOHLCVローソク足と板情報からRSI(14)、EMA(20/50)、MACD、ボリンジャーバンド、ATR(14)、板不均衡率を算出し根拠とともに表示します。',
    },
  },
  {
    id: 6,
    category: 'ai',
    q: {
      ko: '06. 프로그래밍을 몰라도 자동매매 봇을 만들 수 있나요?',
      en: '06. Can I create automated bots without coding?',
      zh: '06. 不会编程也能创建自动交易机器人吗？',
      ja: '06. プログラミングができなくても自動売買ボットを作れますか？',
    },
    a: {
      ko: '네. AI 자연어 전략 제작소에 한국어·영어·중국어·일본어로 매수/손절/익절 조건을 입력하면 구조화된 안전한 전략 규칙으로 자동 변환됩니다.',
      en: 'Yes. Enter your entry, stop-loss, and take-profit criteria in natural language inside the Strategy Studio, and it converts into structured safe rules.',
      zh: '可以。在AI自然语言策略工坊中输入中文、韩语、英语或日语交易条件，系统会自动解析为结构化的安全策略规则。',
      ja: 'はい。AI自然言語スタジオに日本語等で買い・損切り・利確条件を入力すると、構造化された安全な戦略ルールへ自動変換されます。',
    },
  },
  {
    id: 7,
    category: 'ai',
    q: {
      ko: '07. 자연어 AI가 임의의 위험한 코드를 실행할 위험은 없나요?',
      en: '07. Could natural-language strategies execute unsafe code?',
      zh: '07. 自然语言策略会直接执行危险的动态代码吗？',
      ja: '07. 自然言語戦略が危険なコードを直接実行する恐れはありませんか？',
    },
    a: {
      ko: '없습니다. 사용자 입력은 임의 코드가 아닌 사전 검증된 파라미터(대상 페어, RSI 기준, 손절/익절 비율)로만 매핑되며 관리자 리스크 한도를 초과할 수 없습니다.',
      en: 'No. Prompts map strictly to validated parameter schemas (symbol, RSI/EMA thresholds, stop-loss/take-profit) bounded by administrator risk limits.',
      zh: '不会。自然语言仅映射为经过校验的策略参数模板（交易对、指标阈值、止盈止损比例），绝不执行任意代码且受风控上限约束。',
      ja: 'ありません。入力は検証済みパラメータ（銘柄・RSI/EMA基準・損切り幅）にのみマッピングされ、管理者リスク上限を超えることはありません。',
    },
  },
  {
    id: 8,
    category: 'trading',
    q: {
      ko: '08. 퀀트 연구소의 백테스트는 실제 데이터를 사용하나요?',
      en: '08. Does the Quant Lab backtester use real historical candles?',
      zh: '08. 量化研究所的回测使用真实历史数据吗？',
      ja: '08. クオンツ研究所のバックテストは実データを使いますか？',
    },
    a: {
      ko: '네. 선택한 코인과 시간봉의 실제 과거 캔들 데이터를 불러와 매매 수수료 0.1%와 손절 규칙을 반영하여 누적 수익률, MDD, 승률, 샤프지수를 산출합니다.',
      en: 'Yes. It fetches historical OHLCV candles for your chosen symbol and timeframe, applying a 0.1% fee and stop-loss rules to calculate return, MDD, win rate, and Sharpe ratio.',
      zh: '是的。系统会拉取所选币种与时间周期的历史K线，计入0.1%双边手续费和止损规则，计算累计收益、最大回撤、胜率和夏普比率。',
      ja: 'はい。選択した銘柄・時間足の過去ローソク足を取得し、手数料0.1%と損切りを反映して収益率・MDD・勝率・シャープレシオを算出します。',
    },
  },
  {
    id: 9,
    category: 'trading',
    q: {
      ko: '09. 차익거래 분석기의 김치 프리미엄은 어떻게 계산되나요?',
      en: '09. How is the cross-exchange arbitrage spread calculated?',
      zh: '09. 跨所套利分析仪的溢价与净利是如何计算的？',
      ja: '09. 裁定取引アナライザーの価格差はどのように計算されますか？',
    },
    a: {
      ko: '업비트 원화 시세를 Frankfurter 실시간 USD/KRW 환율로 달러 환산한 뒤 바이낸스 USDT 가격과 비교하고, 왕복 수수료 및 전송 비용(0.22%)을 차감해 이론적 순차익을 계산합니다.',
      en: 'Upbit KRW prices are converted to USD via live Frankfurter FX rates and compared against Binance USDT, then round-trip trading and transfer fees (0.22%) are deducted.',
      zh: '系统将Upbit韩元价格按Frankfurter实时汇率折算为美元后与币安USDT报价对比，并扣除双边交易与转账费用(0.22%)得出理论净收益。',
      ja: 'Upbitのウォン価格をFrankfurterのリアルタイム為替でドル換算しBinance価格と比較した上で、往復手数料と送金コスト(0.22%)を差し引いて算出します。',
    },
  },
  {
    id: 10,
    category: 'security',
    q: {
      ko: '10. 관리자 긴급 정지(Kill Switch)는 어떤 역할을 하나요?',
      en: '10. What does the Admin Kill Switch do?',
      zh: '10. 管理员紧急停止开关(Kill Switch)有什么作用？',
      ja: '10. 管理者キルスイッチはどのような機能ですか？',
    },
    a: {
      ko: '시장 급락이나 API 이상 징후가 감지될 때 최고 관리자가 즉시 플랫폼 내 모든 자동매매 봇을 일시 정지시키고 신규 주문 실행을 원천 차단하는 안전장치입니다.',
      en: 'During flash crashes or API anomalies, a Super Admin can engage the Kill Switch to immediately pause all automated bots and block new order executions platform-wide.',
      zh: '当市场剧烈波动或接口出现异常时，超级管理员可一键开启Kill Switch，立即暂停全平台所有自动交易机器人并拦截新订单。',
      ja: '相場急変やAPI異常時に最高管理者がワンクリックで全自動売買ボットを一時停止し、新規注文を即時遮断する安全装置です。',
    },
  },
  {
    id: 11,
    category: 'platform',
    q: {
      ko: '11. PC 화면과 모바일 화면의 UI 구조가 왜 다른가요?',
      en: '11. Why do Desktop and Mobile have different UI layouts?',
      zh: '11. 为什么PC端与手机端的界面结构有所区分？',
      ja: '11. PC画面とモバイル画面でUI構造が異なるのはなぜですか？',
    },
    a: {
      ko: 'PC에서는 넓은 가로 화면을 100% 활용한 고밀도 다중 패널(차트·호가창·주문·미체결 동시 표시)을 제공하고, 모바일에서는 엄지손가락 중심의 빠른 스크롤과 큰 실행 버튼 UI를 제공하기 때문입니다.',
      en: 'Desktop maximizes full horizontal width with dense multi-panel trading telemetry, while Mobile prioritizes one-handed thumb navigation, vertical scrolling, and large action buttons.',
      zh: 'PC端充分利用宽屏提供高密度专业多面板交易视图，而手机端则针对单手拇指操作优化，采用流畅竖向滚动与大尺寸执行按钮。',
      ja: 'PCでは横幅を最大限に活かした高密度な多パネル取引画面を、モバイルでは親指操作と縦スクロールに適したアクション重視UIを提供するためです。',
    },
  },
  {
    id: 12,
    category: 'platform',
    q: {
      ko: '12. 주간 모드와 야간 모드 전환 시 가독성은 어떻게 보장되나요?',
      en: '12. How is contrast maintained across Day and Night modes?',
      zh: '12. 日间模式与夜间模式切换时如何保障文字清晰度？',
      ja: '12. 昼間モードと夜間モードの視認性はどのように保たれていますか？',
    },
    a: {
      ko: '주간 모드는 부드러운 미색 캔버스(#F4F6F9)와 진한 차콜 텍스트(#1A1D24)를 사용하고, 야간 모드는 순수 블랙/화이트를 배제한 딥 슬레이트(#111318)와 고대비 미색 텍스트로 눈의 피로를 줄였습니다.',
      en: 'Day mode pairs soft cool slate (#F4F6F9) with crisp charcoal typography (#1A1D24), while Night mode pairs deep slate (#111318) with high-contrast off-white text to eliminate glare.',
      zh: '日间模式采用柔和浅灰底色(#F4F6F9)搭配深炭黑文字(#1A1D24)，夜间模式采用深邃暗灰(#111318)与高对比亮色文字，彻底消除白边刺眼与文字模糊。',
      ja: '昼間モードは目に優しいライトグレー(#F4F6F9)と濃紺文字(#1A1D24)、夜間モードはディープスレート(#111318)と高コントラスト文字で視認性を確保しています。',
    },
  },
  {
    id: 13,
    category: 'platform',
    q: {
      ko: '13. 4개 국어(한국어·영어·중국어·일본어) 전환 시 모든 항목이 번역되나요?',
      en: '13. Are all pages and FAQs translated when switching languages?',
      zh: '13. 切换中/英/韩/日四种语言时，所有页面和FAQ都会同步翻译吗？',
      ja: '13. 4言語（日・英・韓・中）を切り替えると全ページとFAQが翻訳されますか？',
    },
    a: {
      ko: '네. 로그인 화면, 메뉴, 버튼, 드롭다운 하위 메뉴, 커뮤니티, 관리자 페이지, 채팅창 및 FAQ 30개 문항까지 선택 언어에 맞춰 100% 전환되며 코인 티커(BTC/USDT 등)만 원문을 유지합니다.',
      en: 'Yes. Login screens, menus, buttons, dropdowns, community posts, admin console, support chat, and all 30 FAQs switch 100% to your chosen language while keeping canonical tickers like BTC/USDT.',
      zh: '是的。登录页、导航、按钮、下拉子菜单、社区帖子、管理后台、客服聊天及全部30条FAQ均100%随语言切换，仅保留BTC/USDT等标准代码。',
      ja: 'はい。ログイン画面、メニュー、ボタン、ドロップダウン、コミュニティ、管理画面、チャット、FAQ30問まで選択言語へ100%切り替わります。',
    },
  },
  {
    id: 14,
    category: 'security',
    q: {
      ko: '14. 왼쪽 하단 채팅창의 자동번역과 음성/영상 통화는 어떻게 사용하나요?',
      en: '14. How do I use auto-translation and voice/video calls in the Support Chat?',
      zh: '14. 如何使用左下角客服聊天框的自动翻译和音视频通话功能？',
      ja: '14. 左下チャットウィンドウの自動翻訳や音声・ビデオ通話の使い方は？',
    },
    a: {
      ko: '좌측 하단 티파니 블루 아이콘을 클릭해 채팅창을 열고 자동번역 스위치를 켜면 메시지가 실시간 번역됩니다. 상단의 음성/영상 아이콘으로 WebRTC 통화를 시작하거나 30초 음성 녹음, 사진·파일 전송도 가능합니다.',
      en: 'Click the Tiffany Blue icon at bottom-left, toggle Auto-Translate for live message translation, use top icons for WebRTC voice/video calls, or attach photos, files, and 30s voice notes.',
      zh: '点击左下角蒂芙尼蓝图标打开聊天框，开启自动翻译即可实时翻译对话；点击顶部电话或视频图标可发起WebRTC通话，亦支持30秒语音录制与图片文件发送。',
      ja: '左下のティファニーブルーアイコンからチャットを開き、自動翻訳をオンにするとリアルタイム翻訳されます。上部アイコンでWebRTC音声/ビデオ通話、30秒録音、画像送信も可能です。',
    },
  },
  {
    id: 15,
    category: 'platform',
    q: {
      ko: '15. 커뮤니티에서 "문의"나 "전화걸기" 버튼을 누르면 어떻게 되나요?',
      en: '15. What happens when I click Inquiry or Call in the Community tab?',
      zh: '15. 在社区页面点击“咨询”或“拨打电话”按钮会怎样？',
      ja: '15. コミュニティで「お問い合わせ」や「電話をかける」を押すとどうなりますか？',
    },
    a: {
      ko: '커뮤니티 게시물의 문의 버튼은 좌측 하단 상담 채팅창을 즉시 열어 해당 주제 문의 메시지를 연결하고, 전화걸기 버튼은 채팅창을 열면서 음성통화 오버레이를 바로 시작합니다.',
      en: 'Clicking Inquiry opens the bottom-left chat window pre-linked to that post topic, while clicking Call opens the chat window and launches the Voice Call overlay immediately.',
      zh: '点击“咨询”会直接打开左下角聊天框并关联该帖子主题；点击“拨打电话”则会同步打开聊天框并立即启动语音通话界面。',
      ja: '「お問い合わせ」は左下チャットを開いて該当トピックを連携し、「電話をかける」はチャットを開くと同時に音声通話オーバーレイを起動します。',
    },
  },
  {
    id: 16,
    category: 'security',
    q: {
      ko: '16. 채팅 대화 기록을 삭제하려면 어떻게 해야 하나요?',
      en: '16. How can I delete or clear my chat history?',
      zh: '16. 如何清空或删除客服聊天记录？',
      ja: '16. チャット履歴を削除するにはどうすればよいですか？',
    },
    a: {
      ko: '좌측 하단 채팅창 입력창 왼쪽의 휴지통 아이콘을 클릭하면 현재 계정의 채팅 대화 내역이 즉시 삭제됩니다.',
      en: 'Click the trash icon located to the left of the chat input box to permanently clear your conversation history.',
      zh: '点击聊天输入框左侧的垃圾桶图标，即可立即清空当前账号的聊天对话记录。',
      ja: 'チャット入力欄の左側にあるゴミ箱アイコンをクリックすると、現在の会話履歴が即座に削除されます。',
    },
  },
  {
    id: 17,
    category: 'trading',
    q: {
      ko: '17. 호가창 매수/매도 잔량 불균형(Orderbook Imbalance)이란 무엇인가요?',
      en: '17. What is Orderbook Imbalance?',
      zh: '17. 什么是盘口买卖失衡度 (Orderbook Imbalance)？',
      ja: '17. 板情報の売買不均衡 (Orderbook Imbalance) とは何ですか？',
    },
    a: {
      ko: '상위 15개 매수 호가 총액과 매도 호가 총액의 비중을 비교해 단기 매수 압력이 우세한지(50% 초과) 매도 압력이 우세한지(50% 미만) 보여주는 지표입니다.',
      en: 'It measures total bid liquidity versus ask liquidity across the top 15 levels to gauge short-term buying pressure (>50%) or selling pressure (<50%).',
      zh: '通过对比前15档买盘与卖盘挂单总额占比，衡量短期买方支撑力度(>50%)或卖方抛压(<50%)的领先指标。',
      ja: '上位15本の買い板総額と売り板総額の比率を比較し、短期的な買い圧力(>50%)と売り圧力(<50%)を測る指標です。',
    },
  },
  {
    id: 18,
    category: 'trading',
    q: {
      ko: '18. 지정가 주문과 시장가 주문의 차이는 무엇인가요?',
      en: '18. What is the difference between Limit and Market orders?',
      zh: '18. 限价单与市价单有什么区别？',
      ja: '18. 指値注文と成行注文の違いは何ですか？',
    },
    a: {
      ko: '시장가 주문은 현재 실시간 시세로 즉시 체결되어 거래 원장에 반영되며, 지정가 주문은 원하는 가격을 설정해 미체결 주문 목록에 등록(언제든 취소 가능)합니다.',
      en: 'Market orders fill immediately at the live market price, while Limit orders sit in Open Orders at your target price and can be cancelled anytime.',
      zh: '市价单按当前实时最优价格立即成交并记入账本；限价单按您设定的价格挂单等待成交，可随时撤单返还余额。',
      ja: '成行注文は現在価格で即座に約定し元帳に反映され、指値注文は指定価格で未約定リストに登録（いつでも取消可能）されます。',
    },
  },
  {
    id: 19,
    category: 'trading',
    q: {
      ko: '19. 복식부기 거래 원장(Double-Entry Ledger)은 왜 필요한가요?',
      en: '19. Why does the platform use a Double-Entry Ledger?',
      zh: '19. 平台为什么采用复式记账交易账本？',
      ja: '19. なぜ複式簿記元帳（Double-Entry Ledger）を採用しているのですか？',
    },
    a: {
      ko: 'Peatio 기반 거래소 회계 표준을 따라 모든 입출금·체결·수수료 변동 내역을 자산 증감과 잔고로 기록하여 잔고 불일치와 중복 주문을 방지합니다.',
      en: 'Following Peatio accounting standards, every deposit, withdrawal, and trade fill records exact debit/credit deltas and post-balances to prevent balance drift.',
      zh: '遵循Peatio交易所会计规范，每笔充提、成交与手续费变动都会精准记录资产增减和结余，杜绝账目偏差。',
      ja: 'Peatio取引所会計標準に基づき、全入出金・約定・手数料の増減と残高を厳密に記録し、残高不整合を防ぐためです。',
    },
  },
  {
    id: 20,
    category: 'trading',
    q: {
      ko: '20. DEX 토큰 스왑 견적은 어떤 원리로 계산되나요?',
      en: '20. How is the DEX Token Swap quote calculated?',
      zh: '20. DEX 代币兑换报价是如何计算的？',
      ja: '20. DEXトークンスワップの見積もりはどの原理で計算されますか？',
    },
    a: {
      ko: 'Uniswap v3 스타일 유동성 풀 공식(x * y = k)을 기반으로 실시간 시장 가격 대비 예상 수령 수량, 예상 슬리피지 및 네트워크 가스비를 투명하게 계산합니다.',
      en: 'Using constant-product AMM math (x * y = k) inspired by Uniswap v3, it estimates output tokens, price impact slippage, and estimated gas cost.',
      zh: '基于Uniswap v3风格的恒定乘积流动性池公式(x * y = k)，透明计算兑换预计可得数量、价格滑点与Gas费用。',
      ja: 'Uniswap v3風の流動性プール式(x * y = k)に基づき、実勢価格に対する受取予定数量・スリッページ・ガス代を算出します。',
    },
  },
  {
    id: 21,
    category: 'trading',
    q: {
      ko: '21. P2P 에스크로 거래는 어떻게 동작하나요?',
      en: '21. How does the P2P Escrow board work?',
      zh: '21. P2P 托管交易板块如何运作？',
      ja: '21. P2Pエスクロー取引ボードはどのように機能しますか？',
    },
    a: {
      ko: 'Bisq 분산 P2P 모델을 참고하여 매도·매수자의 호가 오더를 조회하고 에스크로 보호 거래를 요청할 수 있는 안전 거래 인터페이스를 제공합니다.',
      en: 'Inspired by Bisq decentralized P2P workflows, users can browse verified peer offers and initiate escrow-protected trade requests.',
      zh: '参考Bisq去中心化P2P托管机制，用户可浏览交易对手挂单并发起受托管保护的P2P交易请求。',
      ja: 'Bisq分散型P2Pモデルを参考に、ピア間の提示オファーを閲覧しエスクロー保護付き取引リクエストを作成できます。',
    },
  },
  {
    id: 22,
    category: 'ai',
    q: {
      ko: '22. AI 투자전략 토론(상승·하락·위험관리)은 무엇인가요?',
      en: '22. What is the AI Multi-Agent Strategy Debate?',
      zh: '22. 什么是AI多空策略辩论（趋势/反转/风控）？',
      ja: '22. AI戦略ディベート（強気・弱気・リスク管理）とは何ですか？',
    },
    a: {
      ko: '단일 편향된 예측을 피하기 위해 추세 에이전트, 역추세 에이전트, 위험관리 에이전트가 동일 시장 지표에 대해 상반된 근거와 포지션 한도를 동시에 제시합니다.',
      en: 'To avoid one-sided bias, Trend, Counter-Trend, and Risk Management agents present competing evidence and position sizing guidance on the same live data.',
      zh: '为避免单一视角偏见，趋势、反转与风控三个智能体会针对同一实时行情给出多空对比论据及仓位风险提示。',
      ja: '単一視点の偏りを防ぐため、トレンド・逆張り・リスク管理の3エージェントが同一データから多角的な根拠とリスク助言を提示します。',
    },
  },
  {
    id: 23,
    category: 'ai',
    q: {
      ko: '23. 전략 마켓플레이스의 전략을 바로 실행할 수 있나요?',
      en: '23. Can I clone strategies from the Strategy Marketplace?',
      zh: '23. 可以直接克隆策略市场中的策略来运行吗？',
      ja: '23. 戦略マーケットプレイスの戦略をそのまま複製できますか？',
    },
    a: {
      ko: '네. 마켓플레이스에서 검증 지표가 공개된 전략의 "내 봇으로 복제" 버튼을 누르면 즉시 자동매매 봇 관제센터에 추가되어 모의 실행됩니다.',
      en: 'Yes. Clicking "Clone to My Bots" on any marketplace strategy adds it directly to your Bot Control Center in paper-trading mode.',
      zh: '可以。在策略市场中点击“克隆到我的机器人”，即可将该策略直接添加至您的自动交易控制中心开始模拟运行。',
      ja: 'はい。「自分のボットに複製」を押すと、即座に自動売買ボット管制センターに追加され模擬実行されます。',
    },
  },
  {
    id: 24,
    category: 'security',
    q: {
      ko: '24. 회원 로그인과 게스트 체험모드의 차이는 무엇인가요?',
      en: '24. What is the difference between Member Login and Guest Trial?',
      zh: '24. 会员登录与游客体验模式有什么区别？',
      ja: '24. 会員ログインとゲスト体験モードの違いは何ですか？',
    },
    a: {
      ko: '이메일·소셜 로그인 회원은 본인 계정에 매매 내역·봇·커뮤니티 활동이 지속 저장되며, 게스트 체험모드는 별도 가입 없이 즉시 모든 기능을 테스트할 수 있습니다.',
      en: 'Member accounts persist orders, bots, and posts across sessions under your profile, while Guest Trial gives instant one-click access without registration.',
      zh: '邮箱或社交账号登录后，您的委托、机器人与发帖记录将持久保存；游客体验模式则无需注册即可一键体验全平台功能。',
      ja: '会員ログインは注文やボット履歴がアカウントに継続保存され、ゲスト体験モードは登録不要ですぐに全機能を試用できます。',
    },
  },
  {
    id: 25,
    category: 'security',
    q: {
      ko: '25. 최고 관리자(SuperAdmin) 계정은 어떤 기능을 수행하나요?',
      en: '25. What privileges does the SuperAdmin console provide?',
      zh: '25. 超级管理员(SuperAdmin)后台具备哪些权限功能？',
      ja: '25. 最高管理者（SuperAdmin）コンソールでは何ができますか？',
    },
    a: {
      ko: '첫 화면의 관리자 로그인을 통해 인증하면 전체 회원 상태 관리, OpenSanctions/Yente 스타일 KYC 심사, 전역 Kill Switch 제어, 최대 주문 한도 설정, 고객 채팅 실시간 답변 및 캐시 초기화를 수행할 수 있습니다.',
      en: 'SuperAdmin login unlocks user suspension/activation, KYC/sanctions review, Global Kill Switch control, max order/loss limits, live support replies, and market cache purging.',
      zh: '在首页通过管理员通道登录后，可执行用户状态管理、KYC/制裁筛查、全局Kill Switch开关、订单限额配置、客服实时回复及行情缓存清理。',
      ja: '初回画面の管理者ログイン後、会員状態管理、KYC/制裁審査、全体キルスイッチ制御、注文上限設定、顧客チャット返信、キャッシュ消去が行えます。',
    },
  },
  {
    id: 26,
    category: 'security',
    q: {
      ko: '26. API 키나 비밀번호 보안은 어떻게 관리되나요?',
      en: '26. How are credentials and sessions secured?',
      zh: '26. 密码与会话安全是如何保护的？',
      ja: '26. パスワードとセッションのセキュリティはどう保護されていますか？',
    },
    a: {
      ko: '모든 비밀번호는 서버 측 scrypt/PBKDF2 솔트 해시로 검증되며, 세션 인증은 서버 서명 Bearer 토큰을 메모리에서 검증해 클라이언트 노출을 차단합니다.',
      en: 'Passwords are verified exclusively on the server using salted scrypt/PBKDF2 hashes, and authenticated API calls require server-signed Bearer tokens kept in memory.',
      zh: '所有密码均在服务器端使用加盐scrypt/PBKDF2哈希校验，受保护接口通过服务器签名的Bearer令牌验证，不在前端明文暴露密钥。',
      ja: 'パスワードはサーバー側のソルト付きscrypt/PBKDF2ハッシュで検証され、保護APIはメモリ上のサーバー署名Bearerトークンで認証されます。',
    },
  },
  {
    id: 27,
    category: 'platform',
    q: {
      ko: '27. 외부 무료 시세 API가 일시 제한되면 어떻게 표시되나요?',
      en: '27. What happens if an external public market API is temporarily unreachable?',
      zh: '27. 如果外部免费行情API暂时受限或不可达，平台会如何处理？',
      ja: '27. 外部無料相場APIが一時的に制限された場合はどうなりますか？',
    },
    a: {
      ko: 'Binance -> CoinGecko -> OKX 순으로 무료 공개 API 자동 페일오버가 작동하며, 모든 외부 API가 차단된 환경일 경우 숨기지 않고 "오프라인 캐시 스냅샷" 상태를 명확히 표시합니다.',
      en: 'The gateway fails over automatically across Binance, CoinGecko, and OKX public endpoints; if all external networks are blocked, it explicitly displays the Offline Snapshot status.',
      zh: '网关会自动在Binance、CoinGecko与OKX公开接口间切换；若外部网络被完全隔离，界面会明确标注“离线缓存快照”状态而绝不伪装实时数据。',
      ja: 'Binance→CoinGecko→OKXの順で自動フェイルオーバーし、全外部通信が遮断されている場合は隠さずに「オフラインキャッシュ」状態を明示します。',
    },
  },
  {
    id: 28,
    category: 'platform',
    q: {
      ko: '28. Cloudflare Pages + Workers 배포 시 캐시 충돌 문제는 없나요?',
      en: '28. How are Cloudflare Pages + Workers caching issues prevented?',
      zh: '28. 部署到 Cloudflare Pages + Workers 时如何避免缓存冲突？',
      ja: '28. Cloudflare Pages + Workers 展開時のキャッシュ問題はどう防いでいますか？',
    },
    a: {
      ko: 'index.html은 no-cache/must-revalidate 정책으로 최신 버전을 보장하고, 해시가 포함된 정적 번들(/assets/*)만 장기 캐싱하며, /api/* 동적 주문·인증 경로는 Cache-Control: no-store를 적용했습니다.',
      en: 'HTML enforces must-revalidate, hashed /assets/* bundles use immutable long caching, and dynamic /api/* auth/order routes enforce Cache-Control: no-store via _headers and worker.ts.',
      zh: 'index.html配置must-revalidate确保版本实时更新，仅对带哈希的/assets/*静态资源启用长缓存，/api/*动态交易与认证接口强制no-store。',
      ja: 'HTMLにはmust-revalidateを適用して旧版残存を防ぎ、ハッシュ付き/assets/*のみ長期キャッシュ、/api/*はno-storeを設定しています。',
    },
  },
  {
    id: 29,
    category: 'trading',
    q: {
      ko: '29. 주문 실행 시 과도한 금액 실수를 막는 장치가 있나요?',
      en: '29. Are there safeguards against oversized orders?',
      zh: '29. 是否有防止误下超大额订单的风控保护？',
      ja: '29. 誤って過大な注文を出すのを防ぐ保護機能はありますか？',
    },
    a: {
      ko: '네. 관리자가 설정한 1회 최대 주문 한도(기본 500,000 USDT)와 잔고 검증을 서버에서 통과해야만 주문이 체결되며, 초과 시 즉시 거절 메시지를 반환합니다.',
      en: 'Yes. The server validates available paper balance and enforces the administrator-configured Max Order Limit (default 500,000 USDT) before accepting any order.',
      zh: '有的。服务器在撮合前会校验可用余额及管理员设定的单笔最大订单限额（默认500,000 USDT），超出即刻拦截提示。',
      ja: 'はい。サーバー側で残高と管理者設定の最大注文上限（初期値500,000 USDT）を検証し、超過注文は即座に拒否されます。',
    },
  },
  {
    id: 30,
    category: 'platform',
    q: {
      ko: '30. 대시보드에서 예약한 서비스나 작성한 데이터는 유지되나요?',
      en: '30. Are service reservations, orders, and community posts persisted?',
      zh: '30. 在仪表盘预约的服务、订单和社区发帖会保存吗？',
      ja: '30. ダッシュボードで予約したサービスや注文・投稿は保存されますか？',
    },
    a: {
      ko: '네. 모든 예약, 주문, 원장, 백테스트 결과, 커뮤니티 게시글 및 상담 내역은 서버 데이터베이스와 브라우저 저장소에 실시간 반영되어 즉시 확인하고 관리할 수 있습니다.',
      en: 'Yes. Reservations, paper orders, ledger entries, backtest runs, community posts, and support messages are persisted in real time and accessible immediately.',
      zh: '是的。所有服务预约、模拟订单、账本记录、回测结果、社区发帖与客服消息均实时持久化保存，可随时查看和管理。',
      ja: 'はい。予約履歴、模擬注文、元帳、バックテスト結果、コミュニティ投稿、チャット履歴はリアルタイムで保存・反映されます。',
    },
  },
];
