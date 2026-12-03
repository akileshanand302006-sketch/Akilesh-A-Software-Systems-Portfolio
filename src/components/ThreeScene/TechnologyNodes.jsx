import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

export function TechnologyNodes({ theme = 'dark', isMobile = false }) {
  const groupRef = useRef();
  const isLight = theme === 'light';

  const nodes = useMemo(() => [
    { label: 'Frontend', pos: [-1.8, 1.2, 0], color: isLight ? '#9E7840' : '#D6B779' },
    { label: 'API',      pos: [-0.6, 0.4, 0.4], color: isLight ? '#4B7A63' : '#6C9B83' },
    { label: 'Backend',  pos: [0.6, 0.8, -0.3], color: isLight ? '#5F6878' : '#C8CDD4' },
    { label: 'Database', pos: [1.6, -0.6, 0.2], color: isLight ? '#8E6B38' : '#A98555' },
    { label: 'AI/ML',    pos: [0.2, -1.2, -0.4], color: isLight ? '#9E7840' : '#E9D3A3' },
  ], [isLight]);

  const linePositions = useMemo(() => {
    const coords = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      coords.push(...nodes[i].pos, ...nodes[i + 1].pos);
    }
    coords.push(...nodes[4].pos, ...nodes[2].pos);
    coords.push(...nodes[4].pos, ...nodes[3].pos);
    return new Float32Array(coords);
  }, [nodes]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.13;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.08;
    }
  });

  return (
    <Float speed={1.1} rotationIntensity={0.14} floatIntensity={0.32} position={[-4.8, -1.8, -3.5]}>
      <group ref={groupRef} scale={isMobile ? 0.62 : 0.86}>
        {nodes.map((node, i) => (
          <group key={i} position={node.pos}>
            <mesh>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={isLight ? 0.35 : 0.8}
                roughness={0.22}
                metalness={0.65}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.23, 14, 14]} />
              <meshStandardMaterial
                color={node.color}
                transparent
                opacity={isLight ? 0.16 : 0.14}
                roughness={0.15}
                metalness={0.4}
              />
            </mesh>
          </group>
        ))}

        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={linePositions.length / 3}
              array={linePositions}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={isLight ? '#9E7840' : '#D6B779'}
            transparent
            opacity={isLight ? 0.18 : 0.28}
            depthWrite={false}
          />
        </lineSegments>
      </group>
    </Float>
  );
}

export default TechnologyNodes;
