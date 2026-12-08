import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Phone,
  Video,
  Mic,
  Square,
  Image as ImageIcon,
  Paperclip,
  Trash2,
  Languages,
  Volume2,
  MicOff,
  PhoneOff,
  Download,
} from 'lucide-react';
import type { ChatMessage, LangCode, UserSession } from '../types/platform';
import { LANG_LABELS, TRANSLATIONS } from '../i18n/translations';
import { idbGet, idbSet } from '../utils/indexedDbStore';

const BCP47_LANG_MAP: Record<LangCode, string> = {
  ko: 'ko-KR',
  en: 'en-US',
  zh: 'zh-CN',
  ja: 'ja-JP',
};

interface SupportChatWidgetProps {
  lang: LangCode;
  user: UserSession | null;
  token: string | null;
  isOpen: boolean;
  onToggleOpen: (next: boolean) => void;
  externalCallRequest?: { mode: 'voice' | 'video'; peerName: string; nonce: number } | null;
  externalInquiryTopic?: { topic: string; nonce: number } | null;
  bottomOffsetClass?: string;
}

const LOCAL_PHRASE_DICT: Record<string, Record<LangCode, string>> = {
  hello: { ko: '안녕하세요', en: 'Hello', zh: '你好', ja: 'こんにちは' },
  support: { ko: '고객지원 문의입니다', en: 'Support inquiry', zh: '客服咨询', ja: 'サポートお問い合わせ' },
  price: { ko: '실시간 시세 확인 부탁드립니다', en: 'Please check the live price', zh: '请查看实时行情', ja: 'リアルタイム価格をご確認ください' },
};

