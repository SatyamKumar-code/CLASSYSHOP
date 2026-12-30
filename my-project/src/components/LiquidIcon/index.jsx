import React, { useId } from 'react';

const WAVE_PATH_BACK = 'M0 7 Q6 3.5 12 7 T24 7 T36 7 T48 7 L48 38 L0 38 Z';
const WAVE_PATH_FRONT = 'M0 7 Q6 10.5 12 7 T24 7 T36 7 T48 7 L48 38 L0 38 Z';

const ICON_SHAPES = {
  heart: {
    clipPaths: [
      'M12 20.6C12 20.6 3.5 15.1 3.5 8.9C3.5 5.9 5.8 3.6 8.7 3.6C10.4 3.6 11.4 4.5 12 5.4C12.6 4.5 13.6 3.6 15.3 3.6C18.2 3.6 20.5 5.9 20.5 8.9C20.5 15.1 12 20.6 12 20.6Z',
    ],
    outlines: [
      'M12 20.6C12 20.6 3.5 15.1 3.5 8.9C3.5 5.9 5.8 3.6 8.7 3.6C10.4 3.6 11.4 4.5 12 5.4C12.6 4.5 13.6 3.6 15.3 3.6C18.2 3.6 20.5 5.9 20.5 8.9C20.5 15.1 12 20.6 12 20.6Z',
    ],
  },
  home: {
    clipPaths: [
      'M3.5 10.4L12 3.6L20.5 10.4V19.5C20.5 20.2 19.9 20.8 19.2 20.8H4.8C4.1 20.8 3.5 20.2 3.5 19.5V10.4Z',
    ],
    outlines: [
      'M3.5 10.4L12 3.6L20.5 10.4V19.5C20.5 20.2 19.9 20.8 19.2 20.8H4.8C4.1 20.8 3.5 20.2 3.5 19.5V10.4Z',
    ],
    innerDetails: ['M9.5 20.8V14.5H14.5V20.8'],
  },
  search: {
    clipPaths: ['M10.5 4A6.5 6.5 0 1 0 10.5 17A6.5 6.5 0 1 0 10.5 4Z'],
    outlines: [
      'M10.5 4A6.5 6.5 0 1 0 10.5 17A6.5 6.5 0 1 0 10.5 4Z',
      'M15.4 15.4L20.5 20.5',
    ],
  },
  orders: {
    clipPaths: [
      'M5.5 8.5H18.5L19.5 20C19.5 20.5 19.1 20.9 18.6 20.9H5.4C4.9 20.9 4.5 20.5 4.5 20L5.5 8.5Z',
    ],
    outlines: [
      'M5.5 8.5H18.5L19.5 20C19.5 20.5 19.1 20.9 18.6 20.9H5.4C4.9 20.9 4.5 20.5 4.5 20L5.5 8.5Z',
      'M8.5 8.5V6.5C8.5 4.6 10.1 3 12 3C13.9 3 15.5 4.6 15.5 6.5V8.5',
    ],
    innerDetails: ['M9.2 14.8L11.2 16.8L15 12.8'],
  },
  user: {
    clipPaths: [
      'M12 4A3.8 3.8 0 1 0 12 11.6A3.8 3.8 0 1 0 12 4Z',
      'M4.5 20.6C4.5 16.9 7.8 14.2 12 14.2C16.2 14.2 19.5 16.9 19.5 20.6Z',
    ],
    outlines: [
      'M12 4A3.8 3.8 0 1 0 12 11.6A3.8 3.8 0 1 0 12 4Z',
      'M4.5 20.6C4.5 16.9 7.8 14.2 12 14.2C16.2 14.2 19.5 16.9 19.5 20.6Z',
    ],
  },
};

/**
 * Icon with an animated dual-wave liquid fill inside a clipped SVG silhouette.
 * Supports: 'heart', 'home', 'search', 'orders', 'user'.
 */
const LiquidIcon = ({ name = 'heart', filled = false, size = 18, className = '' }) => {
  const rawId = useId();
  const clipId = `liquid-${name}-${rawId.replace(/:/g, '')}`;
  const shape = ICON_SHAPES[name] || ICON_SHAPES.heart;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`liquid-heart-svg ${filled ? 'is-filled' : ''} ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          {shape.clipPaths.map((d, idx) => (
            <path key={idx} d={d} />
          ))}
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <g className="liquid-heart-level">
          <path
            d={WAVE_PATH_BACK}
            fill="currentColor"
            opacity="0.55"
            className="liquid-heart-wave liquid-heart-wave--back"
          />
          <path
            d={WAVE_PATH_FRONT}
            fill="currentColor"
            className="liquid-heart-wave liquid-heart-wave--front"
          />
        </g>
      </g>

      {shape.outlines.map((d, idx) => (
        <path
          key={idx}
          d={d}
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="liquid-heart-outline"
        />
      ))}

      {shape.innerDetails?.map((d, idx) => (
        <path
          key={idx}
          d={d}
          stroke={filled ? '#ffffff' : 'currentColor'}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
};

export default LiquidIcon;
