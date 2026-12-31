import React, { useEffect, useState } from 'react';
import { AnimatePresence, useReducedMotion } from 'framer-motion';
import OpticHeader from '../components/optic/OpticHeader';
import OpticHero from '../components/optic/OpticHero';
import OpticComingSoon from '../components/optic/OpticComingSoon';
import OpticTestimonial from '../components/optic/OpticTestimonial';
import OpticFeatures from '../components/optic/OpticFeatures';
import OpticHowItWorks from '../components/optic/OpticHowItWorks';
import OpticFooter from '../components/optic/OpticFooter';
import { RoadmapModal, VendorsModal } from '../components/optic/OpticModals';
import { OpticMark } from '../components/optic/OpticPrimitives';

export { OpticMark };

export default function OpticPage({ onOpenModal, onNavigate }) {
  const [showRoadmapModal, setShowRoadmapModal] = useState(false);
  const [showVendorsModal, setShowVendorsModal] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const prevBodyBg = document.body.style.backgroundColor;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.body.style.backgroundColor = '#000000';
    document.documentElement.style.backgroundColor = '#000000';
    document.documentElement.style.scrollBehavior = 'auto';

    let rafId = null;
    let currentY = window.scrollY;
    let targetY = window.scrollY;

    const canScrollInternally = (el) => {
      let node = el;
      while (node && node !== document.body && node !== document.documentElement) {
        if (node.getAttribute?.('role') === 'dialog') return true;
        const style = window.getComputedStyle(node);
        const overflowY = style.overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) {
          return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        currentY = targetY;
        window.scrollTo({ top: currentY, behavior: 'auto' });
        rafId = null;
        return;
      }
      currentY += diff * 0.12;
      window.scrollTo({ top: currentY, behavior: 'auto' });
      rafId = window.requestAnimationFrame(tick);
    };

    const onWheel = (e) => {
      if (reduceMotion || e.ctrlKey || e.metaKey || document.body.style.overflow === 'hidden') return;
      if (canScrollInternally(e.target)) return;
      e.preventDefault();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.min(maxScroll, Math.max(0, targetY + e.deltaY));
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      window.removeEventListener('wheel', onWheel);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.body.style.backgroundColor = prevBodyBg;
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
    };
  }, [reduceMotion]);

  const openOpticDemoModal = (sourceLabel) => {
    if (onOpenModal) {
      onOpenModal({ modal: 'optic-demo', sourceLabel });
    }
  };

  return (
    <div className="optinet-cv relative bg-black text-[#f5f5f8] w-full overflow-x-clip">
      <OpticHeader onScheduleDemo={openOpticDemoModal} onNavigate={onNavigate} />

      <div className="relative z-10 bg-black">
        <OpticHero
          reduceMotion={reduceMotion}
          onOpenRoadmap={() => setShowRoadmapModal(true)}
          onOpenVendors={() => setShowVendorsModal(true)}
          onScheduleDemo={openOpticDemoModal}
        />

        <OpticComingSoon onOpenRoadmap={() => setShowRoadmapModal(true)} />

        <OpticTestimonial onOpenVendors={() => setShowVendorsModal(true)} />

        <OpticFeatures />

        <OpticHowItWorks />
      </div>

      <OpticFooter onScheduleDemo={openOpticDemoModal} />

      <AnimatePresence>
        {showRoadmapModal && <RoadmapModal onClose={() => setShowRoadmapModal(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showVendorsModal && (
          <VendorsModal
            onClose={() => setShowVendorsModal(false)}
            onScheduleDemo={openOpticDemoModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
