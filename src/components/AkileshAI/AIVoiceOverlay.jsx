import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react';

const AIOrb3D = lazy(() => import('./AIOrb3D'));

export default function AIVoiceOverlay({
  isOpen,
  agentState,
  audioLevelRef,
  isListening,
  isSpeaking,
  liveTranscript,
  voiceError,
  speechSupported,
  autoSpeak,
  onToggleListen,
  onStopSpeaking,
  onToggleAutoSpeak,
  onCloseVoiceMode,
}) {
  const [bars, setBars] = useState([0.2, 0.35, 0.5, 0.35, 0.2, 0.45, 0.3]);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const tick = () => {
      const level = audioLevelRef?.current || 0;
      const activeBoost = isListening ? Math.max(0.18, level) : isSpeaking ? 0.52 : 0.12;
      const now = performance.now() * 0.006;
      setBars(
        Array.from({ length: 9 }, (_, i) => {
          const wave = Math.abs(Math.sin(now + i * 0.72));
          return Math.min(1, 0.14 + activeBoost * (0.45 + wave * 0.75));
        })
      );
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isOpen, isListening, isSpeaking, audioLevelRef]);

  if (!isOpen) return null;

  return (
    <div className="ai-voice-overlay" role="region" aria-label="Akilesh AI Voice Mode">
      <div className="ai-voice-top">
        <span className="ai-voice-pill">
          {isListening
            ? 'Listening...'
            : isSpeaking
            ? 'Speaking...'
            : agentState === 'THINKING' || agentState === 'TOOL_EXECUTION'
            ? 'Processing...'
            : 'Voice Ready'}
        </span>
        <button
          type="button"
          className="ai-icon-btn"
          onClick={onCloseVoiceMode}
          aria-label="Exit Voice Mode"
          title="Back to Chat"
        >
          <X size={16} />
        </button>
      </div>

      <div className="ai-voice-center">
        <Suspense fallback={<span className="ai-orb-css-core" style={{ width: 96, height: 96, display: 'block', borderRadius: '50%' }} />}>
          <AIOrb3D
            agentState={isListening ? 'LISTENING' : isSpeaking ? 'SPEAKING' : agentState}
            size={136}
            audioLevelRef={audioLevelRef}
            enableWebGL={true}
          />
        </Suspense>

        <div className="ai-voice-waveform" aria-hidden="true">
          {bars.map((v, i) => (
            <span
              key={i}
              className="ai-voice-bar"
              style={{
                transform: `scaleY(${v.toFixed(3)})`,
                opacity: isListening || isSpeaking ? 0.95 : 0.4,
              }}
            />
          ))}
        </div>

        <p className="ai-voice-transcript">
          {voiceError
            ? voiceError
            : liveTranscript
            ? `“${liveTranscript}”`
            : speechSupported
            ? 'Tap the microphone and ask about projects, resumes, skills, or contact.'
            : 'Speech recognition is unavailable in this browser. You can still use text chat and audio playback.'}
        </p>
      </div>

      <div className="ai-voice-controls">
        <button
          type="button"
          className={`ai-voice-action-btn ${autoSpeak ? 'is-active' : ''}`}
          onClick={onToggleAutoSpeak}
          title={autoSpeak ? 'Mute spoken replies' : 'Auto-speak replies'}
        >
          {autoSpeak ? <Volume2 size={17} /> : <VolumeX size={17} />}
          <span>{autoSpeak ? 'Voice On' : 'Muted'}</span>
        </button>

        <button
          type="button"
          className={`ai-voice-mic-btn ${isListening ? 'is-listening' : ''}`}
          onClick={isSpeaking ? onStopSpeaking : onToggleListen}
          disabled={!speechSupported && !isSpeaking}
          aria-label={isSpeaking ? 'Interrupt speaking' : isListening ? 'Stop listening' : 'Start listening'}
        >
          {isSpeaking ? (
            <VolumeX size={22} />
          ) : isListening ? (
            <MicOff size={22} />
          ) : (
            <Mic size={22} />
          )}
        </button>

        <button
          type="button"
          className="ai-voice-action-btn"
          onClick={onCloseVoiceMode}
        >
          <span>Text Mode</span>
        </button>
      </div>
    </div>
  );
}
