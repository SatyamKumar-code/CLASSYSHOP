import { useCallback, useEffect, useMemo, useRef } from 'react';

/**
 * Adds smooth momentum-driven horizontal Velocity Tilt (`--velocity-tilt`)
 * to Swiper card carousels on drag, flick, and navigation transitions.
 */
const useSwiperVelocityTilt = (maxTilt = 4) => {
  const stateRef = useRef({
    swiper: null,
    lastTranslate: null,
    lastTime: 0,
    lastMoveTime: 0,
    targetTilt: 0,
    currentTilt: 0,
    rafId: null,
  });

  const startLoopRef = useRef(() => {});

  useEffect(() => {
    const state = stateRef;

    const step = () => {
      const s = state.current;
      const now = performance.now();

      if (now - s.lastMoveTime > 24) {
        s.targetTilt *= 0.82;
      }

      s.currentTilt += (s.targetTilt - s.currentTilt) * 0.28;

      if (Math.abs(s.currentTilt) < 0.04 && Math.abs(s.targetTilt) < 0.04) {
        s.currentTilt = 0;
        s.targetTilt = 0;
        s.swiper?.wrapperEl?.style.setProperty('--velocity-tilt', '0deg');
        s.rafId = null;
        return;
      }

      s.swiper?.wrapperEl?.style.setProperty(
        '--velocity-tilt',
        `${s.currentTilt.toFixed(2)}deg`
      );
      s.rafId = requestAnimationFrame(step);
    };

    startLoopRef.current = () => {
      const s = state.current;
      if (!s.rafId) {
        s.rafId = requestAnimationFrame(step);
      }
    };

    return () => {
      const s = state.current;
      if (s.rafId) {
        cancelAnimationFrame(s.rafId);
        s.rafId = null;
      }
      startLoopRef.current = () => {};
      s.swiper?.wrapperEl?.style.setProperty('--velocity-tilt', '0deg');
    };
  }, []);

  const onSetTranslate = useCallback(
    (swiper, translate) => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }

      const s = stateRef.current;
      s.swiper = swiper;
      const now = performance.now();

      if (s.lastTranslate === null) {
        s.lastTranslate = translate;
        s.lastTime = now;
        return;
      }

      const dt = Math.max(8, now - s.lastTime);
      const delta = translate - s.lastTranslate;
      s.lastTranslate = translate;
      s.lastTime = now;

      // Ignore tiny subpixel jitter or instant jump resets
      if (Math.abs(delta) < 0.5 || Math.abs(delta) > 350) return;

      s.lastMoveTime = now;
      const velocity = (delta / dt) * 16;
      const clampedTilt = Math.max(-maxTilt, Math.min(maxTilt, -velocity * 0.16));
      s.targetTilt = clampedTilt;
      startLoopRef.current();
    },
    [maxTilt]
  );

  const onTransitionEnd = useCallback(() => {
    const s = stateRef.current;
    s.targetTilt = 0;
    s.lastTranslate = null;
    startLoopRef.current();
  }, []);

  return useMemo(
    () => ({
      onSetTranslate,
      onTransitionEnd,
    }),
    [onSetTranslate, onTransitionEnd]
  );
};

export default useSwiperVelocityTilt;
