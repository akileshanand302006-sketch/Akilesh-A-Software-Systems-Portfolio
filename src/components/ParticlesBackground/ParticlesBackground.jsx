import { useCallback, useMemo } from 'react';
import Particles from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function ParticlesBackground({ theme }) {
  const prefersReduced = useReducedMotion();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const particlesInit = useCallback(async (engine) => {
    await loadSlim(engine);
  }, []);

  const options = useMemo(() => {
    if (prefersReduced) return null;

    const isDark = theme === 'dark';
    const particleCount = isMobile ? 9 : 20;

    return {
      fullScreen: {
        enable: true,
        zIndex: 0,
      },
      fpsLimit: 60,
      particles: {
        number: {
          value: particleCount,
          density: { enable: true, area: 1400 },
        },
        color: {
          value: isDark
            ? ['#D6B779', '#C8CDD4', '#6C9B83']
            : ['#9E7840', '#A98555', '#4B7A63', '#5F6878'],
        },
        opacity: {
          value: { min: 0.12, max: 0.32 },
          animation: { enable: true, speed: 0.28, minimumValue: 0.08 },
        },
        size: {
          value: { min: 1, max: 2.3 },
        },
        move: {
          enable: true,
          speed: 0.35,
          direction: 'none',
          random: true,
          straight: false,
          outModes: { default: 'bounce' },
        },
        links: {
          enable: true,
          distance: 125,
          color: isDark ? '#D6B779' : '#A98555',
          opacity: 0.09,
          width: 1,
        },
      },
      interactivity: {
        events: {
          onHover: {
            enable: !isMobile,
            mode: ['grab', 'bubble'],
          },
          onClick: {
            enable: false,
          },
          resize: true,
        },
        modes: {
          grab: {
            distance: 140,
            links: {
              opacity: 0.32,
              color: isDark ? '#D6B779' : '#9E7840',
            },
          },
          bubble: {
            distance: 140,
            size: 3.2,
            duration: 0.4,
            opacity: 0.55,
          },
        },
      },
      detectRetina: false,
    };
  }, [theme, prefersReduced, isMobile]);

  if (prefersReduced || !options) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={options}
        className="particles-container"
      />
    </div>
  );
}
