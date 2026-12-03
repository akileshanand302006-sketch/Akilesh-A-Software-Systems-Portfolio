import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Studio LightingEnvironment for the Liquid Glass Welcome Intro.
 * Uses directional + rim point lights calibrated to Obsidian & Champagne Gold without heavy FBO passes.
 */
export default function LightingEnvironment({ theme = 'dark', sceneMotionRef }) {
  const keyLightRef = useRef();
  const rimLightRef = useRef();
  const warmFillRef = useRef();
  const isLight = theme === 'light';

  useFrame(() => {
    const intensity = sceneMotionRef?.current?.ambientIntensity ?? 1;
    const surge = sceneMotionRef?.current?.revealSurge ?? 0;
    const boost = 1 + surge * 0.55;

    if (keyLightRef.current) {
      keyLightRef.current.intensity = (isLight ? 2.1 : 1.95) * intensity * boost;
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = (isLight ? 1.85 : 2.1) * intensity * boost;
    }
    if (warmFillRef.current) {
      warmFillRef.current.intensity = (isLight ? 1.2 : 1.35) * intensity * boost;
    }
  });

  return (
    <>
      <ambientLight intensity={isLight ? 0.85 : 0.32} color={isLight ? '#FAF7F0' : '#14161B'} />

      {/* Warm Champagne Key Light */}
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 5.2, 5.5]}
        intensity={1.6}
        color={isLight ? '#FFFDF9' : '#F3EFE7'}
      />

      {/* Muted Bronze / Champagne Specular Rim */}
      <pointLight
        ref={rimLightRef}
        position={[-4.2, -2.8, 3.6]}
        intensity={1.8}
        distance={14}
        color={isLight ? '#A98555' : '#D6B779'}
      />

      {/* Cool Platinum Back Rim */}
      <pointLight
        ref={warmFillRef}
        position={[0.5, 3.6, -4.5]}
        intensity={1.15}
        distance={14}
        color={isLight ? '#C7A15E' : '#D0D3D8'}
      />
    </>
  );
}
