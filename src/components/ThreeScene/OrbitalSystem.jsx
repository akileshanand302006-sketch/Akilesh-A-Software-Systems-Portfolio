import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

export function OrbitalSystem({ theme = 'dark', isMobile = false }) {
  const ring1 = useRef();
  const ring2 = useRef();
  const ring3 = useRef();
  const node1 = useRef();
  const node2 = useRef();

  const isLight = theme === 'light';
  const primaryColor = isLight ? '#9E7840' : '#D6B779';
  const secondaryColor = isLight ? '#5F6878' : '#C8CDD4';
  const accentColor = isLight ? '#4B7A63' : '#6C9B83';

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ring1.current) ring1.current.rotation.z = t * 0.22;
    if (ring2.current) ring2.current.rotation.y = -t * 0.26;
    if (ring3.current) ring3.current.rotation.x = t * 0.18;

    if (node1.current) {
      const radius = 2.4;
      node1.current.position.x = Math.cos(t * 0.72) * radius;
      node1.current.position.y = Math.sin(t * 0.72) * radius;
    }

    if (node2.current) {
      const radius = 1.8;
      node2.current.position.x = Math.cos(-t * 0.55) * radius;
      node2.current.position.z = Math.sin(-t * 0.55) * radius;
    }
  });

  return (
    <Float speed={1.0} rotationIntensity={0.15} floatIntensity={0.32} position={[4.7, -2.35, -3.9]}>
      <group scale={isMobile ? 0.58 : 0.88}>
        <mesh ref={ring1}>
          <torusGeometry args={[2.4, 0.017, 16, 64]} />
          <meshStandardMaterial
            color={primaryColor}
            emissive={primaryColor}
            emissiveIntensity={isLight ? 0.22 : 0.58}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>

        <mesh ref={node1} position={[2.4, 0, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color={isLight ? '#7B5B2C' : '#F1EEE7'} />
        </mesh>

        <mesh ref={ring2} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.8, 0.014, 16, 64]} />
          <meshStandardMaterial
            color={secondaryColor}
            emissive={secondaryColor}
            emissiveIntensity={isLight ? 0.16 : 0.42}
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>

        <mesh ref={node2} position={[1.8, 0, 0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>

        {!isMobile && (
          <mesh ref={ring3} rotation={[-Math.PI / 4, Math.PI / 4, 0]}>
            <torusGeometry args={[1.3, 0.013, 16, 64]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={isLight ? 0.18 : 0.45}
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
        )}
      </group>
    </Float>
  );
}

export default OrbitalSystem;
