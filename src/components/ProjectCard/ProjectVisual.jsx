import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import './ProjectVisual.css';

function CertiNexusVisual() {
  return (
    <div className="pv-canvas pv-certinexus" aria-hidden="true">
      <div className="pv-grid-bg" />
      <div className="pv-cn-doc">
        <div className="pv-cn-scanline" />
        <div className="pv-cn-header">
          <span className="pv-dot-gold" />
          <span>CERT_OCR_PIPELINE · TF-IDF</span>
        </div>
        <div className="pv-cn-lines">
          <span className="pv-line w-85" />
          <span className="pv-line w-65" />
          <span className="pv-line w-75" />
        </div>
        <div className="pv-cn-boxes">
          <span className="pv-ocr-tag">CRAFT</span>
          <span className="pv-ocr-tag">CRNN + BiLSTM</span>
          <span className="pv-ocr-tag">CTC</span>
        </div>
      </div>
      <div className="pv-cn-analytics">
        <div className="pv-chip active">11-Class ML</div>
        <div className="pv-chip">LinearSVC</div>
        <div className="pv-chip">NER Skills</div>
      </div>
    </div>
  );
}

function NetSyncVisual() {
  return (
    <div className="pv-canvas pv-netsync" aria-hidden="true">
      <div className="pv-grid-bg" />
      <svg className="pv-svg" viewBox="0 0 400 225" fill="none">
        <defs>
          <linearGradient id="ns-link" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D6B779" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#6C9B83" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <path d="M92 112 C155 58, 245 58, 308 112" stroke="url(#ns-link)" strokeWidth="1.6" strokeDasharray="5 4" />
        <path d="M92 112 C155 168, 245 168, 308 112" stroke="url(#ns-link)" strokeWidth="1.4" strokeOpacity="0.55" />
        <line x1="200" y1="54" x2="200" y2="172" stroke="#C8CDD4" strokeWidth="1" strokeOpacity="0.25" strokeDasharray="3 4" />
        <circle cx="92" cy="112" r="24" fill="#12151A" stroke="#D6B779" strokeWidth="1.5" />
        <circle cx="200" cy="54" r="19" fill="#12151A" stroke="#6C9B83" strokeWidth="1.5" />
        <circle cx="308" cy="112" r="24" fill="#12151A" stroke="#D6B779" strokeWidth="1.5" />
        <circle cx="200" cy="172" r="19" fill="#12151A" stroke="#C8CDD4" strokeWidth="1.3" />
        <text x="92" y="116" textAnchor="middle" fill="#F1EEE7" fontSize="9" fontFamily="monospace">NODE_A</text>
        <text x="200" y="58" textAnchor="middle" fill="#6C9B83" fontSize="8" fontFamily="monospace">DELTA</text>
        <text x="308" y="116" textAnchor="middle" fill="#F1EEE7" fontSize="9" fontFamily="monospace">NODE_B</text>
        <text x="200" y="176" textAnchor="middle" fill="#C8CDD4" fontSize="8" fontFamily="monospace">WS / TCP</text>
      </svg>
      <div className="pv-ns-footer">
        <span className="pv-chip active">AsyncIO TCP/UDP</span>
        <span className="pv-chip">State Continuity</span>
      </div>
    </div>
  );
}

function CivioraVisual() {
  return (
    <div className="pv-canvas pv-civiora" aria-hidden="true">
      <div className="pv-grid-bg" />
      <svg className="pv-svg" viewBox="0 0 400 225" fill="none">
        <path d="M40 165 L120 120 L205 148 L290 95 L360 128" stroke="#D6B779" strokeWidth="1.4" strokeOpacity="0.45" />
        <path d="M65 82 L165 65 L255 112 L345 68" stroke="#6C9B83" strokeWidth="1.2" strokeOpacity="0.4" strokeDasharray="4 4" />
        <circle cx="120" cy="120" r="7" fill="#D6B779" />
        <circle cx="120" cy="120" r="15" stroke="#D6B779" strokeOpacity="0.35" />
        <circle cx="255" cy="112" r="7" fill="#6C9B83" />
        <circle cx="255" cy="112" r="15" stroke="#6C9B83" strokeOpacity="0.35" />
        <circle cx="290" cy="95" r="5" fill="#E9D3A3" />
      </svg>
      <div className="pv-civ-panel">
        <span className="pv-chip active">Geo-Tagged Reports</span>
        <span className="pv-chip">Triage Workflow</span>
        <span className="pv-chip">Socket.IO</span>
      </div>
    </div>
  );
}

function VeloPulseVisual() {
  return (
    <div className="pv-canvas pv-velopulse" aria-hidden="true">
      <div className="pv-grid-bg" />
      <svg className="pv-svg" viewBox="0 0 400 225" fill="none">
        <path
          d="M24 128 L76 128 L96 84 L118 156 L142 62 L166 146 L186 112 L222 112 L244 76 L266 150 L288 104 L322 104 L344 128 L378 128"
          stroke="#D6B779"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 148 Q120 132 200 148 T378 140"
          stroke="#6C9B83"
          strokeWidth="1.3"
          strokeOpacity="0.6"
          strokeDasharray="4 4"
        />
        <circle cx="142" cy="62" r="5" fill="#E9D3A3" />
        <circle cx="244" cy="76" r="5" fill="#6C9B83" />
      </svg>
      <div className="pv-vp-hud">
        <span className="pv-chip active">SIH 2026 Prototype</span>
        <span className="pv-chip">Telemetry ML</span>
      </div>
    </div>
  );
}

export default function ProjectVisual({ project, className = '' }) {
  const [imgError, setImgError] = useState(false);

  if (project.image && !imgError) {
    return (
      <img
        src={project.image}
        alt={`${project.shortTitle || project.title} preview`}
        className={`project-image ${className}`}
        loading="lazy"
        onError={() => setImgError(true)}
      />
    );
  }

  if (project.visualType === 'certinexus') return <CertiNexusVisual />;
  if (project.visualType === 'netsync') return <NetSyncVisual />;
  if (project.visualType === 'civiora') return <CivioraVisual />;
  if (project.visualType === 'velopulse') return <VeloPulseVisual />;

  return (
    <div className="project-image-fallback">
      <Layers size={40} strokeWidth={1.2} />
      <span>{project.shortTitle || project.title}</span>
    </div>
  );
}
