import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import GlassSurface from '../reactbits/GlassSurface';
import { Send } from 'lucide-react';

class Contact3DErrorBoundary extends Component {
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

function ContactCommunicationMesh({ isLight = false, isMobile = false }) {
  const groupRef = useRef();
  const sphereRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const pointsRef = useRef();

  const particleCount = isMobile ? 16 : 30;
  const particlePositions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.65 + (i % 4) * 0.28;
      const theta = (i / particleCount) * Math.PI * 2;
      const phi = ((i % 5) - 2) * 0.35;
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = Math.sin(phi) * 0.9;
      arr[i * 3 + 2] = Math.sin(theta) * r;
    }
    return arr;
  }, [particleCount]);

  useFrame(({ pointer }, delta) => {
    if (groupRef.current && !isMobile) {
      const tx = pointer.y * 0.16;
      const ty = pointer.x * 0.24;
      groupRef.current.rotation.x += (tx - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y += (ty - groupRef.current.rotation.y) * 0.05;
    }
    if (sphereRef.current) {
      sphereRef.current.rotation.y += delta * 0.24;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.32;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.22;
      ring2Ref.current.rotation.x += delta * 0.14;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y -= delta * 0.16;
    }
  });

  const goldColor = isLight ? '#9E7840' : '#D6B779';
  const ringSecondary = isLight ? '#5F6878' : '#CED2D8';

  return (
    <Float speed={1.5} rotationIntensity={0.18} floatIntensity={0.28}>
      <group ref={groupRef}>
        {/* Champagne metallic glass centerpiece */}
        <mesh ref={sphereRef}>
          <icosahedronGeometry args={[0.92, isMobile ? 2 : 3]} />
          <meshPhysicalMaterial
            color={isLight ? '#EDE5D6' : '#1C2026'}
            emissive={goldColor}
            emissiveIntensity={isLight ? 0.14 : 0.22}
            roughness={0.12}
            metalness={0.42}
            clearcoat={1}
            clearcoatRoughness={0.08}
            iridescence={0.45}
            transparent
            opacity={0.9}
          />
        </mesh>

        {/* Precision wireframe overlay */}
        <mesh scale={1.03}>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial
            color={goldColor}
            emissive={goldColor}
            emissiveIntensity={0.45}
            wireframe
            transparent
            opacity={0.34}
          />
        </mesh>

        {/* Orbital Communication Rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 2.5, 0.32, 0]}>
          <torusGeometry args={[1.45, 0.014, 12, 84]} />
          <meshStandardMaterial
            color={goldColor}
            emissive={goldColor}
            emissiveIntensity={0.55}
            metalness={0.85}
            roughness={0.22}
            transparent
            opacity={0.78}
          />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-Math.PI / 3.1, -0.45, 0.2]}>
          <torusGeometry args={[1.72, 0.009, 10, 84]} />
          <meshStandardMaterial
            color={ringSecondary}
            emissive={ringSecondary}
            emissiveIntensity={0.25}
            metalness={0.75}
            roughness={0.28}
            transparent
            opacity={0.45}
          />
        </mesh>

        {/* Orbiting signal nodes */}
        <points ref={pointsRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={particleCount}
              array={particlePositions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.055}
            color={goldColor}
            transparent
            opacity={0.85}
            sizeAttenuation
            blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
          />
        </points>
      </group>
    </Float>
  );
}

function Contact3DFallback() {
  return (
    <div className="contact-orb-css-fallback" aria-hidden="true">
      <div className="corb-ring corb-ring-outer" />
      <div className="corb-ring corb-ring-inner" />
      <div className="corb-core">
        <Send size={20} />
      </div>
    </div>
  );
}

function isWebGLReady() {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export default function Contact3DScene({ isMobile = false, prefersReducedMotion = false }) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [webglOk, setWebglOk] = useState(() => isWebGLReady());
  const [isLight, setIsLight] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'light'
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const obs = new MutationObserver(() => {
      setIsLight(root.getAttribute('data-theme') === 'light');
    });
    obs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  const show3D = webglOk && !prefersReducedMotion;

  return (
    <div ref={containerRef} className="contact-visual-card-wrap">
      <GlassSurface
        refraction={false}
        borderRadius={22}
        backgroundOpacity={0.12}
        blur={12}
        className="glass-surface-panel-shell contact-visual-surface"
      >
        <div className="contact-visual-inner">
          <div className="contact-visual-meta">
            <span className="cvm-dot" />
            <span className="cvm-label">SIGNAL RELAY · OPEN FOR COLLABORATION</span>
          </div>

          <div className="contact-visual-stage">
            {show3D && inView ? (
              <Contact3DErrorBoundary onError={() => setWebglOk(false)}>
                <Canvas
                  frameloop={inView ? 'always' : 'never'}
                  camera={{ position: [0, 0, 4.9], fov: 40, near: 0.1, far: 30 }}
                  dpr={isMobile ? [1, 1.1] : [1, 1.35]}
                  gl={{
                    antialias: !isMobile,
                    alpha: true,
                    powerPreference: 'high-performance',
                    stencil: false,
                    depth: true,
                  }}
                  onCreated={({ gl }) => {
                    if (!gl) setWebglOk(false);
                  }}
                >
                  <Suspense fallback={null}>
                    <ambientLight intensity={isLight ? 1.1 : 0.45} color={isLight ? '#FAF7F0' : '#13161B'} />
                    <directionalLight position={[4, 4, 5]} intensity={1.8} color="#F1EEE7" />
                    <pointLight position={[-3.5, -2, 3]} intensity={1.9} color="#D6B779" />
                    <pointLight position={[2, 3, -3]} intensity={1.1} color="#78A58A" />
                    <ContactCommunicationMesh isLight={isLight} isMobile={isMobile} />
                  </Suspense>
                </Canvas>
              </Contact3DErrorBoundary>
            ) : (
              <Contact3DFallback />
            )}
          </div>
        </div>
      </GlassSurface>
    </div>
  );
}
