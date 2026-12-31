import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, RefreshCw, Search, X } from 'lucide-react';
import {
  OPTIC_CONFIG_VERSIONS,
  OPTIC_CORE_FEATURES,
  OPTIC_HOSTS,
  OPTIC_SYSLOG_ROWS,
} from '../../data/opticData';
import { EASE_SMOOTH, PointerCursorGraphic, StatusDot } from './OpticPrimitives';

export default function OpticFeatures() {
  const [activeTab, setActiveTab] = useState('monitor');

  return (
    <section
      id="features"
      className="scroll-mt-[84px] w-full bg-black px-6 py-20 min-[810px]:px-8 min-[1024px]:p-20 overflow-x-clip"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: EASE_SMOOTH }}
        className="relative max-w-[1072px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
      >
        <div
          className="pointer-events-none hidden lg:block absolute left-[34%] top-1/2 -translate-y-1/2 w-[540px] h-[380px] opacity-45 blur-[115px]"
          style={{
            background:
              'radial-gradient(50% 50% at 50% 50%, #1d4ed8 0%, #2563eb 35%, transparent 78%)',
          }}
        />

        <div className="lg:col-span-6 space-y-2 w-full lg:max-w-[472px] mx-auto lg:mx-0">
          {OPTIC_CORE_FEATURES.map((feat) => {
            const active = activeTab === feat.id;
            return (
              <button
                key={feat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(feat.id)}
                className={`relative flex flex-col items-start w-full text-left px-7 py-7 sm:px-8 sm:py-8 rounded-[24px] cursor-pointer overflow-hidden border-0 transition-colors ${
                  active ? 'bg-transparent' : 'bg-transparent hover:bg-white/[0.04]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="optic-feature-tab"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    className="absolute inset-0 rounded-[24px] border border-white/[0.08] bg-white/[0.05] backdrop-blur-[20px]"
                    style={{
                      backgroundImage:
                        'radial-gradient(90% 120% at 100% 50%, rgba(45, 108, 223, 0.22) 0%, rgba(255, 255, 255, 0.04) 55%, rgba(255, 255, 255, 0.02) 100%)',
                    }}
                  />
                )}
                <h3
                  className={`relative w-full text-left text-[22px] sm:text-[24px] font-[500] tracking-[-0.02em] leading-[1.35] mb-2 transition-colors ${
                    active ? 'text-white' : 'text-white/95'
                  }`}
                >
                  {feat.title}
                </h3>
                <p className="relative w-full max-w-[360px] text-left text-[15px] sm:text-[16px] font-[400] text-white/70 tracking-[-0.02em] leading-[1.5em]">
                  {feat.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-6 relative w-full lg:max-w-[472px] mx-auto lg:mr-0 lg:ml-auto">
          <img
            src="/optic/feat-glow.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 w-[calc(100%+96px)] h-[calc(100%+96px)] max-w-none object-cover opacity-50"
            style={{
              WebkitMaskImage:
                'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
              maskImage: 'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
            }}
          />

          <div
            className="relative rounded-[32px] p-[12px] min-h-[452px] flex flex-col justify-center overflow-hidden"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
            }}
          >
            <AnimatePresence mode="wait">
              {activeTab === 'monitor' && (
                <motion.div
                  key="monitor"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                  className="flex flex-col gap-[12px]"
                >
                  <div className="h-[44px] px-[14px] flex flex-wrap items-center justify-center gap-[12px] text-[12px] font-[500] tracking-[-0.02em] leading-[20px] text-white/70 tabular-nums">
                    <span>Total hosts</span>
                    <span className="inline-flex items-center gap-[6px]">
                      <StatusDot state="up" /> up 26
                    </span>
                    <span className="inline-flex items-center gap-[6px]">
                      <StatusDot state="warn" /> warn 2
                    </span>
                    <span className="inline-flex items-center gap-[6px]">
                      <StatusDot state="down" /> down 1
                    </span>
                  </div>

                  <div className="relative grid grid-cols-2 gap-[12px]">
                    {OPTIC_HOSTS.map((host) => {
                      const isHighlighted = host.name === 'ap-floor-03';
                      return (
                        <div
                          key={host.name}
                          className={`relative p-[14px] rounded-[20px] flex flex-col justify-between h-[118px] transition-all overflow-hidden ${
                            isHighlighted ? 'bg-[#1b2b46]/70' : 'bg-white/[0.04]'
                          }`}
                        >
                          {isHighlighted && (
                            <div
                              className="pointer-events-none absolute inset-0 opacity-80"
                              style={{
                                background:
                                  'radial-gradient(70% 85% at 50% 60%, rgba(11, 92, 213, 0.28), transparent)',
                              }}
                            />
                          )}
                          <div className="relative inline-flex items-center gap-[8px] h-[20px] text-[12px] font-[500] tracking-[-0.02em] text-white/70">
                            <StatusDot state={host.state} />
                            <span>{host.state}</span>
                          </div>
                          <div className="relative text-[12px] font-[500] leading-[20px] tracking-[-0.02em] text-white">
                            {host.name}
                          </div>
                          {isHighlighted && (
                            <PointerCursorGraphic className="optic-cursor-float absolute left-[52%] top-[52%]" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {activeTab === 'backup' && (
                <motion.div
                  key="backup"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                  className="flex flex-col gap-[12px]"
                >
                  <div className="flex items-center gap-[10px]">
                    <div className="flex-1 h-[42px] px-4 rounded-full border border-white/[0.06] bg-white/[0.04] flex items-center gap-2.5 text-[12.5px] text-white/60 tabular-nums">
                      <RefreshCw size={14} className="shrink-0 opacity-70" />
                      <span className="truncate">Last sync today at 15:55:12 GMT</span>
                    </div>
                    <div className="w-[42px] h-[42px] rounded-full border border-white/[0.06] bg-white/[0.04] flex items-center justify-center text-white/80 shrink-0">
                      <Search size={16} strokeWidth={1.7} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-[10px]">
                    {OPTIC_CONFIG_VERSIONS.map((item) => (
                      <div
                        key={item.version}
                        className={`relative min-h-[60px] px-4 py-3.5 rounded-[18px] border flex items-center justify-between gap-3 transition-all ${
                          item.changed
                            ? 'bg-[#1b2b46]/70 border-white/[0.12]'
                            : 'bg-white/[0.03] border-white/[0.06]'
                        }`}
                      >
                        {item.changed && (
                          <div
                            className="pointer-events-none absolute inset-0 rounded-[18px] opacity-80"
                            style={{
                              background:
                                'radial-gradient(65% 90% at 50% 55%, rgba(11, 92, 213, 0.28), transparent)',
                            }}
                          />
                        )}
                        <div className="relative flex items-center gap-3.5 min-w-0">
                          <span
                            className={`w-[34px] h-[34px] rounded-full border flex items-center justify-center shrink-0 ${
                              item.ok
                                ? 'border-white/[0.14] text-white/75'
                                : 'border-white/[0.2] text-white/85'
                            }`}
                          >
                            {item.ok ? <Check size={14} strokeWidth={1.8} /> : <X size={14} strokeWidth={1.8} />}
                          </span>
                          <span className="text-[13px] font-[500] text-white/95 truncate">
                            {item.version}{' '}
                            {item.tag && (
                              <span className="text-white/55 font-[400]">{item.tag}</span>
                            )}
                          </span>
                        </div>
                        <span className="relative text-[12px] text-white/75 whitespace-nowrap tabular-nums">
                          {item.timestamp}
                        </span>

                        {item.changed && (
                          <div className="optic-cursor-float pointer-events-none hidden sm:flex items-center gap-1.5 absolute left-[18%] -bottom-[14px] z-10">
                            <PointerCursorGraphic />
                            <span className="px-3 py-1 rounded-full bg-[#1a1a1f] border border-white/[0.1] text-[12px] font-[400] text-white/95 shadow-lg">
                              Change detected
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'syslog' && (
                <motion.div
                  key="syslog"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                  className="overflow-x-auto tabular-nums"
                >
                  <div className="min-w-[380px] flex flex-col gap-[8px]">
                    <div className="grid grid-cols-12 px-5 pt-2 pb-1 text-[12px] font-[500] text-white/90">
                      <span className="col-span-3">Date</span>
                      <span className="col-span-3">Time</span>
                      <span className="col-span-4">Hostname</span>
                      <span className="col-span-2">Level</span>
                    </div>

                    <div className="flex flex-col gap-[8px]">
                      {OPTIC_SYSLOG_ROWS.map((row, idx) => (
                        <div
                          key={idx}
                          className={`grid grid-cols-12 items-center h-[46px] px-5 rounded-[14px] text-[12px] border ${
                            idx === 0
                              ? 'bg-white/[0.09] border-white/[0.12]'
                              : 'bg-white/[0.03] border-white/[0.04]'
                          }`}
                        >
                          <span className="col-span-3 text-white/75 whitespace-nowrap">
                            {row.date}
                          </span>
                          <span className="col-span-3 text-white/75 whitespace-nowrap">
                            {row.time}
                          </span>
                          <span className="col-span-4 font-[500] text-white whitespace-nowrap">
                            {row.host}
                          </span>
                          <span className="col-span-2 inline-flex items-center gap-1.5 text-white/80 whitespace-nowrap">
                            <StatusDot state={row.level} />
                            <span>{row.level}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
