import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

export function FloatingObjects({ theme = 'dark', isMobile = false, isTablet = false }) {
  const dbGroupRef = useRef();
  const codeCubeRef = useRef();
  const octaRef = useRef();
  const isLight = theme === 'light';

  const goldColor = isLight ? '#9E7840' : '#D6B779';
  const platinumColor = isLight ? '#5F6878' : '#C8CDD4';
  const emeraldColor = isLight ? '#4B7A63' : '#6C9B83';
  const glassOpacity = isLight ? 0.20 : 0.16;
  const wireOpacity = isLight ? 0.32 : 0.40;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (dbGroupRef.current) {
      dbGroupRef.current.rotation.y = t * 0.18;
      dbGroupRef.current.rotation.x = Math.sin(t * 0.22) * 0.08;
    }
    if (codeCubeRef.current) {
      codeCubeRef.current.rotation.x = t * 0.15;
      codeCubeRef.current.rotation.y = t * 0.22;
    }
    if (octaRef.current) {
      octaRef.current.rotation.y = t * 0.26;
      octaRef.current.rotation.z = t * 0.14;
    }
  });

  return (
    <group name="FloatingObjects">
      {!isMobile && (
        <Float speed={1.1} rotationIntensity={0.16} floatIntensity={0.35} position={[5.6, 2.5, -4.1]}>
          <group ref={dbGroupRef} scale={isTablet ? 0.56 : 0.68}>
            {[0.6, 0, -0.6].map((yPos, idx) => {
              const color = idx === 1 ? emeraldColor : goldColor;
              return (
                <group key={yPos} position={[0, yPos, 0]}>
                  <mesh>
                    <cylinderGeometry args={[0.9, 0.9, 0.34, 24]} />
                    <meshPhysicalMaterial
                      color={color}
                      transparent
                      opacity={glassOpacity}
                      roughness={0.14}
                      metalness={0.35}
                      clearcoat={0.9}
                      clearcoatRoughness={0.12}
                    />
                  </mesh>
                  <mesh>
                    <torusGeometry args={[0.92, 0.018, 12, 36]} />
                    <meshBasicMaterial color={color} transparent opacity={wireOpacity} />
                  </mesh>
                </group>
              );
            })}
          </group>
        </Float>
      )}

      <Float speed={1.3} rotationIntensity={0.2} floatIntensity={0.42} position={[-5.5, 0.85, -3.7]}>
        <group ref={codeCubeRef} scale={isMobile ? 0.52 : isTablet ? 0.64 : 0.76}>
          <mesh>
            <boxGeometry args={[1.4, 1.4, 1.4]} />
            <meshPhysicalMaterial
              color={platinumColor}
              transparent
              opacity={glassOpacity + 0.04}
              roughness={0.14}
              metalness={0.28}
              clearcoat={0.85}
            />
          </mesh>
          <mesh scale={0.45}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={goldColor}
              emissive={goldColor}
              emissiveIntensity={isLight ? 0.45 : 0.95}
              wireframe
            />
          </mesh>
          <mesh>
            <boxGeometry args={[1.41, 1.41, 1.41]} />
            <meshBasicMaterial color={goldColor} wireframe transparent opacity={wireOpacity * 0.42} />
          </mesh>
        </group>
      </Float>

      {!isMobile && (
        <Float speed={1.4} rotationIntensity={0.22} floatIntensity={0.4} position={[-4.2, 3.4, -4.6]}>
          <mesh ref={octaRef} scale={isTablet ? 0.52 : 0.66}>
            <octahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial
              color={goldColor}
              transparent
              opacity={glassOpacity}
              roughness={0.12}
              metalness={0.28}
              clearcoat={0.9}
            />
          </mesh>
        </Float>
      )}
    </group>
  );
}

export default FloatingObjects;
