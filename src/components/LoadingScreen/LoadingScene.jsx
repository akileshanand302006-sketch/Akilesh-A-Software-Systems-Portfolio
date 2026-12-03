import React, { Suspense, useRef, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import LoadingCore from './LoadingCore';
import { useDevicePerformance } from '../../hooks/useDevicePerformance';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.warn('LoadingScene WebGL encountered an issue, falling back to CSS:', error, errorInfo);
    if (this.props.onError) {
      this.props.onError();
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function LoadingCameraRig({ prefersReducedMotion }) {
  useFrame((state) => {
    if (prefersReducedMotion) return;
    const { pointer, camera } = state;
    // Extremely subtle, smooth parallax tilt
    const targetX = pointer.x * 0.35;
    const targetY = pointer.y * 0.25;
    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function LoadingScene({
  theme = 'dark',
  onError
}) {
  const { isMobile, dpr, prefersReducedMotion } = useDevicePerformance();
  const isLight = theme === 'light';

  return (
    <div className="loading-scene-canvas-wrap" aria-hidden="true">
      <SceneErrorBoundary onError={onError}>
        <Canvas
          camera={{ position: [0, 0, 6.8], fov: 42, near: 0.1, far: 50 }}
          dpr={dpr}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
          }}
          onCreated={({ gl }) => {
            if (!gl) {
              onError?.();
            }
          }}
        >
          <Suspense fallback={null}>
            <ambientLight
              intensity={isLight ? 0.95 : 0.45}
              color={isLight ? '#FAF8F4' : '#12151A'}
            />
            <directionalLight
              position={[4, 5, 5]}
              intensity={isLight ? 1.5 : 1.25}
              color={isLight ? '#D6B779' : '#E9D3A3'}
            />
            <pointLight
              position={[0, 0, 0]}
              intensity={isLight ? 1.6 : 2.2}
              distance={8}
              color={isLight ? '#9E7840' : '#D6B779'}
            />
            <pointLight
              position={[-4, -3, -2]}
              intensity={isLight ? 0.9 : 1.3}
              distance={10}
              color={isLight ? '#4B7A63' : '#6C9B83'}
            />

            <LoadingCameraRig prefersReducedMotion={prefersReducedMotion || isMobile} />

            <LoadingCore
              theme={theme}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
