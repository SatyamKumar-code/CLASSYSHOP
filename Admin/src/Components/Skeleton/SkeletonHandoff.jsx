import React, { useEffect, useState } from 'react';

const MOBILE_QUERY = '(max-width: 922px)';

const getIsMobile = () =>
  typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;

/**
 * Smoothly crossfades an active skeleton into loaded content so the user
 * feels the transition instead of a hard cut. Respects Admin mobile ergonomics:
 * - mobileMode="off": instant swap on mobile (<= 922px)
 * - mobileMode="gentle": lightweight fade/settle on mobile (optional overlay)
 * - mobileMode="full": full crossfade + settle on mobile as well
 */
const SkeletonHandoff = ({
  loading,
  skeleton,
  children,
  mobileMode = 'gentle',
  mobileOverlay = false,
  duration = 460,
  className = '',
}) => {
  const [isMobile, setIsMobile] = useState(getIsMobile);
  const [prevLoading, setPrevLoading] = useState(loading);
  const [isHandingOff, setIsHandingOff] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const skipOnMobile = isMobile && mobileMode === 'off';

  if (loading !== prevLoading) {
    setPrevLoading(loading);
    if (loading || skipOnMobile) {
      setIsHandingOff(false);
    } else {
      setIsHandingOff(true);
    }
  }

  useEffect(() => {
    if (!isHandingOff) return;
    const timer = setTimeout(() => setIsHandingOff(false), duration);
    return () => clearTimeout(timer);
  }, [isHandingOff, duration]);

  if (loading) {
    return <div className={className}>{skeleton}</div>;
  }

  if (skipOnMobile || !isHandingOff) {
    return <div className={className}>{children}</div>;
  }

  const showOverlay = !isMobile || mobileMode === 'full' || mobileOverlay;
  const contentAnimClass =
    isMobile && mobileMode === 'gentle'
      ? 'skeleton-handoff-content--gentle'
      : 'skeleton-handoff-content--enter';

  return (
    <div className={`skeleton-handoff-root ${className}`}>
      <div className={contentAnimClass}>{children}</div>
      {showOverlay && (
        <div className="skeleton-handoff-overlay" aria-hidden="true">
          {skeleton}
        </div>
      )}
    </div>
  );
};

export default SkeletonHandoff;
