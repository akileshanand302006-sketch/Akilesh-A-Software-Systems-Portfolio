import React, { Component, Suspense, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import LightingEnvironment from '../three/LightingEnvironment';
import GlassOrb from './GlassOrb';
import OrbitalRings from './OrbitalRings';
import IntroParticles from './IntroParticles';

class IntroErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function IntroCameraRig({ sceneMotionRef, isMobile, prefersReducedMotion }) {
  const { camera } = useThree();

  useFrame(({ pointer }) => {
    const targetZ = sceneMotionRef?.current?.cameraZ ?? 6.8;
    camera.position.z += (targetZ - camera.position.z) * 0.08;

    if (!isMobile && !prefersReducedMotion) {
      const targetX = pointer.x * 0.24;
      const targetY = pointer.y * 0.16;
      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
    }

    camera.lookAt(0, 0, -0.4);
  });

  return null;
}

/**
 * IntroScene — Lazy-loaded R3F studio canvas with controlled camera depth & clean GPU disposal.
 */
export default function IntroScene({
  theme = 'dark',
  sceneMotionRef,
  deviceTier = 'desktop',
  isMobile = false,
  prefersReducedMotion = false,
  onError,
}) {
  const isTablet = deviceTier === 'tablet';
  const dpr = isMobile ? [1, 1.1] : [1, 1.35];

  useEffect(() => {
    return () => {
      // Unmounting <Canvas> cleans up R3F renderer/scene automatically.
    };
  }, []);

  return (
    <div className="intro-canvas-layer" aria-hidden="true">
      <IntroErrorBoundary onError={onError}>
        <Canvas
          camera={{ position: [0, 0, 7.4], fov: 40, near: 0.1, far: 40 }}
          dpr={dpr}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
          }}
          onCreated={({ gl }) => {
            if (!gl) onError?.();
          }}
        >
          <Suspense fallback={null}>
            <LightingEnvironment theme={theme} sceneMotionRef={sceneMotionRef} />
            <IntroCameraRig
              sceneMotionRef={sceneMotionRef}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
            <GlassOrb
              theme={theme}
              sceneMotionRef={sceneMotionRef}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
            <OrbitalRings
              theme={theme}
              sceneMotionRef={sceneMotionRef}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
            <IntroParticles
              theme={theme}
              sceneMotionRef={sceneMotionRef}
              isMobile={isMobile}
              isTablet={isTablet}
              prefersReducedMotion={prefersReducedMotion}
            />
          </Suspense>
        </Canvas>
      </IntroErrorBoundary>
    </div>
  );
}
