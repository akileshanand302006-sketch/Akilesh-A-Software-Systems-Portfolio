import gsap from 'gsap';

/**
 * Choreographed timing constants (seconds) for the 5-scene Welcome Intro.
 * Total natural duration: ~6.1s (plus reduced-motion fast mode ~1.1s).
 */
export const INTRO_TIMING = {
  SCENE_1_END: 1.0,
  SCENE_2_START: 0.95,
  SCENE_3_START: 2.45,
  SCENE_4_START: 3.95,
  SCENE_5_START: 5.15,
  TOTAL_DURATION: 6.15,
  MAX_SAFETY_MS: 7400,
  REDUCED_MOTION_MS: 1150,
};

/**
 * Shared mutable animation state consumed inside R3F `useFrame` without causing React re-renders.
 */
export function createInitialSceneMotion() {
  return {
    ambientIntensity: 0,
    orbScale: 0.56,
    orbOpacity: 0.08,
    orbEnergy: 0.25,
    ringsScale: 0.72,
    ringsOpacity: 0.12,
    ringSpeed: 0.45,
    particleOpacity: 0,
    particleSpread: 0.85,
    cameraZ: 7.4,
    revealSurge: 0,
  };
}

/**
 * Builds the master GSAP timeline coordinating all 5 cinematic scenes.
 */
export function createIntroTimeline({
  sceneMotion,
  refs = {},
  onStageChange,
  onRevealStart,
  onComplete,
}) {
  const { rootEl, ambientEl, centerLineEl, veilEl, progressLineEl, typographyEl } = refs;

  let revealTriggered = false;
  let completed = false;

  const fireReveal = () => {
    if (!revealTriggered) {
      revealTriggered = true;
      onRevealStart?.();
    }
  };

  const fireComplete = () => {
    if (!completed) {
      completed = true;
      fireReveal();
      onComplete?.();
    }
  };

  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: fireComplete,
  });

  // ── SCENE 01 (0.0s – 1.0s): Dark Cinematic Reveal ────────────────────────
  tl.call(() => onStageChange?.(1), [], 0);

  if (ambientEl) {
    tl.fromTo(
      ambientEl,
      { opacity: 0, scale: 0.86 },
      { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out' },
      0
    );
  }

  if (centerLineEl) {
    tl.fromTo(
      centerLineEl,
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.85, ease: 'power4.out' },
      0.14
    );
  }

  tl.to(
    sceneMotion,
    {
      ambientIntensity: 0.75,
      orbOpacity: 0.22,
      orbScale: 0.72,
      ringsOpacity: 0.28,
      particleOpacity: 0.72,
      cameraZ: 6.9,
      duration: 1.0,
      ease: 'power2.out',
    },
    0
  );

  // Progress hairline sweeps quietly across full intro duration
  if (progressLineEl) {
    tl.fromTo(
      progressLineEl,
      { scaleX: 0 },
      { scaleX: 1, duration: INTRO_TIMING.SCENE_5_START, ease: 'none' },
      0
    );
  }

  // ── SCENE 02 (0.95s – 2.45s): Signature Identity Reveal ──────────────────
  tl.call(() => onStageChange?.(2), [], INTRO_TIMING.SCENE_2_START);

  if (centerLineEl) {
    tl.to(
      centerLineEl,
      { opacity: 0.32, scaleX: 0.55, duration: 0.65, ease: 'power2.inOut' },
      INTRO_TIMING.SCENE_2_START + 0.15
    );
  }

  tl.to(
    sceneMotion,
    {
      orbOpacity: 0.36,
      orbScale: 0.84,
      ringsOpacity: 0.42,
      particleOpacity: 0.9,
      cameraZ: 6.45,
      duration: 1.4,
      ease: 'sine.inOut',
    },
    INTRO_TIMING.SCENE_2_START
  );

  // ── SCENE 03 (2.45s – 3.95s): Premium Welcome Message ────────────────────
  tl.call(() => onStageChange?.(3), [], INTRO_TIMING.SCENE_3_START);

  tl.to(
    sceneMotion,
    {
      orbOpacity: 0.48,
      orbScale: 0.92,
      ringsOpacity: 0.56,
      ringSpeed: 0.65,
      cameraZ: 6.1,
      duration: 1.45,
      ease: 'sine.inOut',
    },
    INTRO_TIMING.SCENE_3_START
  );

  // ── SCENE 04 (3.95s – 5.15s): Liquid Glass Transformation ────────────────
  tl.call(() => onStageChange?.(4), [], INTRO_TIMING.SCENE_4_START);

  tl.to(
    sceneMotion,
    {
      ambientIntensity: 1.0,
      orbOpacity: 0.9,
      orbScale: 1.08,
      orbEnergy: 0.85,
      ringsScale: 1.08,
      ringsOpacity: 0.92,
      ringSpeed: 1.15,
      particleSpread: 1.08,
      cameraZ: 5.35,
      duration: 1.15,
      ease: 'power2.inOut',
    },
    INTRO_TIMING.SCENE_4_START
  );

  // ── SCENE 05 (5.15s – 6.15s): Seamless Homepage Reveal ───────────────────
  tl.call(
    () => {
      onStageChange?.(5);
      fireReveal();
    },
    [],
    INTRO_TIMING.SCENE_5_START
  );

  tl.to(
    sceneMotion,
    {
      orbScale: 4.4,
      orbOpacity: 0.18,
      ringsScale: 3.3,
      ringsOpacity: 0,
      particleOpacity: 0,
      particleSpread: 1.8,
      revealSurge: 1,
      cameraZ: 3.5,
      duration: 0.95,
      ease: 'power3.inOut',
    },
    INTRO_TIMING.SCENE_5_START
  );

  if (typographyEl) {
    tl.to(
      typographyEl,
      {
        opacity: 0,
        y: -26,
        scale: 0.985,
        duration: 0.52,
        ease: 'power2.in',
      },
      INTRO_TIMING.SCENE_5_START
    );
  }

  if (veilEl) {
    tl.to(
      veilEl,
      {
        opacity: 0.38,
        duration: 0.34,
        ease: 'power2.out',
      },
      INTRO_TIMING.SCENE_5_START + 0.08
    ).to(
      veilEl,
      {
        opacity: 0,
        duration: 0.54,
        ease: 'power2.inOut',
      },
      INTRO_TIMING.SCENE_5_START + 0.42
    );
  }

  if (rootEl) {
    tl.to(
      rootEl,
      {
        opacity: 0,
        duration: 0.72,
        ease: 'power2.inOut',
      },
      INTRO_TIMING.SCENE_5_START + 0.28
    );
  }

  return {
    timeline: tl,
    skip: () => {
      tl.kill();
      fireReveal();

      const exitTl = gsap.timeline({ onComplete: fireComplete });

      exitTl.to(
        sceneMotion,
        {
          orbScale: 3.6,
          orbOpacity: 0.1,
          ringsScale: 2.8,
          ringsOpacity: 0,
          particleOpacity: 0,
          revealSurge: 1,
          cameraZ: 3.8,
          duration: 0.48,
          ease: 'power3.inOut',
        },
        0
      );

      if (typographyEl) {
        exitTl.to(
          typographyEl,
          { opacity: 0, y: -18, duration: 0.28, ease: 'power2.in' },
          0
        );
      }

      if (rootEl) {
        exitTl.to(
          rootEl,
          { opacity: 0, duration: 0.48, ease: 'power2.out' },
          0.08
        );
      }
    },
  };
}
