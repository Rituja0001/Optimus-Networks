import React from 'react';
import { OPTIC_PRIMARY_BTN_CLASS, OPTIC_PRIMARY_BTN_STYLE } from './OpticPrimitives';

export default function OpticFooter({ onScheduleDemo }) {
  return (
    <footer
      id="pricing"
      className="sticky bottom-0 z-0 w-full h-[70vh] min-h-[480px] max-h-[680px] bg-black px-6 pb-[64px] pt-16 flex flex-col justify-center overflow-hidden"
    >
      <img
        src="/optic/footer-glow.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom"
      />

      <div className="relative flex flex-col items-center justify-center max-w-[687px] mx-auto text-center gap-[28px] z-[1]">
        <div className="pl-[20px] flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={60}
            height={40}
            viewBox="0 0 249 166"
            fill="#0b5cd5"
            aria-hidden="true"
            className="shrink-0 block"
          >
            <path d="M45.5 0h75v28h-75zm0 138h75v28h-75zM0 45.5h28v75H0zm138 0h28v75h-28z" />
          </svg>
        </div>

        <div className="flex flex-col items-center gap-[16px]">
          <h2 className="m-0 text-[30px] min-[810px]:text-[55px] font-[400] tracking-[-0.04em] leading-[1.1em] text-white">
            Beyond visibility.
          </h2>

          <p className="m-0 max-w-[360px] text-[16px] min-[810px]:text-[18px] font-[400] tracking-[-0.02em] leading-[1.5em] text-white/70">
            Book a demo and see how Optic would monitor your network.
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => onScheduleDemo('Optic Page - Bottom Schedule a Demo (/optic)')}
            className={OPTIC_PRIMARY_BTN_CLASS}
            style={OPTIC_PRIMARY_BTN_STYLE}
          >
            Schedule a demo
          </button>
        </div>
      </div>

      <div className="absolute bottom-0 inset-x-0 h-[72px] flex items-center justify-center text-center text-[14px] font-[400] tracking-[-0.02em] leading-[1.5em] text-white/70 z-[1]">
        © 2026 Optimus Networks
      </div>
    </footer>
  );
}
