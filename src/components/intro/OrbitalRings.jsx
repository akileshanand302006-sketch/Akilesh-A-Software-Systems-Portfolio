import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * OrbitalRings — Champagne Gold & Platinum orbital rings framing the GlassOrb.
 */
export default function OrbitalRings({
  theme = 'dark',
  sceneMotionRef,
  isMobile = false,
  prefersReducedMotion = false,
}) {
  const isLight = theme === 'light';
  const groupRef = useRef();
  const primaryRingRef = useRef();
  const secondaryRingRef = useRef();
  const primaryMatRef = useRef();
  const secondaryMatRef = useRef();

  const tubularSegments = isMobile ? 64 : 110;

  useFrame((_, delta) => {
    const m = sceneMotionRef?.current;
    const speedMult = prefersReducedMotion ? 0.15 : (m?.ringSpeed ?? 0.6);

    if (groupRef.current && m) {
      groupRef.current.scale.setScalar(m.ringsScale);
    }

    if (primaryRingRef.current) {
      primaryRingRef.current.rotation.z += delta * 0.28 * speedMult;
      primaryRingRef.current.rotation.y += delta * 0.16 * speedMult;
    }

    if (secondaryRingRef.current) {
      secondaryRingRef.current.rotation.z -= delta * 0.22 * speedMult;
      secondaryRingRef.current.rotation.x += delta * 0.18 * speedMult;
    }

    if (primaryMatRef.current && m) {
      primaryMatRef.current.opacity = Math.min(0.75, m.ringsOpacity * 0.72);
    }

    if (secondaryMatRef.current && m) {
      secondaryMatRef.current.opacity = Math.min(0.42, m.ringsOpacity * 0.45);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -0.4]}>
      <mesh ref={primaryRingRef} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[2.05, 0.012, 12, tubularSegments]} />
        <meshStandardMaterial
          ref={primaryMatRef}
          color={isLight ? '#9E7840' : '#D6B779'}
          emissive={isLight ? '#8B622A' : '#A98555'}
          emissiveIntensity={isLight ? 0.35 : 0.65}
          metalness={0.85}
          roughness={0.22}
          transparent
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>

      {!isMobile && (
        <mesh ref={secondaryRingRef} rotation={[-Math.PI / 3.1, -0.4, 0.2]}>
          <torusGeometry args={[2.38, 0.008, 10, tubularSegments]} />
          <meshStandardMaterial
            ref={secondaryMatRef}
            color={isLight ? '#5F6878' : '#D0D3D8'}
            emissive={isLight ? '#5F6878' : '#D0D3D8'}
            emissiveIntensity={0.25}
            metalness={0.75}
            roughness={0.28}
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
