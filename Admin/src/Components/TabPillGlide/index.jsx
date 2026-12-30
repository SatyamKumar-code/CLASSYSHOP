import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { cancelPillAnimation, glidePillElement } from './glidePill';

/**
 * Segmented tab bar with a two-phase elastic gliding active pill indicator.
 */
const TabPillGlide = ({
  tabs = [],
  activeId,
  onChange,
  className = '',
  ariaLabel = 'Tabs',
}) => {
  const trackRef = useRef(null);
  const pillRef = useRef(null);
  const tabRefs = useRef({});
  const hasPlacedRef = useRef(false);
  const lastActiveIdRef = useRef(activeId);
  const lastTrackWidthRef = useRef(0);
  const prevRectRef = useRef(null);
  const timerRef = useRef(null);

  const syncPill = useCallback(
    (animate = true) => {
      glidePillElement({
        pill: pillRef.current,
        targetEl: tabRefs.current[activeId],
        prevRectRef,
        timerRef,
        animate,
      });
    },
    [activeId]
  );

  useLayoutEffect(() => {
    const activeEl = tabRefs.current[activeId];
    if (!activeEl) return;

    if (!hasPlacedRef.current) {
      hasPlacedRef.current = true;
      lastActiveIdRef.current = activeId;
      syncPill(false);
      return;
    }

    if (lastActiveIdRef.current !== activeId) {
      lastActiveIdRef.current = activeId;
      syncPill(true);
    }
  }, [syncPill, tabs.length, activeId]);

  useEffect(() => {
    const timer = timerRef;
    return () => cancelPillAnimation(timer);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const activeEl = tabRefs.current[activeId];
    if (!track || typeof ResizeObserver === 'undefined') return;
    lastTrackWidthRef.current = track.clientWidth;
    let lastActiveWidth = activeEl?.offsetWidth || 0;

    const observer = new ResizeObserver(() => {
      if (timerRef.current) return;
      const currActiveWidth = activeEl?.offsetWidth || 0;
      if (track.clientWidth !== lastTrackWidthRef.current || currActiveWidth !== lastActiveWidth) {
        lastTrackWidthRef.current = track.clientWidth;
        lastActiveWidth = currActiveWidth;
        syncPill(false);
      }
    });
    observer.observe(track);
    if (activeEl) observer.observe(activeEl);

    let cancelled = false;
    if (document?.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled && !timerRef.current) {
          syncPill(false);
        }
      });
    }

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [syncPill, activeId]);

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`tab-pill-track ${className}`}
    >
      <span ref={pillRef} className="tab-pill-glider" aria-hidden="true" />
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={tab.ariaLabel || (typeof tab.label === 'string' ? tab.label : undefined)}
            ref={(el) => {
              if (el) tabRefs.current[tab.id] = el;
              else delete tabRefs.current[tab.id];
            }}
            className={`tab-pill-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onChange?.(tab.id)}
          >
            {tab.icon}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default TabPillGlide;
