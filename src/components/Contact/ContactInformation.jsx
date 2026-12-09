import React, { useState } from 'react';
import { Mail, Github, Linkedin, MapPin, ArrowUpRight, Check, Copy } from 'lucide-react';
import GlassSurface from '../reactbits/GlassSurface';
import Magnet from '../reactbits/Magnet';
import StarBorder from '../reactbits/StarBorder';
import profile from '../../data/profile';

/**
 * ContactInformation — Interactive liquid-glass contact panels with verified profile details.
 */
export default function ContactInformation({ ownerEmail }) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(ownerEmail).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const items = [
    {
      id: 'email',
      label: 'Email',
      value: ownerEmail,
      href: `mailto:${ownerEmail}`,
      icon: Mail,
      external: false,
      copyable: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      value: 'github.com/akileshanand302006-sketch',
      href: profile.github,
      icon: Github,
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'linkedin.com/in/akilesh-a',
      href: profile.linkedin,
      icon: Linkedin,
      external: true,
    },
    {
      id: 'location',
      label: 'Location',
      value: profile.location,
      href: null,
      icon: MapPin,
      external: false,
    },
  ];

  return (
    <div className="contact-info-grid">
      {items.map((item) => {
        const Icon = item.icon;
        const inner = (
          <div className="contact-info-card">
            <div className="cic-icon-box">
              <Icon size={17} />
            </div>
            <div className="cic-body">
              <span className="cic-label">{item.label}</span>
              <span className="cic-value">{item.value}</span>
            </div>
            <div className="cic-action">
              {item.copyable ? (
                <StarBorder
                  as="div"
                  className="star-border-inline"
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color="#D6B779"
                  trailColor="#F1EEE7"
                  radius={10}
                  thickness={1.05}
                  duration={4.2}
                  trailLength={0.26}
                  glow={0.38}
                  hover="lap"
                >
                  <button
                    type="button"
                    className="cic-copy-btn"
                    onClick={handleCopyEmail}
                    aria-label={copied ? 'Email copied' : 'Copy email address'}
                    title={copied ? 'Copied!' : 'Copy email'}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </StarBorder>
              ) : item.href ? (
                <ArrowUpRight size={15} className="cic-arrow" />
              ) : null}
            </div>
          </div>
        );

        return (
          <GlassSurface
            key={item.id}
            refraction={false}
            borderRadius={16}
            backgroundOpacity={0.1}
            blur={10}
            className="glass-surface-panel-shell contact-info-surface"
          >
            {item.href ? (
              <Magnet padding={24} magnetStrength={4} maxOffset={4} style={{ width: '100%', display: 'block' }}>
                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="contact-info-link-wrap"
                >
                  {inner}
                </a>
              </Magnet>
            ) : (
              <div className="contact-info-link-wrap is-static">{inner}</div>
            )}
          </GlassSurface>
        );
      })}
    </div>
  );
}
