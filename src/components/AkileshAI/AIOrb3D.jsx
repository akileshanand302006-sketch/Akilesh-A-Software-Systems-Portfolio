import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const STATE_PALETTES = {
  IDLE: { core: '#D6B779', secondary: '#6C9B83', rim: '#F1EEE7', speed: 0.7, scale: 1.0 },
  LISTENING: { core: '#6C9B83', secondary: '#D6B779', rim: '#A3E6C3', speed: 2.1, scale: 1.1 },
  THINKING: { core: '#E9D3A3', secondary: '#A98555', rim: '#D6B779', speed: 2.6, scale: 1.06 },
  SPEAKING: { core: '#F1EEE7', secondary: '#D6B779', rim: '#6C9B83', speed: 2.0, scale: 1.08 },
  TOOL_EXECUTION: { core: '#6C9B83', secondary: '#C8CDD4', rim: '#D6B779', speed: 2.9, scale: 1.05 },
  ERROR: { core: '#D97777', secondary: '#A98555', rim: '#F1EEE7', speed: 1.4, scale: 0.98 },
  SUCCESS: { core: '#6C9B83', secondary: '#D6B779', rim: '#F1EEE7', speed: 1.6, scale: 1.09 },
};

function SiriOrbMesh({ agentState = 'IDLE', audioLevelRef }) {
  const coreRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const glowRef = useRef(null);

  const palette = STATE_PALETTES[agentState] || STATE_PALETTES.IDLE;
  const targetCore = useMemo(() => new THREE.Color(palette.core), [palette.core]);
  const targetSec = useMemo(() => new THREE.Color(palette.secondary), [palette.secondary]);
  const targetRim = useMemo(() => new THREE.Color(palette.rim), [palette.rim]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const audioBoost = Math.min(0.45, (audioLevelRef?.current || 0) * 0.65);
    const speed = palette.speed;

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.45 * speed;
      coreRef.current.rotation.x = Math.sin(t * 0.7 * speed) * 0.28;
      const pulse = palette.scale + Math.sin(t * 2.1 * speed) * 0.045 + audioBoost * 0.35;
      coreRef.current.scale.setScalar(THREE.MathUtils.lerp(coreRef.current.scale.x, pulse, 0.14));
      coreRef.current.material.emissive.lerp(targetCore, 0.08);
      coreRef.current.material.color.lerp(targetSec, 0.08);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.85 * speed;
      ring1Ref.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.9) * 0.16;
      ring1Ref.current.material.color.lerp(targetCore, 0.09);
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 0.72 * speed;
      ring2Ref.current.rotation.z = -Math.PI * 0.25 + Math.cos(t * 0.8) * 0.18;
      ring2Ref.current.material.color.lerp(targetRim, 0.09);
    }

    if (glowRef.current) {
      const s = 1.32 + Math.sin(t * 1.6 * speed) * 0.08 + audioBoost * 0.5;
      glowRef.current.scale.setScalar(s);
      glowRef.current.material.color.lerp(targetCore, 0.08);
    }
  });

  return (
    <group>
      <ambientLight intensity={0.7} />
      <pointLight position={[2.4, 2.2, 3.2]} intensity={2.2} color="#F1EEE7" />
      <pointLight position={[-2.2, -1.8, 2.4]} intensity={1.4} color="#6C9B83" />

      {/* Outer atmospheric sheen */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.92, 24, 24]} />
        <meshBasicMaterial
          color={palette.core}
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>

      {/* Iridescent Liquid Glass Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.68, 4]} />
        <meshPhysicalMaterial
          color={palette.secondary}
          emissive={palette.core}
          emissiveIntensity={0.45}
          roughness={0.16}
          metalness={0.42}
          clearcoat={1}
          clearcoatRoughness={0.1}
          wireframe={agentState === 'TOOL_EXECUTION'}
        />
      </mesh>

      {/* Champagne Gold Orbit Filament */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.92, 0.022, 12, 64]} />
        <meshBasicMaterial color={palette.core} transparent opacity={0.78} />
      </mesh>

      {/* Platinum / Emerald Harmonic Orbit */}
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.04, 0.014, 12, 64]} />
        <meshBasicMaterial color={palette.rim} transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

/**
 * Interactive 3D Siri-inspired Liquid Glass Orb with graceful CSS fallback
 * if WebGL context is unavailable or reduced motion is preferred.
 */
export default function AIOrb3D({
  agentState = 'IDLE',
  size = 58,
  audioLevelRef = null,
  enableWebGL = true,
  className = '',
}) {
  const [webglFailed, setWebglFailed] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mq.matches);
    const handler = (e) => setPrefersReduced(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const canRender3D = enableWebGL && !webglFailed && !prefersReduced;
  const stateLower = String(agentState || 'IDLE').toLowerCase();

  return (
    <div
      className={`ai-orb-shell ai-orb--${stateLower} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {canRender3D ? (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 2.75], fov: 42 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e) => {
              e.preventDefault();
              setWebglFailed(true);
            };
            canvas.addEventListener('webglcontextlost', handleLost, { once: true });
          }}
        >
          <SiriOrbMesh agentState={agentState} audioLevelRef={audioLevelRef} />
        </Canvas>
      ) : (
        <div className="ai-orb-css-fallback">
          <span className="ai-orb-css-core" />
          <span className="ai-orb-css-ring ai-orb-css-ring--one" />
          <span className="ai-orb-css-ring ai-orb-css-ring--two" />
        </div>
      )}
    </div>
  );
}
