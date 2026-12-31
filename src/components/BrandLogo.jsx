import React from 'react';

/**
 * Lowercase optimusnetworks brand wordmark with the curved-brim Santa cap
 * perched over the "o" matching optinet.framer.website.
 */
export default function BrandLogo() {
  return (
    <span className="relative inline-flex items-center overflow-visible leading-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 42 36"
        aria-hidden="true"
        className="pointer-events-none select-none absolute overflow-visible z-10"
        style={{
          width: '0.84em',
          height: '0.72em',
          top: '-0.20em',
          left: '-0.12em',
        }}
      >
        <path
          fill="#D62828"
          d="M7 32C8 17 15 6 27 5c5 0 8 2 9 5-5 0-6 9-3 22Q20 20 7 32"
        />
        <path
          fill="none"
          stroke="#e3d6bc"
          strokeLinecap="round"
          strokeWidth="8.4"
          d="M6.5 30.5a16.5 16.5 0 0 1 27 0"
        />
        <path
          fill="none"
          stroke="#fbf1dc"
          strokeLinecap="round"
          strokeWidth="7"
          d="M6.5 30.5a16.5 16.5 0 0 1 27 0"
        />
        <circle
          cx="36"
          cy="10"
          r="4.5"
          fill="#fbf1dc"
          stroke="#e3d6bc"
          strokeWidth="1.2"
        />
      </svg>
      <span className="font-[400]">optimus</span>
      <span className="font-[500]">networks</span>
    </span>
  );
}
