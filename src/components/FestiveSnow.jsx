import React from 'react';

const SNOWFLAKES = [
  { left: '4%', size: 10, duration: '15s', delay: '-2s', opacity: 0.45, drift: '18px', glyph: true },
  { left: '10%', size: 5, duration: '12s', delay: '-7s', opacity: 0.35, drift: '-14px', glyph: false },
  { left: '16%', size: 11, duration: '17s', delay: '-4s', opacity: 0.4, drift: '20px', glyph: true },
  { left: '22%', size: 4, duration: '11s', delay: '-9s', opacity: 0.3, drift: '-10px', glyph: false },
  { left: '29%', size: 9, duration: '14s', delay: '-1s', opacity: 0.42, drift: '15px', glyph: true },
  { left: '35%', size: 5, duration: '16s', delay: '-11s', opacity: 0.32, drift: '-18px', glyph: false },
  { left: '42%', size: 12, duration: '18s', delay: '-5s', opacity: 0.38, drift: '14px', glyph: true },
  { left: '48%', size: 4, duration: '13s', delay: '-3s', opacity: 0.3, drift: '-12px', glyph: false },
  { left: '54%', size: 10, duration: '15s', delay: '-8s', opacity: 0.42, drift: '16px', glyph: true },
  { left: '61%', size: 5, duration: '12s', delay: '-6s', opacity: 0.35, drift: '-16px', glyph: false },
  { left: '67%', size: 11, duration: '17s', delay: '-10s', opacity: 0.4, drift: '18px', glyph: true },
  { left: '74%', size: 4, duration: '13s', delay: '-2s', opacity: 0.32, drift: '-14px', glyph: false },
  { left: '80%', size: 10, duration: '16s', delay: '-12s', opacity: 0.42, drift: '15px', glyph: true },
  { left: '86%', size: 5, duration: '11s', delay: '-4s', opacity: 0.34, drift: '-12px', glyph: false },
  { left: '92%', size: 11, duration: '15s', delay: '-9s', opacity: 0.4, drift: '16px', glyph: true },
  { left: '96%', size: 4, duration: '14s', delay: '-5s', opacity: 0.3, drift: '-10px', glyph: false },
];

/**
 * Subtle, non-blocking ambient snowfall overlay tailored for a clean light enterprise palette.
 */
export default function FestiveSnow() {
  return (
    <div
      aria-hidden="true"
      className="festive-snow-layer fixed inset-0 z-30 pointer-events-none overflow-hidden select-none"
    >
      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="festive-snowflake absolute -top-6"
          style={{
            left: flake.left,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            '--snow-drift': flake.drift,
          }}
        >
          {flake.glyph ? (
            <svg
              width={flake.size}
              height={flake.size}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#93c5fd"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="3.34" y1="7" x2="20.66" y2="17" />
              <line x1="20.66" y1="7" x2="3.34" y2="17" />
            </svg>
          ) : (
            <span
              className="block rounded-full bg-[#bfdbfe]"
              style={{ width: `${flake.size}px`, height: `${flake.size}px` }}
            />
          )}
        </span>
      ))}
    </div>
  );
}
