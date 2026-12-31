import React from 'react';
import { motion } from 'framer-motion';
import {
  OPTIC_CAPABILITY_ROW_1,
  OPTIC_CAPABILITY_ROW_2,
  OPTIC_LIFECYCLE_ROWS,
} from '../../data/opticData';
import { CapabilityIcon, EASE_SMOOTH, HoverSwapPill } from './OpticPrimitives';

const BENTO_OVERLAY_STYLE = {
  backgroundColor: 'rgba(13, 13, 13, 0.8)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
};

const TOPOLOGY_NODES = [
  {
    label: 'rtr-edge-02',
    cls: 'top-[38px] left-[13px] w-[90px] min-[810px]:top-[54px] min-[810px]:left-[25px]',
  },
  {
    label: 'fw-ldn-01',
    cls: 'top-[38px] left-[193px] w-[78px] min-[810px]:top-[48px] min-[810px]:left-[193px]',
  },
  {
    label: 'sw-core-01',
    cls: 'top-[100px] left-[56px] w-[88px] min-[810px]:top-[126px] min-[810px]:left-[152px]',
  },
  {
    label: 'sw-access-04',
    cls: 'top-[160px] left-[10px] w-[105px] min-[810px]:top-[174px] min-[810px]:left-[8px]',
  },
  {
    label: 'sw-dist-02',
    cls: 'top-[100px] left-[204px] w-[85px] min-[810px]:top-[100px] min-[810px]:left-[310px]',
  },
  {
    label: 'ap-floor-03',
    cls: 'hidden min-[810px]:flex top-[44px] left-[404px] w-[89px]',
  },
  {
    label: 'srv-backup-01',
    cls: 'top-[160px] left-[173px] w-[106px] min-[810px]:top-[188px] min-[810px]:left-[265px]',
  },
];

const TALKERS = [
  { host: 'srv-backup-01', vol: '412 GB', w: '86%', icon: '/optic/bento/flow-laptop.svg' },
  { host: '10.0.20.14', vol: '268 GB', w: '56%', icon: '/optic/bento/flow-server.svg' },
  { host: '10.0.8.51', vol: '147 GB', w: '31%', icon: '/optic/bento/flow-server.svg' },
];

function BentoCardShell({ className = '', flippedGlow = false, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: EASE_SMOOTH }}
      className={`relative rounded-[24px] border border-white/[0.1] bg-[#0a0a0a] overflow-hidden h-[381px] ${className}`}
    >
      <img
        src="/optic/bento-glow.webp"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 w-full h-full object-cover ${
          flippedGlow ? '-scale-x-100' : ''
        }`}
      />
      <div className="pointer-events-none absolute inset-0" style={BENTO_OVERLAY_STYLE} />
      {children}
    </motion.div>
  );
}

function TopologyBentoCard() {
  return (
    <BentoCardShell className="px-6 pt-8 pb-0">
      <div className="relative z-[2] text-center flex flex-col items-center gap-[12px]">
        <h3 className="text-[24px] font-[500] tracking-[-0.02em] leading-[1.2] text-[#f5f5f8]">
          Network Topology
        </h3>
        <p className="max-w-[318px] text-[16px] font-[500] tracking-[-0.02em] text-[#ababab] leading-[1.5em] [text-wrap:balance]">
          See every link and port, mapped automatically using LLDP and CDP.
        </p>
      </div>
      <div
        className="absolute bottom-[-44px] left-1/2 -translate-x-1/2 w-[310px] max-w-[calc(100%-24px)] h-[263px] min-[810px]:bottom-[-26px] min-[810px]:w-[503.5px] min-[810px]:max-w-none min-[1024px]:left-[70px] min-[1024px]:translate-x-0 z-[1] rounded-[16px] border border-white/[0.1] bg-[#141414]/50 overflow-hidden"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, #000 64.19%, rgba(0,0,0,0) 88.09%)',
          maskImage: 'linear-gradient(180deg, #000 64.19%, rgba(0,0,0,0) 88.09%)',
        }}
      >
        <img
          src="/optic/bento/topology.svg"
          alt="Network Topology LLDP and CDP links"
          width={501}
          height={261}
          className="hidden min-[810px]:block absolute top-0 left-0 w-[501px] h-[261px] object-cover max-w-none"
        />
        <img
          src="/optic/bento/flow-bars.svg"
          alt="Network Topology LLDP and CDP links"
          width={310}
          height={261}
          className="block min-[810px]:hidden absolute top-0 left-0 w-[310px] h-[261px] object-cover max-w-none"
        />
        {TOPOLOGY_NODES.map((node) => (
          <div
            key={node.label}
            className={`absolute flex items-center justify-center h-[24px] rounded-[8px] border border-white/[0.1] bg-[#1a1a1b] text-white text-[12px] font-[500] leading-[20px] tracking-[-0.02em] whitespace-nowrap select-none ${node.cls}`}
          >
            {node.label}
          </div>
        ))}
      </div>
    </BentoCardShell>
  );
}

