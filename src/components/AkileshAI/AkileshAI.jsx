import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  History,
  Mic,
  Minimize2,
  Moon,
  Plus,
  Sparkles,
  Square,
  Sun,
  X,
} from 'lucide-react';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import Magnet from '../reactbits/Magnet';
import { usePortfolioActions } from '../../context/PortfolioActionContext';
import aiService from '../../services/aiService';
import AIMessageItem from './AIMessageItem';
import AIVoiceOverlay from './AIVoiceOverlay';
import AIHistoryDrawer from './AIHistoryDrawer';
import './AkileshAI.css';

const AIOrb3D = lazy(() => import('./AIOrb3D'));

const STORAGE_SESSIONS_KEY = 'akilesh_ai_sessions_v1';
const STORAGE_ACTIVE_KEY = 'akilesh_ai_active_session_v1';

const LANGUAGE_OPTIONS = [
  { id: 'auto', label: 'AUTO' },
  { id: 'en', label: 'EN' },
  { id: 'ta', label: 'தமிழ்' },
  { id: 'tanglish', label: 'TANGLISH' },
];

const QUICK_PROMPTS = [
  { label: 'AI projects enna irukku?', prompt: 'AI projects enna irukku?' },
  { label: 'Compare Civiora vs NetSync', prompt: 'Compare Civiora and NetSync side by side' },
  { label: 'அகிலேஷ் பற்றி சொல்லுங்க', prompt: 'அகிலேஷ் பற்றி சொல்லுங்க.' },
  { label: 'SDE vs Data Resumes', prompt: 'Open SDE and Data resumes' },
  { label: 'Send a Message', prompt: 'Help me send a message to Akilesh' },
];

const AGENT_STATUS_LABELS = {
  IDLE: 'Ready',
  LISTENING: 'Listening',
  THINKING: 'Thinking',
  TOOL_EXECUTION: 'Running Tools',
  SPEAKING: 'Responding',
  ERROR: 'Attention',
  SUCCESS: 'Done',
};

