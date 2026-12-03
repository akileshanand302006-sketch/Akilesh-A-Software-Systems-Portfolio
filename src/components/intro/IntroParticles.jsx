import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * IntroParticles — Fine atmospheric champagne-gold & warm-ivory dust motes.
 */
export default function IntroParticles({
  theme = 'dark',
  sceneMotionRef,
  isMobile = false,
  isTablet = false,
  prefersReducedMotion = false,
}) {
  const isLight = theme === 'light';
  const pointsRef = useRef();
  const materialRef = useRef();

  const count = isMobile ? 16 : isTablet ? 28 : 46;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const gold = new THREE.Color(isLight ? '#9E7840' : '#D6B779');
    const secondary = new THREE.Color(isLight ? '#5F6878' : '#F3EFE7');

    for (let i = 0; i < count; i++) {
      const radius = 1.9 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 3.4;

      pos[i * 3] = Math.cos(theta) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(theta) * radius - 0.6;

      const mixTone = Math.random() > 0.4 ? gold : secondary;
      col[i * 3] = mixTone.r;
      col[i * 3 + 1] = mixTone.g;
      col[i * 3 + 2] = mixTone.b;
    }

    return { positions: pos, colors: col };
  }, [count, isLight]);

  useFrame((state, delta) => {
    const m = sceneMotionRef?.current;
    if (pointsRef.current && !prefersReducedMotion) {
      pointsRef.current.rotation.y += delta * 0.045;
      pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.06;
      if (m) {
        pointsRef.current.scale.setScalar(m.particleSpread);
      }
    }

    if (materialRef.current && m) {
      materialRef.current.opacity = Math.min(0.68, m.particleOpacity * 0.68);
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        size={isMobile ? 0.045 : 0.036}
        vertexColors
        transparent
        opacity={0.4}
        sizeAttenuation
        depthWrite={false}
        blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  );
}
