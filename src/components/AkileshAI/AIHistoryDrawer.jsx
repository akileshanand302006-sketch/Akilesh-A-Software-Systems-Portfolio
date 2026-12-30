import React from 'react';
import { Clock, MessageSquare, Plus, Trash2, X } from 'lucide-react';

function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const diff = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function AIHistoryDrawer({
  isOpen,
  conversations = [],
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onNewChat,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div className="ai-history-drawer" role="dialog" aria-label="Conversation History">
      <div className="ai-history-header">
        <div className="ai-history-title">
          <Clock size={14} />
          <span>Recent Conversations</span>
        </div>
        <div className="ai-history-header-actions">
          <button
            type="button"
            className="ai-gen-chip-btn"
            onClick={() => {
              onNewChat?.();
              onClose?.();
            }}
          >
            <Plus size={12} />
            <span>New</span>
          </button>
          <button
            type="button"
            className="ai-icon-btn"
            onClick={onClose}
            aria-label="Close History"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="ai-history-list">
        {conversations.length === 0 ? (
          <p className="ai-history-empty">No saved conversations yet. Start asking Akilesh AI below.</p>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.sessionId === activeSessionId;
            return (
              <div
                key={conv.sessionId}
                className={`ai-history-item ${isActive ? 'is-active' : ''}`}
              >
                <button
                  type="button"
                  className="ai-history-item-btn"
                  onClick={() => {
                    onSelectSession?.(conv.sessionId);
                    onClose?.();
                  }}
                >
                  <MessageSquare size={14} className="ai-history-item-icon" />
                  <div className="ai-history-item-text">
                    <span className="ai-history-item-title">{conv.title || 'Conversation'}</span>
                    <span className="ai-history-item-meta">
                      {conv.messageCount || 0} msgs · {formatRelativeTime(conv.lastActiveAt)}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  className="ai-history-del-btn"
                  onClick={() => onDeleteSession?.(conv.sessionId)}
                  aria-label={`Delete ${conv.title || 'conversation'}`}
                  title="Delete conversation"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