function FlowAnalyticsBentoCard() {
  return (
    <BentoCardShell className="px-6 pb-8 pt-0 flex flex-col justify-end">
      <div
        className="absolute top-[-39px] left-1/2 -translate-x-1/2 w-[311px] max-w-[calc(100%-24px)] h-[271px] rounded-[16px] border border-white/[0.1] bg-[#141414]/50 backdrop-blur-[12px] pt-[122px] pr-[50px] pb-[19px] pl-[21px] min-[810px]:pt-[78px] min-[810px]:pr-[21px] flex flex-col gap-[14px] overflow-hidden z-[1]"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 12.83%, #000 40.62%)',
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 12.83%, #000 40.62%)',
        }}
      >
        <div className="text-[11px] font-[500] text-[#ababab]">Top talkers</div>
        {TALKERS.map((t) => (
          <div key={t.host} className="flex items-center gap-3">
            <img
              src={t.icon}
              alt=""
              width={36}
              height={36}
              aria-hidden="true"
              className="w-[36px] h-[36px] shrink-0 block object-contain"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
              <div className="flex justify-between text-[12px] leading-[20px] tracking-[-0.02em] tabular-nums">
                <span className="text-white font-[500] truncate">{t.host}</span>
                <span className="text-white/70 font-[400] shrink-0">{t.vol}</span>
              </div>
              <div
                className="w-full h-[6px] rounded-[6px] overflow-hidden"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.07)' }}
              >
                <div
                  className="h-full rounded-[6px]"
                  style={{ width: t.w, backgroundColor: 'rgba(72, 142, 232, 0.5)' }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-[2] text-center max-w-[360px] mx-auto">
        <h3 className="text-[24px] font-[500] tracking-[-0.02em] leading-[1.2] text-[#f5f5f8]">
          Flow Analytics
        </h3>
        <p className="mt-2.5 text-[16px] font-[500] tracking-[-0.02em] text-[#ababab] leading-[1.5em]">
          See your top talkers, and which hosts and ports are using your bandwidth.
        </p>
      </div>
    </BentoCardShell>
  );
}

function VulnerabilityBentoCard() {
  return (
    <BentoCardShell className="px-6 pb-8 pt-0 flex flex-col justify-end">
      <div
        className="absolute top-[-6px] left-1/2 -translate-x-1/2 w-[299px] max-w-[calc(100%-24px)] h-[241px] rounded-b-[16px] border-[0.5px] border-white/[0.1] bg-[#141414]/50 backdrop-blur-[12px] p-4 flex items-center justify-center overflow-hidden z-[1]"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 3.37%, #000 29.66%)',
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 3.37%, #000 29.66%)',
        }}
      >
        <img
          src="/optic/bento/vuln-ring.svg"
          alt="26 vulnerability findings chart"
          width={150}
          height={150}
          className="w-[150px] h-[150px] object-contain"
        />
      </div>

      <div className="relative z-[2] text-center max-w-[360px] mx-auto">
        <h3 className="text-[24px] font-[500] tracking-[-0.02em] leading-[1.2] text-[#f5f5f8]">
          Vulnerability Scanning
        </h3>
        <p className="mt-2.5 text-[16px] font-[500] tracking-[-0.02em] text-[#ababab] leading-[1.5em]">
          Find CVEs and exposed services with approved, targeted scans.
        </p>
      </div>
    </BentoCardShell>
  );
}

