import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function NetworkField({ theme = 'dark', isMobile = false, isTablet = false }) {
  const pointsRef = useRef();
  const linesRef = useRef();
  const isLight = theme === 'light';

  const count = isMobile ? 22 : isTablet ? 36 : 52;
  const maxDistance = 3.8;

  const [pointsGeo, linesGeo] = useMemo(() => {
    const coords = [];
    for (let i = 0; i < count; i++) {
      coords.push(
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 4 - 3.8
      );
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));

    const linePositions = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = coords[i * 3] - coords[j * 3];
        const dy = coords[i * 3 + 1] - coords[j * 3 + 1];
        const dz = coords[i * 3 + 2] - coords[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < maxDistance) {
          linePositions.push(
            coords[i * 3], coords[i * 3 + 1], coords[i * 3 + 2],
            coords[j * 3], coords[j * 3 + 1], coords[j * 3 + 2]
          );
        }
      }
    }

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

    return [pGeo, lGeo];
  }, [count]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.035;
    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.5;
      pointsRef.current.rotation.x = Math.sin(t) * 0.07;
    }
    if (linesRef.current) {
      linesRef.current.rotation.y = t * 0.5;
      linesRef.current.rotation.x = Math.sin(t) * 0.07;
    }
  });

  const nodeColor = isLight ? '#9E7840' : '#D6B779';
  const lineColor = isLight ? '#A98555' : '#A98555';

  return (
    <group name="NetworkField">
      <points ref={pointsRef} geometry={pointsGeo}>
        <pointsMaterial
          size={isMobile ? 0.048 : 0.072}
          color={nodeColor}
          transparent
          opacity={isLight ? 0.34 : 0.52}
          sizeAttenuation
        />
      </points>

      <lineSegments ref={linesRef} geometry={linesGeo}>
        <lineBasicMaterial
          color={lineColor}
          transparent
          opacity={isLight ? 0.09 : 0.14}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}

export default NetworkField;
