import React from 'react';
import { motion } from 'framer-motion';
import { OPTIC_ONBOARDING_STEPS } from '../../data/opticData';
import { EASE_SMOOTH, HoverSwapPill } from './OpticPrimitives';

const STEP_IMAGES = {
  1: '/optic/steps/step-1.svg',
  2: '/optic/steps/step-2.svg',
  3: '/optic/steps/step-3.svg',
};

export default function OpticHowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-[84px] relative w-full bg-black px-6 py-20 min-[810px]:p-20 min-[1024px]:py-[95px] min-[1024px]:px-20 overflow-hidden"
    >
      <div className="relative max-w-[1072px] mx-auto flex flex-col gap-[64px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE_SMOOTH }}
          className="max-w-[640px] mx-auto text-center flex flex-col items-center gap-[16px]"
        >
          <HoverSwapPill label="How it works" mono />
          <h2 className="m-0 text-[40px] min-[810px]:text-[50px] font-[400] tracking-[-0.03em] leading-[1.1em] text-white">
            Fast-track onboarding
          </h2>
          <p className="m-0 text-[16px] min-[810px]:text-[18px] font-[400] tracking-[-0.02em] leading-[1.5em] text-white/70">
            Three simple steps to start monitoring your network.
          </p>
        </motion.div>

        <div className="relative pt-[16px]">
          <img
            src="/optic/feat-glow.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none block absolute inset-0 w-full h-full md:inset-auto md:left-1/2 md:top-[54%] md:-translate-x-1/2 md:-translate-y-1/2 md:w-[820px] md:h-[480px] max-w-none object-cover opacity-75"
            style={{
              WebkitMaskImage:
                'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
              maskImage: 'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
            }}
          />

          <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[32px]">
            {OPTIC_ONBOARDING_STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: i * 0.1, ease: EASE_SMOOTH }}
                className="relative rounded-[24px] border border-white/[0.08] bg-white/[0.04] backdrop-blur-[24px] py-[40px] px-[24px] flex flex-col justify-between gap-8"
              >
                <div className="absolute -top-[16px] left-1/2 -translate-x-1/2 w-[48px] h-[32px] rounded-[80px] bg-[#171717] border border-white/[0.08] text-white text-[18px] font-[400] tracking-[-0.02em] leading-[1.5em] flex items-center justify-center tabular-nums">
                  {step.num}
                </div>

                <div
                  className="w-full aspect-[1.09055] flex items-center justify-center overflow-hidden"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
                    maskImage:
                      'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
                  }}
                >
                  <img
                    src={STEP_IMAGES[step.num]}
                    alt={step.title}
                    width={728}
                    height={668}
                    className="w-full h-full object-contain opacity-95"
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="text-[22px] font-[500] tracking-[-0.02em] leading-[1.5em] text-white">
                    {step.title}
                  </h3>
                  <p className="text-[15px] min-[810px]:text-[16px] font-[400] tracking-[-0.02em] text-white/70 leading-[1.5em]">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
