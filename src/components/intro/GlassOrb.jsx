import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import GlassMaterial from '../three/GlassMaterial';

/**
 * GlassOrb — Translucent liquid-glass centerpiece that awakens behind typography
 * and expands outward seamlessly during Scene 05.
 */
export default function GlassOrb({
  theme = 'dark',
  sceneMotionRef,
  isMobile = false,
  prefersReducedMotion = false,
}) {
  const isLight = theme === 'light';
  const outerGroupRef = useRef();
  const outerShellMatRef = useRef();
  const innerCoreRef = useRef();
  const innerMatRef = useRef();
  const latticeRef = useRef();
  const latticeMatRef = useRef();

  const segments = isMobile ? 32 : 48;

  useFrame((state, delta) => {
    const m = sceneMotionRef?.current;
    const t = state.clock.elapsedTime;
    const speedMult = prefersReducedMotion ? 0.15 : 1;

    if (outerGroupRef.current && m) {
      outerGroupRef.current.scale.setScalar(m.orbScale);
      outerGroupRef.current.rotation.y += delta * (0.18 + m.orbEnergy * 0.25) * speedMult;
      outerGroupRef.current.rotation.x = Math.sin(t * 0.45) * 0.08;
    }

    if (outerShellMatRef.current && m) {
      outerShellMatRef.current.opacity = Math.min(0.72, m.orbOpacity * 0.56);
      outerShellMatRef.current.emissiveIntensity = 0.08 + m.orbEnergy * 0.14;
    }

    if (innerCoreRef.current && m) {
      const pulse = 0.62 + Math.sin(t * 1.9) * 0.03;
      innerCoreRef.current.scale.setScalar(pulse);
      innerCoreRef.current.rotation.y -= delta * 0.3 * speedMult;
    }

    if (innerMatRef.current && m) {
      innerMatRef.current.opacity = Math.min(0.45, m.orbOpacity * 0.38);
    }

    if (latticeRef.current && m) {
      latticeRef.current.rotation.z += delta * 0.12 * speedMult;
      latticeRef.current.rotation.y -= delta * 0.14 * speedMult;
    }

    if (latticeMatRef.current && m) {
      latticeMatRef.current.opacity = Math.min(0.24, m.orbOpacity * 0.22);
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.28}>
      <group ref={outerGroupRef} position={[0, 0, -0.4]}>
        {/* Outer Liquid Glass Sphere */}
        <mesh>
          <sphereGeometry args={[1.45, segments, segments]} />
          <GlassMaterial
            ref={outerShellMatRef}
            color={isLight ? '#F8F4EC' : '#181C24'}
            emissive={isLight ? '#9E7840' : '#D6B779'}
            emissiveIntensity={0.1}
            opacity={isLight ? 0.36 : 0.28}
            roughness={0.06}
            metalness={isLight ? 0.08 : 0.16}
            iridescence={0.55}
          />
        </mesh>

        {/* Precision Metallic Champagne Refraction Lattice */}
        <mesh ref={latticeRef} scale={1.012}>
          <icosahedronGeometry args={[1.45, isMobile ? 1 : 2]} />
          <meshStandardMaterial
            ref={latticeMatRef}
            color={isLight ? '#9E7840' : '#D6B779'}
            emissive={isLight ? '#8B622A' : '#A98555'}
            emissiveIntensity={0.35}
            wireframe
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>

        {/* Inner Luminous Glass Nucleus */}
        <mesh ref={innerCoreRef}>
          <sphereGeometry args={[0.92, 28, 28]} />
          <meshPhysicalMaterial
            ref={innerMatRef}
            color={isLight ? '#D6B779' : '#D6B779'}
            emissive={isLight ? '#C7A15E' : '#F3EFE7'}
            emissiveIntensity={0.22}
            transparent
            opacity={0.22}
            roughness={0.18}
            metalness={0.35}
            clearcoat={0.9}
            depthWrite={false}
          />
        </mesh>
      </group>
    </Float>
  );
}
