import React, { forwardRef } from 'react';

/**
 * Physical Liquid Glass Material engineered for single-pass GPU rendering.
 * Delivers high-clarity clearcoat, iridescence, and champagne reflections without transmission FBO lag.
 */
const GlassMaterial = forwardRef(function GlassMaterial(
  {
    color = '#1B2028',
    emissive = '#A98555',
    emissiveIntensity = 0.08,
    opacity = 0.42,
    roughness = 0.08,
    metalness = 0.14,
    clearcoat = 1,
    clearcoatRoughness = 0.05,
    ior = 1.48,
    iridescence = 0.45,
    iridescenceIOR = 1.32,
  },
  ref
) {
  return (
    <meshPhysicalMaterial
      ref={ref}
      color={color}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
      transparent
      opacity={opacity}
      roughness={roughness}
      metalness={metalness}
      clearcoat={clearcoat}
      clearcoatRoughness={clearcoatRoughness}
      ior={ior}
      reflectivity={0.95}
      iridescence={iridescence}
      iridescenceIOR={iridescenceIOR}
      depthWrite={false}
    />
  );
});

export default GlassMaterial;
