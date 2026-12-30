import React, { useCallback, useEffect, useRef, useState } from 'react';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';

/**
 * Guarded action button for destructive Admin operations (row deletes and bulk deletes).
 * Requires a sustained pointer or keyboard hold until progress completes before invoking `onConfirm`.
 */
const HoldToConfirmButton = ({
  onConfirm,
  variant = 'icon',
  duration,
  tooltip = 'Hold to delete',
  className = '',
  disabled = false,
  children,
  ...buttonProps
}) => {
  const holdDuration = duration ?? (variant === 'bar' ? 1350 : 1050);

  const btnRef = useRef(null);
  const onConfirmRef = useRef(onConfirm);
  const holdStartRef = useRef(0);
  const confirmedRef = useRef(false);
  const hintTimerRef = useRef(null);
  const nudgeTimerRef = useRef(null);
  const popTimerRef = useRef(null);

  const [isHolding, setIsHolding] = useState(false);
  const [isNudging, setIsNudging] = useState(false);
  const [isConfirmedPop, setIsConfirmedPop] = useState(false);
  const [tapHintOpen, setTapHintOpen] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);

  useEffect(() => {
    onConfirmRef.current = onConfirm;
  }, [onConfirm]);

  const showTapHint = useCallback(() => {
    setIsNudging(true);
    setTapHintOpen(true);
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);

    nudgeTimerRef.current = setTimeout(() => setIsNudging(false), 320);
    hintTimerRef.current = setTimeout(() => setTapHintOpen(false), 1300);
  }, []);

  const startHold = useCallback(() => {
    if (disabled || isHolding) return;
    confirmedRef.current = false;
    holdStartRef.current = performance.now();
    setTapHintOpen(false);
    setIsNudging(false);
    setIsHolding(true);
  }, [disabled, isHolding]);

  const cancelHold = useCallback(
    (showHintOnQuickTap = true) => {
      if (!isHolding) return;
      const elapsed = performance.now() - holdStartRef.current;
      setIsHolding(false);
      btnRef.current?.style.setProperty('--hold-progress', '0');

      if (!confirmedRef.current && showHintOnQuickTap && elapsed < 450) {
        showTapHint();
      }
    },
    [isHolding, showTapHint]
  );

  useEffect(() => {
    if (!isHolding) return;

    let rafId = null;

    const step = (now) => {
      const elapsed = now - holdStartRef.current;
      const progress = Math.min(1, Math.max(0, elapsed / holdDuration));
      btnRef.current?.style.setProperty('--hold-progress', progress.toFixed(4));

      if (progress >= 1) {
        confirmedRef.current = true;
        setIsHolding(false);
        btnRef.current?.style.setProperty('--hold-progress', '0');
        setIsConfirmedPop(true);
        if (popTimerRef.current) clearTimeout(popTimerRef.current);
        popTimerRef.current = setTimeout(() => setIsConfirmedPop(false), 280);
        onConfirmRef.current?.();
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    const handleGlobalRelease = () => cancelHold(true);
    window.addEventListener('pointerup', handleGlobalRelease);
    window.addEventListener('pointercancel', handleGlobalRelease);
    window.addEventListener('blur', handleGlobalRelease);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointerup', handleGlobalRelease);
      window.removeEventListener('pointercancel', handleGlobalRelease);
      window.removeEventListener('blur', handleGlobalRelease);
    };
  }, [isHolding, holdDuration, cancelHold]);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
    };
  }, []);

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startHold();
  };

  const handlePointerLeave = () => {
    if (isHolding) {
      cancelHold(false);
    }
    setHoverOpen(false);
  };

  const handleKeyDown = (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      cancelHold(true);
    }
  };

  const stateClasses = [
    'hold-confirm-btn',
    variant === 'bar' ? 'hold-confirm-bar' : 'hold-confirm-icon',
    isHolding ? 'is-holding' : '',
    isNudging ? 'is-nudging' : '',
    isConfirmedPop ? 'is-confirmed' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tooltip
      title={tooltip}
      placement="top"
      arrow
      open={Boolean(tooltip) && (tapHintOpen || hoverOpen || isHolding)}
      onOpen={() => setHoverOpen(true)}
      onClose={() => setHoverOpen(false)}
    >
      <span className="inline-flex">
        <Button
          ref={btnRef}
          type="button"
          disabled={disabled}
          aria-label={tooltip}
          className={stateClasses}
          onPointerDown={handlePointerDown}
          onPointerLeave={handlePointerLeave}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onBlur={() => cancelHold(false)}
          onContextMenu={(e) => e.preventDefault()}
          {...buttonProps}
        >
          {variant === 'icon' ? (
            <>
              <span className="hold-confirm-wash" aria-hidden="true" />
              <svg
                className="hold-confirm-ring"
                viewBox="0 0 36 36"
                aria-hidden="true"
              >
                <circle className="hold-confirm-ring-track" cx="18" cy="18" r="16.5" />
                <circle className="hold-confirm-ring-progress" cx="18" cy="18" r="16.5" />
              </svg>
              <span className="hold-confirm-icon-content">{children}</span>
            </>
          ) : (
            <>
              <span className="hold-confirm-bar-fill" aria-hidden="true" />
              <span className="hold-confirm-bar-label">{children}</span>
            </>
          )}
        </Button>
      </span>
    </Tooltip>
  );
};

export default HoldToConfirmButton;
