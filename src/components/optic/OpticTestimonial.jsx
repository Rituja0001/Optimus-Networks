import React from 'react';
import { motion } from 'framer-motion';
import { VendorLogoMarquee } from './OpticPrimitives';

export default function OpticTestimonial({ onOpenVendors }) {
  return (
    <section
      id="testimonials"
      className="scroll-mt-[84px] w-full bg-black px-6 py-[80px] min-[810px]:px-[32px] min-[1024px]:p-[80px]"
    >
      <div className="max-w-[1072px] mx-auto flex flex-col items-center gap-[64px]">
        <div className="w-full max-w-[673px] mx-auto text-center flex flex-col items-center gap-[32px]">
          <img
            src="/optic/stars.svg"
            alt="5 out of 5 stars"
            width={156}
            height={28}
            className="w-[156px] h-[28px] block"
          />
          <blockquote className="m-0 w-full max-w-[673px] text-[30px] min-[810px]:text-[48px] font-[400] tracking-[-0.04em] leading-[1.15em] text-white [text-wrap:balance] min-[810px]:[text-wrap:wrap]">
            Optic gave us eyes on glass and more. Completely reinstated confidence in our estate.
          </blockquote>
          <div className="max-w-[515px] text-[24px] font-[500] tracking-[-0.02em] leading-[1.5em] text-white/70">
            Alex Greenford
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ type: 'spring', stiffness: 320, damping: 60, mass: 1, delay: 0.5 }}
          className="w-full flex flex-col items-center gap-[16px]"
        >
          <button
            type="button"
            onClick={onOpenVendors}
            className="text-[16px] font-[400] leading-[1.5em] tracking-[-0.02em] text-[#ababab] hover:text-white underline decoration-dotted decoration-[#ababab]/50 underline-offset-4 cursor-pointer transition-colors bg-transparent border-0 p-0"
          >
            Multi-vendor by design
          </button>
          <VendorLogoMarquee
            shuffleSeed={42}
            gap={32}
            speed={20}
            fade={20}
            exactHeight
            fullOpacity
            maxWidthClass="max-w-[700px]"
          />
        </motion.div>
      </div>
    </section>
  );
}
