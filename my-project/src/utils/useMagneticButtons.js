import { useEffect } from 'react';

const MAGNETIC_SELECTOR = '.magnetic-btn, .btn-org, .btn-blue';
const DESKTOP_BREAKPOINT = 922;

/**
 * Enables smooth GPU-composited magnetic cursor pull on primary CTA and
 * `.magnetic-btn` elements strictly on desktop fine-pointer (mouse) devices.
 * Automatically disabled on mobile viewports, touchscreens, and reduced-motion.
 */
const useMagneticButtons = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const isEligibleEnvironment = () =>
      pointerQuery.matches &&
      !motionQuery.matches &&
      window.innerWidth > DESKTOP_BREAKPOINT;

    let activeEl = null;
    const clearTimers = new WeakMap();

    const releaseElement = (el, immediate = false) => {
      if (!el) return;
      delete el.dataset.magneticActive;

      const existingTimer = clearTimers.get(el);
      if (existingTimer) clearTimeout(existingTimer);

      el.style.transition = immediate
        ? 'transform 110ms ease'
        : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0px, 0px, 0px)';

      const t = setTimeout(() => {
        if (el.dataset.magneticActive !== '1') {
          el.style.transform = '';
          el.style.transition = '';
        }
        clearTimers.delete(el);
      }, immediate ? 120 : 430);
      clearTimers.set(el, t);
    };

    const handlePointerMove = (e) => {
      if (e.pointerType !== 'mouse' || !isEligibleEnvironment()) {
        if (activeEl) {
          releaseElement(activeEl, true);
          activeEl = null;
        }
        return;
      }

      const target = e.target?.closest?.(MAGNETIC_SELECTOR);
      if (activeEl && activeEl !== target) {
        releaseElement(activeEl);
        activeEl = null;
      }

      if (
        !target ||
        target.disabled ||
        target.getAttribute('aria-disabled') === 'true' ||
        target.closest('.MuiMenu-paper')
      ) {
        return;
      }

      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);

      const maxX = rect.width <= 48 ? 4 : rect.width > 200 ? 5 : 7;
      const maxY = rect.height <= 48 ? 4 : 5;

      const tx = Math.max(-maxX, Math.min(maxX, dx * 0.26));
      const ty = Math.max(-maxY, Math.min(maxY, dy * 0.28));

      const pendingTimer = clearTimers.get(target);
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        clearTimers.delete(target);
      }

      target.dataset.magneticActive = '1';
      target.style.transition = 'transform 85ms cubic-bezier(0.22, 1, 0.36, 1)';
      target.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      activeEl = target;
    };

    const handlePointerOut = (e) => {
      if (!activeEl) return;
      const nextTarget = e.relatedTarget?.closest?.(MAGNETIC_SELECTOR);
      if (nextTarget !== activeEl) {
        releaseElement(activeEl);
        activeEl = null;
      }
    };

    const handlePointerDown = () => {
      if (activeEl) {
        releaseElement(activeEl, true);
        activeEl = null;
      }
    };

    const handleEnvChange = () => {
      if (!isEligibleEnvironment() && activeEl) {
        releaseElement(activeEl, true);
        activeEl = null;
      }
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerout', handlePointerOut, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('blur', handlePointerDown);
    window.addEventListener('resize', handleEnvChange);
    pointerQuery.addEventListener('change', handleEnvChange);
    motionQuery.addEventListener('change', handleEnvChange);

    return () => {
      if (activeEl) releaseElement(activeEl, true);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', handlePointerDown);
      window.removeEventListener('resize', handleEnvChange);
      pointerQuery.removeEventListener('change', handleEnvChange);
      motionQuery.removeEventListener('change', handleEnvChange);
    };
  }, []);
};

export default useMagneticButtons;
