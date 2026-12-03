import React, { Suspense, lazy } from 'react';
import AtmosphericBackground from './AtmosphericBackground';
import GradientBlobs from './GradientBlobs';
import PerspectiveGrid from './PerspectiveGrid';
import GlowOrbs from './GlowOrbs';
import { useDevicePerformance } from '../../hooks/useDevicePerformance';
import '../../styles/background.css';

const PortfolioScene = lazy(() => import('../ThreeScene/PortfolioScene'));

/**
 * BackgroundEffects - Multi-layer background orchestrator:
 * Layer 1: Atmospheric Background
 * Layer 2: Gradient Blobs
 * Layer 3: Perspective Grid
 * Layer 4: Glow Orbs
 * Layer 5: Lazy-loaded WebGL 3D Three.js Scene (with reduced-motion / low-power fallback)
 */
export function BackgroundEffects({ theme = 'dark', show3D = true }) {
  const { prefersReducedMotion } = useDevicePerformance();

  return (
    <div className="bg-multi-layer-system" aria-hidden="true">
      <AtmosphericBackground theme={theme} />
      <GradientBlobs />
      <PerspectiveGrid theme={theme} />
      <GlowOrbs />

      {show3D && !prefersReducedMotion && (
        <Suspense fallback={null}>
          <PortfolioScene theme={theme} />
        </Suspense>
      )}
    </div>
  );
}

export default BackgroundEffects;
