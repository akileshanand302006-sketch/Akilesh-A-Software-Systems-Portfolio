import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Clock, Loader2, ShieldAlert, XCircle } from 'lucide-react';

const STATUS_META = {
  PENDING: { icon: Clock, label: 'Queued', cls: 'pending' },
  RUNNING: { icon: Loader2, label: 'Running', cls: 'running' },
  COMPLETED: { icon: CheckCircle2, label: 'Completed', cls: 'completed' },
  AWAITING_APPROVAL: { icon: ShieldAlert, label: 'Awaiting Confirmation', cls: 'approval' },
  FAILED: { icon: XCircle, label: 'Failed', cls: 'failed' },
};

export default function AIToolTimeline({ events = [], defaultOpen = false }) {
  const [expanded, setExpanded] = useState(defaultOpen);

  if (!Array.isArray(events) || events.length === 0) return null;

  const hasRunning = events.some((e) => e.status === 'RUNNING');
  const hasApproval = events.some((e) => e.status === 'AWAITING_APPROVAL');

  return (
    <div className={`ai-tool-timeline ${hasRunning ? 'is-running' : ''}`}>
      <button
        type="button"
        className="ai-tool-timeline-toggle"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <span className="ai-tool-timeline-badge">
          {hasRunning ? (
            <Loader2 size={13} className="ai-spin" />
          ) : hasApproval ? (
            <ShieldAlert size={13} />
          ) : (
            <CheckCircle2 size={13} />
          )}
          <span>
            {hasRunning
              ? 'Executing portfolio tools...'
              : `${events.length} verified tool ${events.length === 1 ? 'action' : 'actions'}`}
          </span>
        </span>
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>

      {expanded && (
        <div className="ai-tool-timeline-list">
          {events.map((ev) => {
            const meta = STATUS_META[ev.status] || STATUS_META.COMPLETED;
            const Icon = meta.icon;
            return (
              <div key={ev.id} className={`ai-tool-step ai-tool-step--${meta.cls}`}>
                <Icon
                  size={13}
                  className={ev.status === 'RUNNING' ? 'ai-spin ai-tool-step-icon' : 'ai-tool-step-icon'}
                />
                <div className="ai-tool-step-body">
                  <div className="ai-tool-step-top">
                    <span className="ai-tool-step-name">{ev.label || ev.name}</span>
                    {ev.durationMs > 0 && (
                      <span className="ai-tool-step-ms">{ev.durationMs}ms</span>
                    )}
                  </div>
                  {ev.summary && <p className="ai-tool-step-summary">{ev.summary}</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
