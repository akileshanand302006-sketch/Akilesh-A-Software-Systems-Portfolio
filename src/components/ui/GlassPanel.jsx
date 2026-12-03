import React from 'react';

/**
 * GlassPanel — Tiered Liquid Glass surface primitive.
 * tier: 'subtle' (level 1) | 'card' (level 2) | 'panel' (level 3)
 */
export default function GlassPanel({
  children,
  tier = 'card',
  className = '',
  as: Tag = 'div',
  ...props
}) {
  const tierClass =
    tier === 'panel'
      ? 'glass-panel'
      : tier === 'subtle'
      ? 'glass-subtle'
      : 'glass-card';

  return (
    <Tag className={`${tierClass} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}
