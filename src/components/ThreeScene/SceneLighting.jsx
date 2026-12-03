import React from 'react';

export function SceneLighting({ theme = 'dark' }) {
  const isLight = theme === 'light';

  return (
    <group name="SceneLighting">
      <ambientLight intensity={isLight ? 1.15 : 0.45} />
      <directionalLight
        position={[8, 12, 10]}
        intensity={isLight ? 1.7 : 1.15}
        color={isLight ? '#FFFDF8' : '#F1EEE7'}
      />
      <pointLight
        position={[-10, -6, -5]}
        intensity={isLight ? 1.35 : 2.4}
        color={isLight ? '#A98555' : '#D6B779'}
        distance={28}
      />
      <pointLight
        position={[6, -8, 6]}
        intensity={isLight ? 1.1 : 1.75}
        color={isLight ? '#4B7A63' : '#6C9B83'}
        distance={22}
      />
      <pointLight
        position={[0, -10, -2]}
        intensity={isLight ? 0.85 : 1.35}
        color={isLight ? '#8E6B38' : '#C8CDD4'}
        distance={18}
      />
    </group>
  );
}

export default SceneLighting;
