const MID_BASE_WIDTH = 100;

export function cancelPillAnimation(animRef) {
  if (Array.isArray(animRef?.current)) {
    animRef.current.forEach((anim) => anim?.cancel?.());
    animRef.current = null;
  } else if (animRef?.current) {
    animRef.current.cancel();
    animRef.current = null;
  }
}

function ensurePillParts(pill) {
  if (pill._pillParts) return pill._pillParts;

  pill.innerHTML = '';

  const leftCap = document.createElement('span');
  leftCap.className = 'pill-part-cap-left';

  const midBar = document.createElement('span');
  midBar.className = 'pill-part-mid';
  midBar.style.width = `${MID_BASE_WIDTH}px`;
  midBar.style.transformOrigin = '0 50%';

  const rightCap = document.createElement('span');
  rightCap.className = 'pill-part-cap-right';

  pill.appendChild(midBar);
  pill.appendChild(leftCap);
  pill.appendChild(rightCap);

  pill._pillParts = { leftCap, midBar, rightCap, capRadius: 17 };
  return pill._pillParts;
}

/**
 * Pure GPU-composited 3-part pill glide (left cap + stretchable flat bar + right cap).
 * Uses a 100px base middle bar with 2px cap overlap so GPU rasterization never
 * culls or leaves gaps, while keeping half-circle caps 100% undistorted.
 */
export function glidePillElement({
  pill,
  targetEl,
  prevRectRef,
  timerRef,
  animate = true,
}) {
  if (!pill || !targetEl) {
    cancelPillAnimation(timerRef);
    if (pill) pill.style.opacity = '0';
    prevRectRef.current = null;
    return;
  }

  const parts = ensurePillParts(pill);
  const { leftCap, midBar, rightCap } = parts;

  const nextLeft = targetEl.offsetLeft;
  const nextWidth = Math.max(1, targetEl.offsetWidth);
  const pillHeight = pill.offsetHeight || targetEl.offsetHeight || 34;

  let startRect = prevRectRef.current;
  if (Array.isArray(timerRef.current) && typeof window !== 'undefined') {
    const leftTx = new DOMMatrixReadOnly(window.getComputedStyle(leftCap).transform).m41;
    const rightTx = new DOMMatrixReadOnly(window.getComputedStyle(rightCap).transform).m41;
    const prevR = parts.capRadius || 17;
    if (Number.isFinite(leftTx) && Number.isFinite(rightTx)) {
      startRect = {
        left: leftTx,
        width: Math.max(prevR * 2, rightTx + prevR - leftTx),
      };
    }
  }

  cancelPillAnimation(timerRef);

  const minWidth = startRect ? Math.min(startRect.width, nextWidth) : nextWidth;
  const R = Math.max(4, Math.min(Math.ceil(pillHeight / 2), Math.floor(minWidth / 2)));
  parts.capRadius = R;

  leftCap.style.width = `${R}px`;
  rightCap.style.width = `${R}px`;
  leftCap.style.borderRadius = `${R}px 0 0 ${R}px`;
  rightCap.style.borderRadius = `0 ${R}px ${R}px 0`;

  const midTransform = (l, w) => {
    const overlap = Math.min(2, Math.floor(R / 2));
    const span = Math.max(0, w - 2 * R + overlap * 2);
    return `translate3d(${l + R - overlap}px, 0, 0) scaleX(${span / MID_BASE_WIDTH})`;
  };

  const applyFrame = (left, width) => {
    leftCap.style.transform = `translate3d(${left}px, 0, 0)`;
    rightCap.style.transform = `translate3d(${left + width - R}px, 0, 0)`;
    midBar.style.transform = midTransform(left, width);
  };

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  pill.style.opacity = '1';

  if (
    !animate ||
    !startRect ||
    reducedMotion ||
    typeof leftCap.animate !== 'function' ||
    Math.abs(nextLeft - startRect.left) < 2
  ) {
    applyFrame(nextLeft, nextWidth);
    prevRectRef.current = { left: nextLeft, width: nextWidth };
    return;
  }

  const movingRight = nextLeft > startRect.left;
  const distance = Math.abs(nextLeft - startRect.left);

  const stretchLeft = movingRight
    ? startRect.left + distance * 0.16
    : nextLeft;
  const stretchRight = movingRight
    ? nextLeft + nextWidth
    : startRect.left + startRect.width - distance * 0.16;
  const stretchWidth = Math.max(nextWidth, stretchRight - stretchLeft);

  const makeKeyframes = (fn) => [
    { ...fn(startRect.left, startRect.width), easing: 'cubic-bezier(0.32, 0, 0.24, 1)' },
    { offset: 0.38, ...fn(stretchLeft, stretchWidth), easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    { ...fn(nextLeft, nextWidth) },
  ];

  const timing = { duration: 390, fill: 'forwards' };

  const animLeft = leftCap.animate(
    makeKeyframes((l) => ({ transform: `translate3d(${l}px, 0, 0)` })),
    timing
  );
  const animRight = rightCap.animate(
    makeKeyframes((l, w) => ({ transform: `translate3d(${l + w - R}px, 0, 0)` })),
    timing
  );
  const animMid = midBar.animate(
    makeKeyframes((l, w) => ({ transform: midTransform(l, w) })),
    timing
  );

  const group = [animLeft, animRight, animMid];
  timerRef.current = group;

  animLeft.onfinish = () => {
    if (timerRef.current === group) {
      timerRef.current = null;
      applyFrame(nextLeft, nextWidth);
      group.forEach((a) => a.cancel());
    }
  };

  prevRectRef.current = { left: nextLeft, width: nextWidth };
}
