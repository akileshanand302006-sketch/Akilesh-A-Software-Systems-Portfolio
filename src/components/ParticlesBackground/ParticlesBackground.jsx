import Galaxy from '../reactbits/Galaxy';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function ParticlesBackground({ active = true, theme = 'dark' }) {
  const prefersReduced = useReducedMotion();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  if (!active || prefersReduced) return null;

  const isLight = theme === 'light';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 'var(--z-bg-particles, 3)',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      <Galaxy
        starColors={
          isLight
            ? ['#8F6B36', '#A98555', '#4B7A63', '#3E4552']
            : ['#D6B779', '#E9D3A3', '#F1EEE7', '#6C9B83']
        }
        density={isMobile ? 0.75 : 0.95}
        glowIntensity={isLight ? 0.16 : 0.28}
        starSize={1}
        flareIntensity={isLight ? 0.45 : 0.85}
        twinkleIntensity={0.35}
        starSpeed={0.45}
        speed={0.95}
        rotationSpeed={0.06}
        layers={4}
        direction="forward"
        mouseInteraction
        mouseRepulsion
        repulsionStrength={1.8}
        clickWarp
        intro
        transparent
        lightMode={isLight}
        opacity={isLight ? 0.55 : 0.88}
        dpr={isMobile ? 1.5 : 2}
      />
    </div>
  );
}
