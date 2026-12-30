import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  BookOpen,
  Check,
  Copy,
  RefreshCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import AIToolTimeline from './AIToolTimeline';
import AIGenerativeUI from './AIGenerativeUI';

function safeUrlTransform(url) {
  if (!url) return '';
  if (
    url.startsWith('https://') ||
    url.startsWith('http://') ||
    url.startsWith('mailto:') ||
    url.startsWith('/') ||
    url.startsWith('#')
  ) {
    return url;
  }
  return '';
}

function CodeBlock({ children, className }) {
  const [copied, setCopied] = useState(false);
  const text = String(children).replace(/\n$/, '');
  const isInline = !className && !text.includes('\n');

  if (isInline) {
    return <code className="ai-inline-code">{children}</code>;
  }

  const handleCopy = () => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="ai-code-block">
      <button type="button" className="ai-code-copy" onClick={handleCopy} aria-label="Copy code">
        {copied ? <Check size={12} /> : <Copy size={12} />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
      <pre>
        <code className={className}>{text}</code>
      </pre>
    </div>
  );
}

export default function AIMessageItem({
  message,
  sessionId,
  isStreaming = false,
  isSpeakingId = null,
  onUIAction,
  onConfirmContact,
  onSuggestionClick,
  onRegenerate,
  onSpeakToggle,
  onFeedback,
}) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(message.rating || null);
  const isUser = message.role === 'user';
  const isThisSpeaking = isSpeakingId === message.id;

  const handleCopyMessage = () => {
    if (!message.content) return;
    navigator.clipboard?.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleRate = (rating) => {
    setFeedback(rating);
    onFeedback?.({ messageId: message.id, rating });
  };

  if (isUser) {
    return (
      <div className="ai-msg ai-msg--user">
        <div className="ai-msg-bubble ai-msg-bubble--user">{message.content}</div>
      </div>
    );
  }

  return (
    <div className="ai-msg ai-msg--assistant">
      <div className="ai-msg-avatar" aria-hidden="true">
        <Sparkles size={13} />
      </div>

      <div className="ai-msg-content-wrap">
        <AIToolTimeline
          events={message.toolEvents}
          defaultOpen={Boolean(isStreaming)}
        />

        {message.content ? (
          <div className="ai-msg-bubble ai-msg-bubble--assistant">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              urlTransform={safeUrlTransform}
              components={{
                a({ node, ...props }) {
                  return <a {...props} target="_blank" rel="noopener noreferrer" />;
                },
                code({ node, className, children, ...props }) {
                  return (
                    <CodeBlock className={className} {...props}>
                      {children}
                    </CodeBlock>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
            {isStreaming && <span className="ai-stream-caret" aria-hidden="true" />}
          </div>
        ) : isStreaming ? (
          <div className="ai-msg-bubble ai-msg-bubble--assistant ai-msg-thinking">
            <span className="ai-typing-dots">
              <i />
              <i />
              <i />
            </span>
          </div>
        ) : null}

        <AIGenerativeUI
          cards={message.uiCards}
          sessionId={sessionId}
          onUIAction={onUIAction}
          onConfirmContact={onConfirmContact}
        />

        {!isStreaming && Array.isArray(message.citations) && message.citations.length > 0 && (
          <div className="ai-citations-bar">
            {message.citations.map((c, i) => (
              <button
                key={`${c.label}_${i}`}
                type="button"
                className="ai-citation-pill"
                onClick={() =>
                  onUIAction?.([{ type: 'navigate', sectionId: c.sectionId, highlight: true }])
                }
              >
                <BookOpen size={11} />
                <span>Source: {c.label}</span>
              </button>
            ))}
          </div>
        )}

        {!isStreaming && message.content && (
          <div className="ai-msg-toolbar">
            <button
              type="button"
              className="ai-msg-tool-btn"
              onClick={handleCopyMessage}
              title="Copy response"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            {onSpeakToggle && (
              <button
                type="button"
                className={`ai-msg-tool-btn ${isThisSpeaking ? 'is-active' : ''}`}
                onClick={() => onSpeakToggle(message)}
                title={isThisSpeaking ? 'Stop speaking' : 'Read aloud'}
              >
                {isThisSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                <span>{isThisSpeaking ? 'Stop' : 'Speak'}</span>
              </button>
            )}
            {onRegenerate && (
              <button
                type="button"
                className="ai-msg-tool-btn"
                onClick={() => onRegenerate(message)}
                title="Regenerate response"
              >
                <RefreshCw size={12} />
                <span>Retry</span>
              </button>
            )}
            {onFeedback && (
              <>
                <button
                  type="button"
                  className={`ai-msg-tool-btn ${feedback === 'up' ? 'is-active' : ''}`}
                  onClick={() => handleRate('up')}
                  aria-label="Helpful"
                  title="Helpful"
                >
                  <ThumbsUp size={11} />
                </button>
                <button
                  type="button"
                  className={`ai-msg-tool-btn ${feedback === 'down' ? 'is-active' : ''}`}
                  onClick={() => handleRate('down')}
                  aria-label="Not helpful"
                  title="Needs improvement"
                >
                  <ThumbsDown size={11} />
                </button>
              </>
            )}
          </div>
        )}

        {!isStreaming && Array.isArray(message.suggestions) && message.suggestions.length > 0 && (
          <div className="ai-suggestions-row">
            {message.suggestions.map((sug) => (
              <button
                key={sug}
                type="button"
                className="ai-suggestion-chip"
                onClick={() => onSuggestionClick?.(sug)}
              >
                {sug}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