function LifecycleBentoCard() {
  return (
    <BentoCardShell className="px-6 pt-8 pb-0 flex flex-col min-[810px]:block !h-auto min-h-[381px] min-[810px]:!h-[381px]" flippedGlow>
      <div className="relative z-[2] text-center max-w-[300px] min-[810px]:max-w-[440px] mx-auto">
        <h3 className="text-[24px] font-[500] tracking-[-0.02em] leading-[1.2] text-[#f5f5f8]">
          Lifecycle<span className="font-[300]">360</span>
        </h3>
        <p className="mt-2.5 text-[16px] font-[500] tracking-[-0.02em] text-[#ababab] leading-[1.5em] [text-wrap:balance]">
          Track key dates for your estate hardware and licence before they become a risk.
        </p>
      </div>

      <div
        className="relative mt-[20px] -mb-[48px] -mr-[24px] ml-[12px] h-[250px] min-[810px]:mt-0 min-[810px]:mb-0 min-[810px]:mr-0 min-[810px]:ml-0 min-[810px]:absolute min-[810px]:bottom-[-54px] min-[810px]:left-1/2 min-[810px]:-translate-x-1/2 min-[810px]:w-[409px] min-[810px]:max-w-[calc(100%-32px)] min-[810px]:h-[303px] rounded-tl-[16px] min-[810px]:rounded-[16px] border border-white/[0.1] border-r-0 min-[810px]:border-r bg-[#141414]/50 backdrop-blur-[12px] p-[20px] min-[810px]:p-[24px] overflow-x-auto overflow-y-hidden z-[1]"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, #000 58%, rgba(0,0,0,0) 84%)',
          maskImage: 'linear-gradient(180deg, #000 58%, rgba(0,0,0,0) 84%)',
        }}
      >
        <table className="w-full text-left text-[11px] tabular-nums min-w-[340px]">
          <thead className="text-white border-b border-white/[0.1]">
            <tr>
              <th className="py-2 pr-2 font-[500]">Device</th>
              <th className="py-2 px-2 font-[500]">Model</th>
              <th className="py-2 px-2 font-[500]">Firmware</th>
              <th className="py-2 px-2 font-[500]">EoL</th>
              <th className="py-2 pl-2 font-[500]">EoS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.08]">
            {OPTIC_LIFECYCLE_ROWS.map((r) => (
              <tr key={r.device}>
                <td className="py-2 pr-2 font-[500] text-[#f5f5f8] whitespace-nowrap">
                  {r.device}
                </td>
                <td className="py-2 px-2 text-[#c2c2c2] whitespace-nowrap">{r.model}</td>
                <td className="py-2 px-2 text-[#c2c2c2] whitespace-nowrap">{r.firmware}</td>
                <td className="py-2 px-2 text-[#c2c2c2] whitespace-nowrap">{r.eol}</td>
                <td className="py-2 pl-2 text-[#c2c2c2] whitespace-nowrap">{r.eos}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BentoCardShell>
  );
}

export default function OpticComingSoon({ onOpenRoadmap }) {
  return (
    <section
      id="roadmap"
      className="scroll-mt-[84px] relative z-[2] w-full bg-[#0a0a0a] shadow-[0_0_32px_48px_#0a0a0a] px-6 py-16 min-[810px]:px-16 min-[1024px]:p-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ type: 'spring', stiffness: 320, damping: 60, mass: 1, delay: 0.5 }}
        className="max-w-[1072px] mx-auto flex flex-col gap-[64px]"
      >
        <div className="w-full mx-auto text-center flex flex-col items-center gap-[24px]">
          <HoverSwapPill
            label="Coming soon"
            hoverLabel="View roadmap"
            mono
            onClick={onOpenRoadmap}
          />
          <h2 className="w-full max-w-[571px] m-0 text-[36px] min-[810px]:text-[52px] font-[400] tracking-[-0.04em] leading-[1.1em] text-[#f5f5f8] [text-wrap:balance]">
            What we have coming up in the next versions.
          </h2>
          <p className="w-full max-w-[359px] m-0 text-[16px] min-[810px]:text-[18px] font-[500] tracking-[-0.02em] leading-[1.5em] text-[#ababab] text-center">
            Network maps, flow data, vulnerability
            <br className="hidden min-[810px]:inline" />{' '}
            scanning and lifecycle tracking, all in Optic.
          </p>
        </div>

        <div className="grid grid-cols-1 min-[1024px]:grid-cols-2 gap-6">
          <TopologyBentoCard />
          <FlowAnalyticsBentoCard />
          <VulnerabilityBentoCard />
          <LifecycleBentoCard />
        </div>

        <div
          className="optic-marquee-wrap flex flex-col gap-[10px] overflow-hidden"
          style={{
            WebkitMaskImage:
              'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
            maskImage:
              'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
          }}
        >
          <div className="lt-enterprise-track flex w-max" style={{ animationDuration: '60s' }}>
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-[10px] pr-[10px] shrink-0"
                aria-hidden={dup === 1 ? 'true' : undefined}
              >
                {OPTIC_CAPABILITY_ROW_1.map((item) => (
                  <span
                    key={`${dup}-${item.label}`}
                    className="inline-flex items-center gap-[8px] h-[32px] px-[12px] rounded-full border border-white/[0.08] bg-white/[0.04] text-[13px] font-[400] tracking-[-0.01em] text-[#C2C2C2] whitespace-nowrap box-border"
                  >
                    <CapabilityIcon name={item.icon} />
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>

          <div
            className="lt-enterprise-track flex w-max"
            style={{ animationDirection: 'reverse', animationDuration: '60s' }}
          >
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-[10px] pr-[10px] shrink-0"
                aria-hidden={dup === 1 ? 'true' : undefined}
              >
                {OPTIC_CAPABILITY_ROW_2.map((item) => (
                  <span
                    key={`${dup}-${item.label}`}
                    className="inline-flex items-center gap-[8px] h-[32px] px-[12px] rounded-full border border-white/[0.08] bg-white/[0.04] text-[13px] font-[400] tracking-[-0.01em] text-[#C2C2C2] whitespace-nowrap box-border"
                  >
                    <CapabilityIcon name={item.icon} />
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
