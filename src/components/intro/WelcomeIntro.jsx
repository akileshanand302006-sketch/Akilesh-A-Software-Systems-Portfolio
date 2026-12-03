import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useDevicePerformance } from '../../hooks/useDevicePerformance';
import {
  INTRO_TIMING,
  createInitialSceneMotion,
  createIntroTimeline,
} from '../../animations/introTimeline';
import IntroTypography from './IntroTypography';
import IntroTransition from './IntroTransition';
import SkipIntro from './SkipIntro';
import './WelcomeIntro.css';

const IntroScene = lazy(() => import('./IntroScene'));

export const INTRO_SESSION_KEY = 'akilesh_portfolio_intro_seen';

function hasWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Checks whether the opening animation should play on initial mount.
 * Skips automatically during internal hash navigation or repeat renders within the same session,
 * unless explicitly requested via `?intro=replay`.
 */
export function shouldPlayWelcomeIntro() {
  if (typeof window === 'undefined') return false;

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === 'replay') {
      sessionStorage.removeItem(INTRO_SESSION_KEY);
      return true;
    }

    const hash = window.location.hash;
    if (hash && hash !== '#' && hash !== '#home') {
      sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
      return false;
    }

    return sessionStorage.getItem(INTRO_SESSION_KEY) !== 'true';
  } catch {
    return false;
  }
}

export default function WelcomeIntro({ theme = 'dark', onRevealStart, onComplete }) {
  const { deviceTier, isMobile, prefersReducedMotion } = useDevicePerformance();
  const [stage, setStage] = useState(1);
  const [webglReady, setWebglReady] = useState(() => hasWebGLSupport());
  const [hasExited, setHasExited] = useState(false);

  const rootRef = useRef(null);
  const ambientRef = useRef(null);
  const veilRef = useRef(null);
  const centerLineRef = useRef(null);
  const progressLineRef = useRef(null);
  const typographyRef = useRef(null);

  const sceneMotionRef = useRef(createInitialSceneMotion());
  const controllerRef = useRef(null);
  const finishedRef = useRef(false);

  const markSessionSeen = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
      // Ignore storage quota / privacy mode failures
    }
  }, []);

  const handleComplete = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    markSessionSeen();
    document.body.style.overflow = '';
    setHasExited(true);
    onRevealStart?.();
    onComplete?.();
  }, [markSessionSeen, onComplete, onRevealStart]);

  const handleRevealStart = useCallback(() => {
    markSessionSeen();
    document.body.style.overflow = '';
    onRevealStart?.();
  }, [markSessionSeen, onRevealStart]);

  // Lock page scroll only while intro occupies full viewport
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow || '';
    };
  }, []);

  // Choreographed GSAP Master Timeline + Reduced Motion + Hard Safety Timeout
  useEffect(() => {
    const safetyTimer = window.setTimeout(() => {
      handleRevealStart();
      handleComplete();
    }, INTRO_TIMING.MAX_SAFETY_MS);

    if (prefersReducedMotion) {
      setStage(4);
      const reduceRevealTimer = window.setTimeout(() => {
        handleRevealStart();
      }, 650);
      const reduceDoneTimer = window.setTimeout(() => {
        handleComplete();
      }, INTRO_TIMING.REDUCED_MOTION_MS);

      return () => {
        window.clearTimeout(safetyTimer);
        window.clearTimeout(reduceRevealTimer);
        window.clearTimeout(reduceDoneTimer);
      };
    }

    const controller = createIntroTimeline({
      sceneMotion: sceneMotionRef.current,
      refs: {
        rootEl: rootRef.current,
        ambientEl: ambientRef.current,
        centerLineEl: centerLineRef.current,
        veilEl: veilRef.current,
        progressLineEl: progressLineRef.current,
        typographyEl: typographyRef.current,
      },
      onStageChange: setStage,
      onRevealStart: handleRevealStart,
      onComplete: handleComplete,
    });

    controllerRef.current = controller;

    return () => {
      window.clearTimeout(safetyTimer);
      controller.timeline?.kill();
    };
  }, [handleComplete, handleRevealStart, prefersReducedMotion]);

  const handleSkip = useCallback(() => {
    if (finishedRef.current) return;
    if (controllerRef.current?.skip) {
      controllerRef.current.skip();
    } else {
      handleRevealStart();
      handleComplete();
    }
  }, [handleComplete, handleRevealStart]);

  // Keyboard shortcut: Escape or Enter skips discreetly
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip]);

  if (hasExited) return null;

  const use3D = webglReady && !prefersReducedMotion;

  return (
    <aside
      ref={rootRef}
      className={`welcome-intro-portal ${theme === 'light' ? 'is-light' : 'is-dark'}`}
      data-theme={theme}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Akilesh A's 3rd Year M.Sc. Software Systems Portfolio"
    >
      <IntroTransition
        ambientRef={ambientRef}
        veilRef={veilRef}
        stage={stage}
        showCssOrbFallback={!use3D}
        prefersReducedMotion={prefersReducedMotion}
      />

      {use3D && (
        <Suspense fallback={null}>
          <IntroScene
            theme={theme}
            sceneMotionRef={sceneMotionRef}
            deviceTier={deviceTier}
            isMobile={isMobile}
            prefersReducedMotion={prefersReducedMotion}
            onError={() => setWebglReady(false)}
          />
        </Suspense>
      )}

      <IntroTypography
        ref={typographyRef}
        stage={stage}
        centerLineRef={centerLineRef}
        prefersReducedMotion={prefersReducedMotion}
      />

      <SkipIntro
        onSkip={handleSkip}
        progressLineRef={progressLineRef}
        stage={stage}
      />
    </aside>
  );
}
