import React from 'react';
import { motion } from 'framer-motion';
import OpticHeroDashboard from './OpticHeroDashboard';
import {
  BlurWordSpan,
  HoverSwapPill,
  OPTIC_PRIMARY_BTN_CLASS,
  OPTIC_PRIMARY_BTN_STYLE,
  VendorLogoMarquee,
} from './OpticPrimitives';

const H1_LINE_1 = ['Network', 'visibility', 'that', 'goes'];
const H1_LINE_2_PRIMARY = ['beyond'];
const H1_LINE_2_MUTED = ['uptime', 'and', 'availability.'];
const SUBTITLE_WORDS =
  'See what’s happening across your network. Built by network engineers for small and mid-sized businesses.'.split(
    ' '
  );

export default function OpticHero({
  reduceMotion,
  onOpenRoadmap,
  onOpenVendors,
  onScheduleDemo,
}) {
  return (
    <section
      id="hero"
      className="relative z-[2] w-full bg-[#0a0a0a] px-6 pt-[96px] pb-[12px] min-[810px]:px-8 min-[810px]:pt-[96px] min-[810px]:pb-0 min-[1024px]:px-16 min-[1024px]:pt-[160px] overflow-hidden"
    >
      <div className="relative max-w-[1072px] mx-auto flex flex-col gap-[64px]">
        <div className="w-full max-w-[1072px] mx-auto text-center flex flex-col items-center gap-[24px]">
          <HoverSwapPill
            label="Version 2.1"
            hoverLabel="View roadmap"
            mono
            animateMount={!reduceMotion}
            onClick={onOpenRoadmap}
          />

          <h1 className="w-full max-w-[837px] m-0 text-[36px] min-[810px]:text-[48px] font-[400] tracking-[-0.04em] leading-[1.1em] text-center text-[#f5f5f8] [text-wrap:balance]">
            {H1_LINE_1.map((word, idx) => (
              <React.Fragment key={`h1a-${word}`}>
                <BlurWordSpan delay={0.5 + idx * 0.05} reduceMotion={reduceMotion}>
                  {word}
                </BlurWordSpan>{' '}
              </React.Fragment>
            ))}
            <br className="hidden min-[810px]:inline" />
            {H1_LINE_2_PRIMARY.map((word, idx) => (
              <React.Fragment key={`h1b-${word}`}>
                <BlurWordSpan
                  delay={0.5 + (H1_LINE_1.length + idx) * 0.05}
                  reduceMotion={reduceMotion}
                >
                  {word}
                </BlurWordSpan>{' '}
              </React.Fragment>
            ))}
            <span className="text-[#9c9c9c]">
              {H1_LINE_2_MUTED.map((word, idx) => (
                <React.Fragment key={`h1c-${word}`}>
                  <BlurWordSpan
                    delay={0.5 + (H1_LINE_1.length + H1_LINE_2_PRIMARY.length + idx) * 0.05}
                    reduceMotion={reduceMotion}
                  >
                    {word}
                  </BlurWordSpan>
                  {idx < H1_LINE_2_MUTED.length - 1 ? ' ' : ''}
                </React.Fragment>
              ))}
            </span>
          </h1>

          <p className="w-full max-w-[515px] m-0 text-[16px] min-[810px]:text-[18px] font-[400] tracking-[-0.02em] leading-[1.5em] text-center text-[#ababab] min-[1024px]:text-[#c2c2c2] [text-wrap:balance] min-[1024px]:[text-wrap:wrap]">
            {SUBTITLE_WORDS.map((word, idx) => (
              <React.Fragment key={`sub-${idx}-${word}`}>
                <BlurWordSpan delay={0.7 + idx * 0.05} reduceMotion={reduceMotion}>
                  {word}
                </BlurWordSpan>
                {idx < SUBTITLE_WORDS.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </p>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onScheduleDemo('Optic Page - Hero Schedule a Demo (/optic)')}
              className={OPTIC_PRIMARY_BTN_CLASS}
              style={OPTIC_PRIMARY_BTN_STYLE}
            >
              Schedule a demo
            </button>
          </div>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0.001 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 100, mass: 1, delay: 1 }}
          className="w-full flex flex-col items-center gap-[16px]"
        >
          <button
            type="button"
            onClick={onOpenVendors}
            className="text-[12px] font-[400] tracking-[-0.02em] text-[#ababab] hover:text-white underline decoration-dotted decoration-white/30 underline-offset-4 cursor-pointer transition-colors bg-transparent border-0 p-0"
          >
            Over 1000 supported technologies
          </button>

          <VendorLogoMarquee
            shuffleSeed={7}
            gap={32}
            speed={20}
            fade={20}
            exactHeight
            fullOpacity
            maxWidthClass="max-w-[700px]"
          />
        </motion.div>

        <OpticHeroDashboard reduceMotion={reduceMotion} />
      </div>
    </section>
  );
}
