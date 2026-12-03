import React, { Suspense, Component, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import SceneLighting from './SceneLighting';
import CameraRig from './CameraRig';
import FloatingObjects from './FloatingObjects';
import TechnologyNodes from './TechnologyNodes';
import OrbitalSystem from './OrbitalSystem';
import NetworkField from './NetworkField';
import { useDevicePerformance } from '../../hooks/useDevicePerformance';
import { useMouseParallax } from '../../hooks/useMouseParallax';
import '../../styles/3d-scene.css';

class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function isWebGLSupported() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function PortfolioScene({ theme = 'dark' }) {
  const { deviceTier, isMobile, prefersReducedMotion, dpr } = useDevicePerformance();
  const mouseRef = useMouseParallax();
  const [canRenderWebGL, setCanRenderWebGL] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    setCanRenderWebGL(isWebGLSupported());

    const handleVisibility = () => {
      setIsTabActive(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  if (!canRenderWebGL || prefersReducedMotion) {
    return null;
  }

  const isTablet = deviceTier === 'tablet';

  return (
    <div className="portfolio-3d-canvas-container" aria-hidden="true">
      <ThreeErrorBoundary>
        <Canvas
          frameloop={isTabActive ? 'always' : 'demand'}
          camera={{ position: [0, 0, 8], fov: 45, near: 0.1, far: 100 }}
          dpr={isMobile ? [1, 1] : [1, 1.25]}
          gl={{
            antialias: false,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
          }}
        >
          <Suspense fallback={null}>
            <SceneLighting theme={theme} />
            <CameraRig mouseRef={mouseRef} prefersReducedMotion={prefersReducedMotion} />
            <NetworkField theme={theme} isMobile={isMobile} isTablet={isTablet} />
            <TechnologyNodes theme={theme} isMobile={isMobile} />
            <FloatingObjects theme={theme} isMobile={isMobile} isTablet={isTablet} />
            <OrbitalSystem theme={theme} isMobile={isMobile} />
          </Suspense>
        </Canvas>
      </ThreeErrorBoundary>
    </div>
  );
}

export default PortfolioScene;
