import Galaxy from '../reactbits/Galaxy';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function ParticlesBackground({ active = true }) {
  const prefersReduced = useReducedMotion();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  if (!active || prefersReduced) return null;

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
        starColors={['#D6B779', '#E9D3A3', '#F1EEE7', '#6C9B83']}
        density={isMobile ? 0.75 : 0.95}
        glowIntensity={0.28}
        starSize={1}
        flareIntensity={0.85}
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
        lightMode={false}
        opacity={0.88}
        dpr={isMobile ? 1.5 : 2}
      />
    </div>
  );
}