function createLocalSessionId() {
  return `ai_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function readLocalCache() {
  try {
    const raw = localStorage.getItem(STORAGE_SESSIONS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalCache(cache) {
  try {
    localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(cache));
  } catch {}
}

export default function AkileshAI({ introRevealed = true, theme = 'dark' }) {
  const portfolioActions = usePortfolioActions();
  const preferredLanguage = portfolioActions?.preferredLanguage || 'auto';
  const setPreferredLanguage = portfolioActions?.setPreferredLanguage;

  const [isOpen, setIsOpen] = useState(false);
  const [orbMounted, setOrbMounted] = useState(false);
  const [agentState, setAgentState] = useState('IDLE');
  const [healthState, setHealthState] = useState('idle'); // idle | warming | ready | offline
  const [sarvamEnabled, setSarvamEnabled] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingId, setIsSpeakingId] = useState(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [conversations, setConversations] = useState([]);

  const [sessionId, setSessionId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_KEY) || createLocalSessionId();
    } catch {
      return createLocalSessionId();
    }
  });

  const [messages, setMessages] = useState(() => {
    const cache = readLocalCache();
    try {
      const active = localStorage.getItem(STORAGE_ACTIVE_KEY);
      if (active && cache[active]?.messages) return cache[active].messages;
    } catch {}
    return [];
  });

  const scrollEndRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);
  const audioLevelRef = useRef(0);
  const recognitionRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const audioElRef = useRef(null);
  const healthWarmedRef = useRef(false);

  const speechSupported = useMemo(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
    []
  );

  // Lazy-mount lightweight 3D orb cleanly after intro reveal
  useEffect(() => {
    if (!introRevealed) return undefined;
    const t = setTimeout(() => setOrbMounted(true), 650);
    return () => clearTimeout(t);
  }, [introRevealed]);

  // Opportunistic backend warm-up once hovered or opened (no continuous polling)
  const warmBackendHealth = useCallback(async () => {
    if (healthWarmedRef.current) return;
    healthWarmedRef.current = true;
    setHealthState('warming');
    const res = await aiService.getHealth();
    if (res?.success) {
      setHealthState('ready');
      setSarvamEnabled(Boolean(res.sarvamConfigured));
    } else {
      setHealthState('offline');
      healthWarmedRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (isOpen) warmBackendHealth();
  }, [isOpen, warmBackendHealth]);

  // Persist current session to localStorage cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, sessionId);
      const cache = readLocalCache();
      if (messages.length > 0) {
        const firstUser = messages.find((m) => m.role === 'user')?.content || 'Conversation';
        cache[sessionId] = {
          sessionId,
          title: firstUser.slice(0, 48),
          messageCount: messages.length,
          lastActiveAt: new Date().toISOString(),
          messages: messages.slice(-30),
        };
        writeLocalCache(cache);
      }
    } catch {}
  }, [sessionId, messages]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isOpen, isStreaming]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => {
          const next = !prev;
          if (next) setTimeout(() => textareaRef.current?.focus(), 140);
          return next;
        });
      } else if (e.key === 'Escape' && isOpen) {
        if (voiceMode) setVoiceMode(false);
        else if (showHistory) setShowHistory(false);
        else setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, voiceMode, showHistory]);

  const refreshConversations = useCallback(async () => {
    const localMap = readLocalCache();
    const localItems = Object.values(localMap);
    const serverItems = await aiService.listConversations();
    const merged = new Map();
    for (const item of localItems) merged.set(item.sessionId, item);
    for (const item of serverItems) merged.set(item.sessionId, item);
    const list = Array.from(merged.values()).sort(
      (a, b) => new Date(b.lastActiveAt || 0).getTime() - new Date(a.lastActiveAt || 0).getTime()
    );
    setConversations(list.slice(0, 20));
  }, []);

  useEffect(() => {
    if (showHistory) refreshConversations();
  }, [showHistory, refreshConversations]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    setIsSpeakingId(null);
    setAgentState((prev) => (prev === 'SPEAKING' ? 'IDLE' : prev));
  }, []);

  const speakText = useCallback(
    async (text, msgId = 'voice', langHint = 'en') => {
      if (typeof window === 'undefined' || !text) return;
      stopSpeaking();
      const plain = text
        .replace(/[#*_`>\[\]]+/g, ' ')
        .replace(/\((https?:\/\/[^\s)]+)\)/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 700);
      if (!plain) return;

      // Try Sarvam AI TTS backend when configured
      if (sarvamEnabled) {
        const ttsRes = await aiService.synthesizeVoiceTTS({ text: plain, language: langHint });
        if (ttsRes?.success && ttsRes?.audioBase64) {
          try {
            const audio = new Audio(`data:${ttsRes.mimeType || 'audio/wav'};base64,${ttsRes.audioBase64}`);
            audioElRef.current = audio;
            setIsSpeakingId(msgId);
            setAgentState('SPEAKING');
            audio.onended = () => {
              setIsSpeakingId(null);
              setAgentState('IDLE');
            };
            await audio.play();
            return;
          } catch {}
        }
      }

      if (!window.speechSynthesis) return;
      const utter = new SpeechSynthesisUtterance(plain);
      utter.lang = langHint === 'ta' ? 'ta-IN' : 'en-IN';
      utter.rate = 1.01;
      utter.onstart = () => {
        setIsSpeakingId(msgId);
        setAgentState('SPEAKING');
      };
      utter.onend = () => {
        setIsSpeakingId(null);
        setAgentState('IDLE');
      };
      utter.onerror = () => {
        setIsSpeakingId(null);
        setAgentState('IDLE');
      };
      window.speechSynthesis.speak(utter);
    },
    [sarvamEnabled, stopSpeaking]
  );

  const handleSpeakToggle = useCallback(
    (msg) => {
      if (isSpeakingId === msg.id) stopSpeaking();
      else speakText(msg.content, msg.id, msg.targetLanguage || 'en');
    },
    [isSpeakingId, speakText, stopSpeaking]
  );

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop?.();
    } catch {}
    recognitionRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    audioLevelRef.current = 0;
    setIsListening(false);
    setAgentState((prev) => (prev === 'LISTENING' ? 'IDLE' : prev));
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  const sendMessage = useCallback(
    async (rawText) => {
      const trimmed = String(rawText || '').trim();
      if (!trimmed || isStreaming) return;

      stopSpeaking();
      setInputValue('');
      setVoiceError('');
      setIsOpen(true);

      const userMsg = { id: `u_${Date.now()}`, role: 'user', content: trimmed };
      const assistantId = `a_${Date.now() + 1}`;
      const assistantShell = {
        id: assistantId,
        role: 'assistant',
        content: '',
        toolEvents: [],
        uiCards: [],
        citations: [],
        suggestions: [],
      };

      setMessages((prev) => [...prev, userMsg, assistantShell]);
      setIsStreaming(true);
      setAgentState('THINKING');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        await aiService.streamChat({
          sessionId,
          message: trimmed,
          languagePref: preferredLanguage,
          uiContext: portfolioActions?.getContextSnapshot?.() || {},
          signal: controller.signal,
          onEvent: (eventName, payload) => {
            if (eventName === 'session' && payload?.sessionId) {
              setSessionId(payload.sessionId);
            } else if (eventName === 'status' && payload?.state) {
              setAgentState(payload.state);
            } else if (eventName === 'tool_step') {
              setMessages((prev) =>
                prev.map((m) => {
                  if (m.id !== assistantId) return m;
                  const idx = m.toolEvents.findIndex((t) => t.id === payload.id);
                  const nextEvents =
                    idx >= 0
                      ? m.toolEvents.map((t, i) => (i === idx ? payload : t))
                      : [...m.toolEvents, payload];
                  return { ...m, toolEvents: nextEvents };
                })
              );
            } else if (eventName === 'ui_action') {
              portfolioActions?.executeUIActions?.([payload]);
            } else if (eventName === 'ui_card') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, uiCards: [...m.uiCards, payload] } : m
                )
              );
            } else if (eventName === 'token' && payload?.delta) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: `${m.content}${payload.delta}` } : m
                )
              );
            } else if (eventName === 'done') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        content: payload.content || m.content,
                        toolEvents: payload.toolEvents || m.toolEvents,
                        uiCards: payload.uiCards || m.uiCards,
                        citations: payload.citations || [],
                        suggestions: payload.suggestions || [],
                        targetLanguage: payload.targetLanguage || 'en',
                      }
                    : m
                )
              );
              setAgentState('SUCCESS');
              setTimeout(() => setAgentState('IDLE'), 1100);
              if (autoSpeak && payload.content) {
                speakText(payload.content, assistantId, payload.targetLanguage || 'en');
              }
            } else if (eventName === 'error') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        content:
                          payload?.message || 'Unable to complete response right now. Please retry.',
                      }
                    : m
                )
              );
              setAgentState('ERROR');
              setTimeout(() => setAgentState('IDLE'), 1500);
            }
          },
        });
      } catch (err) {
        if (err.name === 'AbortError') {
          setAgentState('IDLE');
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content:
                      m.content ||
                      'Akilesh AI is waking up or unreachable right now. Please retry in a moment.',
                  }
                : m
            )
          );
          setAgentState('ERROR');
          setTimeout(() => setAgentState('IDLE'), 1600);
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [isStreaming, sessionId, preferredLanguage, portfolioActions, autoSpeak, speakText, stopSpeaking]
  );

  const handleStopStream = () => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
    setAgentState('IDLE');
  };

  const handleRegenerate = (assistantMsg) => {
    const idx = messages.findIndex((m) => m.id === assistantMsg.id);
    if (idx <= 0) return;
    const prevUser = [...messages.slice(0, idx)].reverse().find((m) => m.role === 'user');
    if (prevUser) sendMessage(prevUser.content);
  };

  const handleNewChat = () => {
    stopListening();
    stopSpeaking();
    abortControllerRef.current?.abort();
    const freshId = createLocalSessionId();
    setSessionId(freshId);
    setMessages([]);
    setShowHistory(false);
    setAgentState('IDLE');
    setTimeout(() => textareaRef.current?.focus(), 80);
  };

  const handleSelectSession = async (targetSessionId) => {
    stopListening();
    stopSpeaking();
    setSessionId(targetSessionId);
    const local = readLocalCache()[targetSessionId];
    if (local?.messages?.length) {
      setMessages(local.messages);
    } else {
      const serverMsgs = await aiService.getConversationMessages(targetSessionId);
      setMessages(
        serverMsgs.map((m, i) => ({
          id: m._id || m.id || `hist_${i}`,
          role: m.role,
          content: m.content,
          toolEvents: m.toolEvents || [],
          uiCards: m.uiCards || [],
          citations: m.citations || [],
          suggestions: m.suggestions || [],
        }))
      );
    }
  };

  const handleDeleteSession = async (targetSessionId) => {
    const cache = readLocalCache();
    delete cache[targetSessionId];
    writeLocalCache(cache);
    await aiService.deleteConversation(targetSessionId).catch(() => {});
    setConversations((prev) => prev.filter((c) => c.sessionId !== targetSessionId));
    if (targetSessionId === sessionId) handleNewChat();
  };

  const handleToggleListen = useCallback(async () => {
    if (isListening) {
      stopListening();
      return;
    }
    if (!speechSupported) {
      setVoiceError('Speech recognition is unavailable in this browser.');
      return;
    }

    stopSpeaking();
    setVoiceError('');
    setLiveTranscript('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        audioCtxRef.current = audioCtx;
        const src = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const sample = () => {
          if (!mediaStreamRef.current) return;
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
          audioLevelRef.current = avg / 255;
          requestAnimationFrame(sample);
        };
        sample();
      }
    } catch {
      setVoiceError('Microphone access denied. Enable mic permission to speak.');
      return;
    }

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Recognition();
    rec.lang = preferredLanguage === 'ta' ? 'ta-IN' : 'en-IN';
    rec.interimResults = true;
    rec.continuous = false;

    let finalSpoken = '';
    rec.onstart = () => {
      setIsListening(true);
      setAgentState('LISTENING');
    };
    rec.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalSpoken += t + ' ';
        else interim += t;
      }
      setLiveTranscript((finalSpoken + interim).trim());
    };
    rec.onerror = (event) => {
      if (event.error === 'not-allowed') setVoiceError('Microphone access was blocked.');
      else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setVoiceError(`Voice error: ${event.error}`);
      }
      stopListening();
    };
    rec.onend = () => {
      const spoken = finalSpoken.trim();
      stopListening();
      if (spoken) {
        setAutoSpeak(true);
        setVoiceMode(false);
        sendMessage(spoken);
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      stopListening();
    }
  }, [isListening, speechSupported, preferredLanguage, stopListening, stopSpeaking, sendMessage]);

  const handleConfirmContact = async ({ approvalToken, sessionId: sid, decision, payload }) => {
    const res = await aiService.approveTool({
      approvalToken,
      sessionId: sid,
      decision,
      payload,
    });
    if (res?.success && decision === 'approve') {
      setAgentState('SUCCESS');
      setTimeout(() => setAgentState('IDLE'), 1500);
    }
    return res;
  };

  const handleFeedback = async ({ messageId, rating }) => {
    await aiService.sendFeedback({
      sessionId,
      messageId,
      rating,
      language: preferredLanguage,
    });
  };

  const handleComposerKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue);
    }
  };

  return (
    <div className="akilesh-ai-root" data-open={isOpen ? 'true' : 'false'} data-theme={theme}>
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.div
            key="ai-panel"
            layoutId="akilesh-ai-morph"
            className="akilesh-ai-panel-wrap"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            role="dialog"
            aria-modal="false"
            aria-label="Akilesh AI Assistant"
          >
            <div className="akilesh-ai-siri-frame">
              <GlassSurface
                refraction={false}
                borderRadius={26}
                backgroundOpacity={theme === 'light' ? 0.84 : 0.24}
                blur={26}
                className="akilesh-ai-glass"
              >
                <div className="ai-panel-inner">
                  <header className="ai-panel-header">
                    <div className="ai-panel-brand">
                      <div className="ai-panel-mini-orb">
                        <Suspense fallback={<span className="ai-orb-css-core" />}>
                          <AIOrb3D
                            agentState={agentState}
                            size={38}
                            audioLevelRef={audioLevelRef}
                            enableWebGL={orbMounted && voiceMode}
                          />
                        </Suspense>
                      </div>
                      <div className="ai-panel-brand-meta">
                        <div className="ai-panel-title-row">
                          <h2 className="ai-panel-title">Akilesh AI</h2>
                          <span className={`ai-state-dot ai-state-dot--${agentState.toLowerCase()}`} />
                          <span className="ai-state-text">
                            {healthState === 'warming'
                              ? 'Connecting...'
                              : healthState === 'offline'
                              ? 'Offline'
                              : AGENT_STATUS_LABELS[agentState] || 'Ready'}
                          </span>
                        </div>
                        <p className="ai-panel-tagline">
                          English · தமிழ் · Tanglish
                        </p>
                      </div>
                    </div>

                    <div className="ai-panel-controls">
                      <button
                        type="button"
                        className="ai-icon-btn"
                        onClick={() =>
                          portfolioActions?.onSetTheme?.(theme === 'dark' ? 'light' : 'dark')
                        }
                        aria-label="Toggle Light/Dark Theme"
                        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                      >
                        {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                      </button>
                      <button
                        type="button"
                        className={`ai-icon-btn ${voiceMode ? 'is-active' : ''}`}
                        onClick={() => {
                          setShowHistory(false);
                          setVoiceMode((v) => !v);
                        }}
                        aria-label="Toggle Voice Mode"
                        title="Voice Mode"
                      >
                        <Mic size={14} />
                      </button>
                      <button
                        type="button"
                        className={`ai-icon-btn ${showHistory ? 'is-active' : ''}`}
                        onClick={() => {
                          setVoiceMode(false);
                          setShowHistory((h) => !h);
                        }}
                        aria-label="Conversation History"
                        title="History"
                      >
                        <History size={14} />
                      </button>
                      <button
                        type="button"
                        className="ai-icon-btn"
                        onClick={handleNewChat}
                        aria-label="New Conversation"
                        title="New Chat"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        className="ai-icon-btn"
                        onClick={() => setIsOpen(false)}
                        aria-label="Minimize Akilesh AI"
                        title="Minimize (Esc)"
                      >
                        <Minimize2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="ai-icon-btn"
                        onClick={() => setIsOpen(false)}
                        aria-label="Close Akilesh AI"
                        title="Close"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </header>

                  {/* Language Selector Bar */}
                  <div className="ai-lang-bar" role="group" aria-label="Language Preference">
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`ai-lang-pill ${preferredLanguage === opt.id ? 'is-active' : ''}`}
                        onClick={() => setPreferredLanguage?.(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="ai-panel-body">
                    <AIHistoryDrawer
                      isOpen={showHistory}
                      conversations={conversations}
                      activeSessionId={sessionId}
                      onSelectSession={handleSelectSession}
                      onDeleteSession={handleDeleteSession}
                      onNewChat={handleNewChat}
                      onClose={() => setShowHistory(false)}
                    />

                    <AIVoiceOverlay
                      isOpen={voiceMode}
                      agentState={agentState}
                      audioLevelRef={audioLevelRef}
                      isListening={isListening}
                      isSpeaking={Boolean(isSpeakingId)}
                      liveTranscript={liveTranscript}
                      voiceError={voiceError}
                      speechSupported={speechSupported}
                      autoSpeak={autoSpeak}
                      onToggleListen={handleToggleListen}
                      onStopSpeaking={stopSpeaking}
                      onToggleAutoSpeak={() => setAutoSpeak((v) => !v)}
                      onCloseVoiceMode={() => {
                        stopListening();
                        setVoiceMode(false);
                      }}
                    />

                    <div className="ai-messages-scroll">
                      {messages.length === 0 ? (
                        <div className="ai-welcome-empty">
                          <div className="ai-welcome-emblem">
                            <Sparkles size={20} />
                          </div>
                          <h3>Akilesh AI · Multilingual Companion</h3>
                          <p>
                            Ask in <strong>English</strong>, <strong>தமிழ்</strong>, or <strong>Tanglish</strong> to inspect projects, compare architectures, toggle themes, open resumes, or send an approved message.
                          </p>
                          <div className="ai-quick-prompts">
                            {QUICK_PROMPTS.map((qp) => (
                              <button
                                key={qp.label}
                                type="button"
                                className="ai-quick-chip"
                                onClick={() => sendMessage(qp.prompt)}
                              >
                                {qp.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="ai-messages-list">
                          {messages.map((msg, idx) => (
                            <AIMessageItem
                              key={msg.id}
                              message={msg}
                              sessionId={sessionId}
                              isStreaming={isStreaming && idx === messages.length - 1}
                              isSpeakingId={isSpeakingId}
                              onUIAction={(actions) => portfolioActions?.executeUIActions?.(actions)}
                              onConfirmContact={handleConfirmContact}
                              onSuggestionClick={(prompt) => sendMessage(prompt)}
                              onRegenerate={handleRegenerate}
                              onSpeakToggle={handleSpeakToggle}
                              onFeedback={handleFeedback}
                            />
                          ))}
                          <div ref={scrollEndRef} />
                        </div>
                      )}
                    </div>
                  </div>

                  <footer className="ai-panel-composer">
                    <div className="ai-composer-box">
                      <textarea
                        ref={textareaRef}
                        rows={1}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleComposerKeyDown}
                        placeholder="Ask in English, தமிழ், or Tanglish... (Ctrl+K)"
                        aria-label="Message Akilesh AI"
                        maxLength={2500}
                      />
                      <div className="ai-composer-actions">
                        <button
                          type="button"
                          className={`ai-composer-mic ${isListening ? 'is-listening' : ''}`}
                          onClick={() => {
                            setVoiceMode(true);
                            handleToggleListen();
                          }}
                          aria-label="Voice input"
                          title="Speak"
                        >
                          <Mic size={15} />
                        </button>

                        {isStreaming ? (
                          <button
                            type="button"
                            className="ai-composer-send ai-composer-stop"
                            onClick={handleStopStream}
                            aria-label="Stop response"
                            title="Stop"
                          >
                            <Square size={13} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="ai-composer-send"
                            disabled={!inputValue.trim()}
                            onClick={() => sendMessage(inputValue)}
                            aria-label="Send message"
                            title="Send"
                          >
                            <ArrowUp size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </footer>
                </div>
              </GlassSurface>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="ai-launcher"
            layoutId="akilesh-ai-morph"
            onMouseEnter={warmBackendHealth}
          >
            <Magnet padding={36} magnetStrength={3.2} maxOffset={6}>
              <motion.button
                type="button"
                className="akilesh-ai-launcher"
                onClick={() => {
                  setIsOpen(true);
                  setTimeout(() => textareaRef.current?.focus(), 160);
                }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                aria-label="Open Akilesh AI Assistant"
                aria-expanded={false}
              >
                <StarBorder
                  as="span"
                  className="star-border-inline akilesh-ai-launcher-border"
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color={theme === 'light' ? '#9E7840' : '#D6B779'}
                  trailColor="#6C9B83"
                  radius={999}
                  thickness={1.35}
                  duration={4.6}
                  trailLength={0.32}
                  glow={0.55}
                  hover="lap"
                >
                  <GlassSurface
                    refraction={false}
                    borderRadius={999}
                    backgroundOpacity={theme === 'light' ? 0.78 : 0.24}
                    blur={14}
                    className="akilesh-ai-launcher-surface"
                  >
                    <span className="akilesh-ai-launcher-inner">
                      <span className="akilesh-ai-launcher-orb">
                        <Suspense fallback={<span className="ai-orb-css-core" />}>
                          <AIOrb3D
                            agentState={agentState}
                            size={44}
                            audioLevelRef={audioLevelRef}
                            enableWebGL={orbMounted && !isOpen}
                          />
                        </Suspense>
                      </span>
                      <span className="akilesh-ai-launcher-copy">
                        <span className="akilesh-ai-launcher-name">Akilesh AI</span>
                        <span className="akilesh-ai-launcher-sub">EN · தமிழ் · Ctrl+K</span>
                      </span>
                    </span>
                  </GlassSurface>
                </StarBorder>
              </motion.button>
            </Magnet>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
