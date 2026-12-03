import React, { useRef } from 'react';
import Magnet from '../reactbits/Magnet';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import { createGlassRipple } from '../../animations';

/**
 * MagneticButton — Tactile desktop spring magnetic attraction + GlassSurface + StarBorder + glass ripple.
 */
export default function MagneticButton({
  children,
  className = '',
  variant = 'default',
  strength = 3,
  onClick,
  as: Component = 'button',
  fullWidth = false,
  starBorder = true,
  ...props
}) {
  const btnRef = useRef(null);

  const variantClass =
    variant === 'primary' ? 'glass-button glass-button-primary' : 'glass-button';

  const handleClick = (e) => {
    if (btnRef.current) {
      createGlassRipple(btnRef.current, e);
    }
    onClick?.(e);
  };

  const buttonShell = (
    <GlassSurface
      refraction={false}
      borderRadius={999}
      backgroundOpacity={variant === 'primary' ? 0.16 : 0.1}
      blur={10}
      brightness={variant === 'primary' ? 58 : 50}
      className={`glass-surface-btn-frame ${fullWidth ? 'glass-surface-block' : ''}`.trim()}
    >
      <Component
        ref={btnRef}
        className={`${variantClass} ${className}`.trim()}
        onClick={handleClick}
        {...props}
      >
        {children}
      </Component>
    </GlassSurface>
  );

  return (
    <Magnet
      padding={55}
      magnetStrength={Math.max(1.8, strength)}
      maxOffset={10}
      style={fullWidth ? { width: '100%', display: 'flex' } : undefined}
    >
      {starBorder ? (
        <StarBorder
          as="div"
          className={fullWidth ? 'star-border-shell' : 'star-border-inline'}
          backgroundColor="transparent"
          borderColor="transparent"
          color={variant === 'primary' ? '#F1EEE7' : '#D6B779'}
          trailColor="#D6B779"
          radius={999}
          thickness={1.2}
          duration={4.2}
          trailLength={0.28}
          glow={variant === 'primary' ? 0.55 : 0.35}
          hover="lap"
          sparkle={false}
          clickPulse
        >
          {buttonShell}
        </StarBorder>
      ) : (
        buttonShell
      )}
    </Magnet>
  );
}