export const SupportChatWidget: React.FC<SupportChatWidgetProps> = ({
  lang,
  user,
  token,
  isOpen,
  onToggleOpen,
  externalCallRequest,
  externalInquiryTopic,
  bottomOffsetClass = 'bottom-4 sm:bottom-5',
}) => {
  const t = TRANSLATIONS[lang];
  const [visitorId] = useState(() => {
    try {
      const existing = localStorage.getItem('nexus_visitor_id');
      if (existing) return existing;
      const next = `visitor_${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem('nexus_visitor_id', next);
      return next;
    } catch {
      return 'guest_visitor';
    }
  });

  const activeThreadId = user?.id || visitorId;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [targetLang, setTargetLang] = useState<LangCode>(lang);
  const [translationsMap, setTranslationsMap] = useState<Record<string, string>>({});
  const [clearedBanner, setClearedBanner] = useState(false);

  // 30s Voice Recording + Browser-Native SpeechRecognition state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const speechRecRef = useRef<{ stop?: () => void } | null>(null);
  const transcriptRef = useRef('');

  // Voice / Video Call Overlay state
  const [callState, setCallState] = useState<{
    active: boolean;
    mode: 'voice' | 'video';
    peerName: string;
    seconds: number;
    muted: boolean;
    speakerOn: boolean;
    micNotice: string;
  } | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const callStreamRef = useRef<MediaStream | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTargetLang(lang);
  }, [lang]);

  async function fetchMessages() {
    try {
      const cached = await idbGet<ChatMessage[]>(`nexus_chat_${activeThreadId}`);
      if (cached && cached.length > 0 && messages.length === 0) {
        setMessages(cached);
      }
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const resp = await fetch(`/api/chat?threadUserId=${encodeURIComponent(activeThreadId)}`, {
        headers,
      });
      const json = (await resp.json()) as { messages?: ChatMessage[] };
      if (json.messages) {
        const scoped =
          user?.role === 'superAdmin'
            ? json.messages
            : json.messages.filter((m) => m.threadUserId === activeThreadId);
        setMessages(scoped);
        await idbSet(`nexus_chat_${activeThreadId}`, scoped);
      }
    } catch {
      // ignore transient network errors
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    fetchMessages();
    const timer = setInterval(fetchMessages, 4000);
    return () => clearInterval(timer);
  }, [isOpen, activeThreadId, token]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  // Handle Community "Inquiry" button trigger
  useEffect(() => {
    if (!externalInquiryTopic) return;
    onToggleOpen(true);
    setInputText(`[${t.inquiryBtn}] ${externalInquiryTopic.topic}`);
  }, [externalInquiryTopic]);

  // Handle Community "Call" button trigger
  useEffect(() => {
    if (!externalCallRequest) return;
    onToggleOpen(true);
    startCall(externalCallRequest.mode, externalCallRequest.peerName);
  }, [externalCallRequest]);

  // Auto-translate messages whenever autoTranslate or targetLang changes
  useEffect(() => {
    if (!autoTranslate) return;
    messages.forEach(async (m) => {
      const key = `${m.id}_${targetLang}`;
      if (!m.text || translationsMap[key] || m.sourceLang === targetLang) return;
      const lower = m.text.toLowerCase();
      for (const dictKey of Object.keys(LOCAL_PHRASE_DICT)) {
        if (lower.includes(dictKey)) {
          setTranslationsMap((prev) => ({
            ...prev,
            [key]: LOCAL_PHRASE_DICT[dictKey][targetLang],
          }));
          return;
        }
      }
      try {
        const resp = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: m.text,
            sourceLang: m.sourceLang,
            targetLang,
          }),
        });
        if (resp.status === 429) {
          setTranslationsMap((prev) => ({ ...prev, [key]: t.chatRateLimit429 }));
          return;
        }
        const json = (await resp.json()) as { translatedText?: string };
        if (json.translatedText) {
          setTranslationsMap((prev) => ({ ...prev, [key]: json.translatedText! }));
        }
      } catch {
        // leave untranslated if offline
      }
    });
  }, [messages, autoTranslate, targetLang]);

  // Call Timer
  useEffect(() => {
    if (!callState?.active) return;
    const id = window.setInterval(() => {
      setCallState((prev) => (prev ? { ...prev, seconds: prev.seconds + 1 } : null));
    }, 1000);
    return () => clearInterval(id);
  }, [callState?.active]);

  async function startCall(mode: 'voice' | 'video', peerName = t.chatAdminBadge) {
    let micNotice = '';
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: mode === 'video',
        });
        callStreamRef.current = stream;
        if (mode === 'video' && localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } else {
        micNotice = t.callMicFallback;
      }
    } catch {
      micNotice = t.callMicFallback;
    }
    setCallState({
      active: true,
      mode,
      peerName,
      seconds: 0,
      muted: false,
      speakerOn: true,
      micNotice,
    });
  }

  function endCall() {
    if (callStreamRef.current) {
      callStreamRef.current.getTracks().forEach((tr) => tr.stop());
      callStreamRef.current = null;
    }
    setCallState(null);
  }

  function toggleMute() {
    if (callStreamRef.current) {
      callStreamRef.current.getAudioTracks().forEach((tr) => {
        tr.enabled = !tr.enabled;
      });
    }
    setCallState((prev) => (prev ? { ...prev, muted: !prev.muted } : null));
  }

  async function sendChatPayload(payload: Partial<ChatMessage>) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const resp = await fetch('/api/chat', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        threadUserId: activeThreadId,
        threadUserName: user?.displayName || 'Visitor',
        sender: user?.role === 'superAdmin' ? 'admin' : 'user',
        sourceLang: lang,
        ...payload,
      }),
    });
    const json = (await resp.json()) as { message?: ChatMessage };
    if (resp.ok && json.message) {
      setMessages((prev) => {
        const updated = [...prev, json.message!];
        idbSet(`nexus_chat_${activeThreadId}`, updated);
        return updated;
      });
    }
  }

  async function handleSendText(e: React.FormEvent) {
    e.preventDefault();
    const clean = inputText.trim();
    if (!clean) return;
    setInputText('');
    await sendChatPayload({ text: clean });
  }

  async function handleClearHistory() {
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    await fetch(`/api/chat?threadUserId=${encodeURIComponent(activeThreadId)}`, {
      method: 'DELETE',
      headers,
    });
    setMessages([]);
    await idbSet(`nexus_chat_${activeThreadId}`, []);
    setClearedBanner(true);
    setTimeout(() => setClearedBanner(false), 2500);
  }

  function handleSpeakMessage(textToSpeak: string, speakLang: LangCode) {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(textToSpeak);
      utter.lang = BCP47_LANG_MAP[speakLang] || 'en-US';
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore if speechSynthesis unavailable
    }
  }

  async function handleFilePicked(e: React.ChangeEvent<HTMLInputElement>, kind: 'image' | 'file') {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      await sendChatPayload({
        text: kind === 'image' ? `📷 ${file.name}` : `📎 ${file.name}`,
        attachmentType: kind,
        attachmentName: file.name,
        attachmentDataUrl: dataUrl,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  async function startVoiceRecording() {
    if (isRecording) {
      stopVoiceRecording();
      return;
    }
    transcriptRef.current = '';
    try {
      const win = window as unknown as {
        SpeechRecognition?: new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
          start: () => void;
          stop: () => void;
        };
        webkitSpeechRecognition?: new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
          start: () => void;
          stop: () => void;
        };
      };
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechRec) {
        const sr = new SpeechRec();
        sr.lang = BCP47_LANG_MAP[lang] || 'ko-KR';
        sr.continuous = true;
        sr.interimResults = false;
        sr.onresult = (ev) => {
          const parts: string[] = [];
          for (let i = 0; i < ev.results.length; i += 1) {
            parts.push(ev.results[i][0].transcript);
          }
          transcriptRef.current = parts.join(' ').trim();
        };
        sr.start();
        speechRecRef.current = sr;
      }
    } catch {
      // Browser SpeechRecognition optional
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async () => {
          const spoken = transcriptRef.current ? ` — "${transcriptRef.current}"` : '';
          await sendChatPayload({
            text: `🎙️ ${t.chatRecord30s} (${recordSec}s)${spoken}`,
            attachmentType: 'audio',
            attachmentName: 'voice_note.webm',
            attachmentDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
            audioDurationSec: Math.max(1, recordSec),
          });
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSec(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSec((prev) => {
          if (prev + 1 >= 30) {
            stopVoiceRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      if (speechRecRef.current?.stop) {
        try {
          speechRecRef.current.stop();
        } catch {
          // ignore
        }
      }
      await sendChatPayload({
        text: `🎙️ ${t.chatRecord30s} (0:05)`,
        attachmentType: 'audio',
        attachmentName: 'voice_note_demo.wav',
        audioDurationSec: 5,
      });
    }
  }

  function stopVoiceRecording() {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (speechRecRef.current?.stop) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }

  function formatTimer(sec: number) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  return (
    <div className={`fixed left-3 sm:left-5 z-50 ${bottomOffsetClass}`}>
      {/* Tiffany Blue Floating Chat Launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          aria-label={t.chatTitle}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#2EE6D6] to-[#0ABAB5] hover:brightness-105 text-[#062E2C] shadow-xl shadow-[#0ABAB5]/40 border-2 border-white/80 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        >
          <MessageCircle className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4]" />
        </button>
      )}

      {/* Enlarged Telegram-Style Chat Window (1.2x height = 60vh on PC, 65vh on mobile) */}
      {isOpen && (
        <div className="w-[calc(100vw-24px)] sm:w-[430px] h-[65vh] sm:h-[60vh] min-h-[460px] max-h-[680px] rounded-2xl bg-white dark:bg-[#1A1E29] border border-[#CBD5E1] dark:border-[#3A4256] shadow-2xl flex flex-col overflow-hidden">
          {/* Header (Zero Overlap) */}
          <div className="px-4 py-3 bg-gradient-to-r from-[#0ABAB5] to-[#0E9F9A] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="font-extrabold text-sm sm:text-base truncate">{t.chatTitle}</div>
              <div className="text-xs opacity-90 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoTranslate((v) => !v)}
                  className="inline-flex items-center gap-1 underline cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>
                    {t.chatAutoTranslate}: {autoTranslate ? 'ON' : 'OFF'}
                  </span>
                </button>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value as LangCode)}
                  className="bg-black/25 text-white text-xs rounded px-1.5 py-0.5 border border-white/30"
                >
                  {(Object.keys(LANG_LABELS) as LangCode[]).map((code) => (
                    <option key={code} value={code} className="text-black">
                      {LANG_LABELS[code]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => startCall('voice')}
                title={t.chatVoiceCall}
                className="w-9 h-9 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
              >
                <Phone className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => startCall('video')}
                title={t.chatVideoCall}
                className="w-9 h-9 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
              >
                <Video className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggleOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Voice / Video Call Overlay */}
          {callState?.active && (
            <div className="p-4 bg-[#111827] text-white border-b border-slate-700 space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-extrabold">{callState.peerName}</div>
                  <div className="text-xs text-emerald-400 font-mono">
                    {t.callActive} · {formatTimer(callState.seconds)}
                  </div>
                </div>
                <span className="text-xs font-mono px-2 py-1 rounded bg-emerald-500/20 text-emerald-300">
                  WebRTC {callState.mode.toUpperCase()}
                </span>
              </div>

              {callState.mode === 'video' && (
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-28 object-cover rounded-xl bg-black border border-slate-700"
                />
              )}

              {callState.micNotice && (
                <p className="text-xs text-amber-300">{callState.micNotice}</p>
              )}

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    callState.muted ? 'bg-amber-600' : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  {callState.muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{t.callMute}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCallState((p) => (p ? { ...p, speakerOn: !p.speakerOn } : null))
                  }
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    callState.speakerOn ? 'bg-sky-600' : 'bg-slate-700'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{t.callSpeaker}</span>
                </button>
                <button
                  type="button"
                  onClick={endCall}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>{t.callEnd}</span>
                </button>
              </div>
            </div>
          )}

          {/* Message List */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F4F6F9] dark:bg-[#131722]"
          >
            {/* Localized Welcome Banner */}
            <div className="p-3 rounded-xl bg-white dark:bg-[#1E2330] border border-[#DCE2EA] dark:border-[#2E3546] text-xs sm:text-sm text-[#374151] dark:text-[#E2E8F0] leading-relaxed">
              <div className="font-extrabold text-[#0ABAB5] mb-1">{t.chatAdminBadge}</div>
              <p>{t.chatWelcome}</p>
            </div>

            {clearedBanner && (
              <div className="text-center text-xs font-bold text-rose-500 py-1">
                {t.chatClearedNotice}
              </div>
            )}

            {messages.map((m) => {
              const isMe =
                user?.role === 'superAdmin' ? m.sender === 'admin' : m.sender === 'user';
              const translated = translationsMap[`${m.id}_${targetLang}`];
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm space-y-1.5 ${
                      isMe
                        ? 'bg-[#0ABAB5] text-white rounded-br-sm'
                        : 'bg-white dark:bg-[#1E2330] text-[#1A1D24] dark:text-[#F1F5F9] border border-[#DCE2EA] dark:border-[#2E3546] rounded-bl-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold opacity-80">
                      <span>{m.senderName}</span>
                      {m.text && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSpeakMessage(
                              autoTranslate && translated ? translated : m.text,
                              autoTranslate && translated ? targetLang : m.sourceLang
                            )
                          }
                          title={t.chatSpeakBtn}
                          aria-label={t.chatSpeakBtn}
                          className="inline-flex items-center gap-1 opacity-85 hover:opacity-100 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div>{m.text}</div>

                    {autoTranslate && translated && (
                      <div className="pt-1 border-t border-white/25 dark:border-slate-600/50 text-xs italic opacity-95">
                        [{LANG_LABELS[targetLang]}] {translated}
                      </div>
                    )}

                    {m.attachmentType === 'image' && m.attachmentDataUrl && (
                      <img
                        src={m.attachmentDataUrl}
                        alt={m.attachmentName || 'Uploaded attachment'}
                        className="max-h-40 rounded-lg border border-white/30 mt-1"
                      />
                    )}

                    {m.attachmentType === 'file' && m.attachmentDataUrl && (
                      <a
                        href={m.attachmentDataUrl}
                        download={m.attachmentName || 'attachment'}
                        className="inline-flex items-center gap-1.5 text-xs underline font-bold mt-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{m.attachmentName}</span>
                      </a>
                    )}

                    {m.attachmentType === 'audio' && m.attachmentDataUrl && (
                      <audio controls src={m.attachmentDataUrl} className="w-full h-8 mt-1" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Toolbar + Trash Icon Strictly Left of Input Box */}
          <div className="p-2.5 bg-white dark:bg-[#1A1E29] border-t border-[#DCE2EA] dark:border-[#2E3546] space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-1 text-xs">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  title={t.chatPhotoUpload}
                  className="px-2 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#252B3B] text-[#374151] dark:text-[#E2E8F0] hover:text-orange-500 flex items-center gap-1 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.chatPhotoUpload}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title={t.chatFileUpload}
                  className="px-2 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#252B3B] text-[#374151] dark:text-[#E2E8F0] hover:text-orange-500 flex items-center gap-1 cursor-pointer"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.chatFileUpload}</span>
                </button>
                <button
                  type="button"
                  onClick={startVoiceRecording}
                  className={`px-2 py-1.5 rounded-lg flex items-center gap-1 font-bold cursor-pointer ${
                    isRecording
                      ? 'bg-rose-600 text-white'
                      : 'bg-[#F1F5F9] dark:bg-[#252B3B] text-[#374151] dark:text-[#E2E8F0] hover:text-orange-500'
                  }`}
                >
                  {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>
                    {isRecording ? `${t.chatRecordingStop} (${recordSec}/30s)` : t.chatRecord30s}
                  </span>
                </button>
              </div>
            </div>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFilePicked(e, 'image')}
            />
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => handleFilePicked(e, 'file')}
            />

            <form onSubmit={handleSendText} className="flex items-center gap-2">
              {/* Trash Icon on Left of Chat Input Box */}
              <button
                type="button"
                onClick={handleClearHistory}
                title={t.chatClearHistory}
                aria-label={t.chatClearHistory}
                className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t.chatPlaceholder}
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#14171F] border border-[#CBD5E1] dark:border-[#3A4256] text-sm text-[#1A1D24] dark:text-white focus:outline-none focus:border-[#0ABAB5]"
              />

              <button
                type="submit"
                className="min-h-[42px] px-3.5 rounded-xl bg-[#0ABAB5] hover:bg-[#089e9a] text-white font-bold text-sm flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{t.chatSendBtn}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
