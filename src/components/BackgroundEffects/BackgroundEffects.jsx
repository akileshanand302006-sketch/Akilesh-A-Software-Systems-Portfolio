import React from 'react';
import AtmosphericBackground from './AtmosphericBackground';
import GradientBlobs from './GradientBlobs';
import PerspectiveGrid from './PerspectiveGrid';
import GlowOrbs from './GlowOrbs';
import '../../styles/background.css';

/**
 * BackgroundEffects - Atmospheric Obsidian Dark gradient, ambient blobs & subtle grid
 * (rendered behind the interactive WebGPU <AeroShards /> glass shard canvas).
 */
export function BackgroundEffects({ theme = 'dark' }) {
  return (
    <div className="bg-multi-layer-system" aria-hidden="true">
      <AtmosphericBackground theme={theme} />
      <GradientBlobs />
      <PerspectiveGrid theme={theme} />
      <GlowOrbs />
    </div>
  );
}

export default BackgroundEffects;
