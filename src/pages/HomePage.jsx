import React from 'react';
import { HOME_PARTNERS } from '../data/partnerLogos';
import { PartnerLogoSvg } from '../components/PartnerLogos';

const HOME_SOLUTIONS = [
  {
    title: 'Circuits',
    tag: 'DIA & PRIVATE LEASED LINES',
    description:
      'Dedicated connectivity with support, guaranteed bandwidth and SLA-backed performance.',
    icon: 'https://framerusercontent.com/images/lE8gSfZt7z5XWlLGwJv3RVsn4.svg?width=30&height=30',
  },
  {
    title: 'Business Broadband',
    tag: 'FIBRE, WIRELESS & SATELLITE',
    description:
      'Reliable options for business internet with backup and failover options as well as managed monitoring.',
    icon: 'https://framerusercontent.com/images/BPRg7VEzpVoaZPGj5lBlT2yCS8.svg?width=30&height=30',
  },
  {
    title: 'Network Support',
    tag: '24/7/365 - UK-BASED',
    description:
      'Support, covering incident response, vendor coordination and complete estate lifecycle management.',
    icon: 'https://framerusercontent.com/images/4yiwdJMdoCvaWDOLKcgrQmU0.svg?width=30&height=30',
  },
  {
    title: 'Professional Services',
    tag: 'ADVISE, PLAN & IMPLEMENT',
    description:
      'Expert guidance, network design and seamless deployment for projects of all sizes.',
    icon: 'https://framerusercontent.com/images/BfU8QhUbEJGMUnX2BK75NSDtQ.svg?width=30&height=30',
  },
  {
    title: 'Hardware & Licensing',
    tag: 'TECHNOLOGY PROCUREMENT',
    description:
      'The right technology, from specification to renewal, not just a delivery note.',
    icon: 'https://framerusercontent.com/images/dLe82UdJyBTU9Mo9fWQb9tWyxCo.svg?width=30&height=30',
  },
  {
    title: 'Optic',
    tag: 'NETWORK MONITORING TOOL',
    description:
      'In-house network intelligence tool with proactive monitoring, automation and secure access.',
    icon: 'https://framerusercontent.com/images/4Qv4qzyee5ZV4e12Se2Bz3TPuo.svg?width=30&height=30',
  },
];

const INDUSTRIES = [
  { name: 'Retail', tintClass: 'bg-[#0b5cd5]/[0.04]', textColor: '#0a3d8f' },
  { name: 'Care Providers', tintClass: 'bg-[#187d76]/[0.04]', textColor: '#115e59' },
  { name: 'House Builders', tintClass: 'bg-[#d97706]/[0.04]', textColor: '#92400e' },
  { name: 'Financial Services', tintClass: 'bg-[#96237b]/[0.04]', textColor: '#701a5c' },
  { name: 'Hospitality', tintClass: 'bg-[#e11d48]/[0.04]', textColor: '#9f1239' },
  { name: 'MSPs', tintClass: 'bg-[#16a34a]/[0.04]', textColor: '#166534' },
];

function SectionDivider() {
  return (
    <div className="w-full px-[20px] min-[810px]:px-[30px] flex justify-center">
      <div
        className="w-full max-w-[1140px] h-[1px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(10, 10, 10, 0.08) 12%, rgba(10, 10, 10, 0.08) 88%, transparent 100%)',
        }}
      />
    </div>
  );
}

export default function HomePage({ onOpenModal }) {
  const scrollToSolutions = () => {
    const el = document.getElementById('solutions');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="optinet-cv bg-white text-[#1f2328] w-full">
      {/* 1. HERO SECTION */}
      <section className="w-full bg-white px-[20px] pt-[64px] pb-[56px] min-[810px]:px-[30px] min-[810px]:py-[72px] min-[1200px]:pt-[96px] min-[1200px]:pb-[88px] flex justify-center">
        <div className="w-full max-w-[1140px] flex flex-wrap items-center justify-start gap-[36px] min-[810px]:gap-[48px]">
          {/* Left Text Column */}
          <div className="flex-1 min-w-[280px] min-[810px]:min-w-[320px] max-w-[600px] mx-auto min-[810px]:mx-0 flex flex-col items-center min-[810px]:items-start text-center min-[810px]:text-left gap-[28px] min-[810px]:gap-[34px] min-[810px]:pl-[4px]">
            <h1 className="w-full flex flex-wrap justify-center min-[810px]:justify-start gap-x-[9px] min-[810px]:gap-x-[11px] min-[1200px]:gap-x-[13px] text-[34px] min-[810px]:text-[42px] min-[1200px]:text-[50px] font-[500] min-[810px]:font-[500] min-[1200px]:font-[500] tracking-[-0.035em] leading-[1.12em]">
              <span className="text-[#081e45]">Reliable</span>
              <span className="text-[#0b5cd5]">connectivity</span>
              <span className="text-[#0b5cd5]">solutions</span>
              <span className="text-[#081e45]">designed to</span>
              <span className="text-[#081e45]">be</span>
              <span className="relative inline-block text-[#081e45] whitespace-nowrap">
                simple and secure.
                <svg
                  className="pointer-events-none absolute left-0 right-0 top-[32px] min-[810px]:top-[41px] min-[1200px]:top-[50px] h-[15px] min-[810px]:h-[16px] w-full"
                  xmlns="http://www.w3.org/2000/svg"
                  preserveAspectRatio="none"
                  viewBox="0 0 400 16"
                  aria-hidden="true"
                >
                  <path
                    fill="none"
                    stroke="#0A0A0A"
                    strokeDasharray="60 34 400"
                    strokeLinecap="round"
                    strokeWidth="5"
                    d="M4 10c86-3 206-4 392-2"
                  />
                </svg>
              </span>
            </h1>

            <p className="w-full min-[810px]:w-[95%] min-[810px]:max-w-[95%] text-[16px] min-[810px]:text-[18px] font-[400] tracking-[-0.005em] leading-[1.6em] text-[#1f2328] max-[809px]:[text-wrap:balance]">
              Connectivity and networking solutions optimised and refined to your business and industry, supported by engineers.
            </p>

            {/* Buttons Row */}
            <div className="w-full max-w-[420px] pt-[8px] flex items-center justify-center min-[810px]:justify-start gap-[10px]">
              <button
                type="button"
                onClick={scrollToSolutions}
                className="flex-1 min-h-[44px] h-[48px] px-[12px] rounded-[4px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[16px] tracking-[-0.02em] whitespace-nowrap flex items-center justify-center gap-[10px] cursor-pointer transition-colors"
              >
                <span>Solutions</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M6 3.5L10.5 8 6 12.5"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('find-out-more')}
                aria-haspopup="dialog"
                className="flex-1 min-h-[44px] h-[48px] px-[12px] rounded-[4px] border border-[#0b5cd5] bg-white hover:bg-[#f5f8fc] text-[#0b5cd5] font-[500] text-[16px] tracking-[-0.02em] whitespace-nowrap flex items-center justify-center gap-[8px] cursor-pointer transition-colors"
              >
                <span>Find out more</span>
              </button>
            </div>
          </div>

          {/* Right Hero Image (hidden below 810px matching reference) */}
          <div className="hidden min-[810px]:block flex-1 min-w-[320px] max-w-[544px] h-[440px] rounded-[8px] overflow-hidden relative">
            <img
              src="https://framerusercontent.com/images/PmHnsCbroKk29n1lRAkBqY2oXc.jpg?width=2048"
              alt="Optimus Engineering"
              decoding="async"
              className="w-full h-full object-cover object-left block"
            />
          </div>
        </div>
      </section>

      {/* 2. PARTNER LOGOS STRIP */}
      <section className="w-full bg-white px-[20px] pt-[8px] pb-[56px] min-[810px]:px-[30px] min-[810px]:pb-[80px] flex flex-col items-center gap-[32px]">
        <p className="text-[16px] font-[400] tracking-[-0.02em] leading-[1.4em] text-[#4b5563] text-center">
          Expertise across carriers and technologies
        </p>

        {/* Desktop & Tablet static row */}
        <div className="hidden min-[810px]:flex flex-wrap justify-center items-center gap-[28px_56px] w-full max-w-[1140px]">
          {HOME_PARTNERS.map((p) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={p.name}
              className="block shrink-0 leading-none opacity-95 hover:opacity-100 transition-opacity"
            >
              <PartnerLogoSvg partner={p} width={p.w} height={p.h} />
            </a>
          ))}
        </div>

        {/* Mobile infinite marquee (< 810px) */}
        <div
          className="min-[810px]:hidden w-full overflow-hidden"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, transparent, #000 5%, #000 95%, transparent)',
            maskImage: 'linear-gradient(to right, transparent, #000 5%, #000 95%, transparent)',
          }}
        >
          <div className="lt-enterprise-track flex w-max h-[32px] items-center">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-[40px] pr-[40px] shrink-0"
                aria-hidden={dup === 1 ? 'true' : undefined}
              >
                {HOME_PARTNERS.map((p) => (
                  <a
                    key={`${dup}-${p.name}`}
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={dup === 0 ? p.name : undefined}
                    tabIndex={dup === 1 ? -1 : undefined}
                    className="block shrink-0 leading-none"
                  >
                    <PartnerLogoSvg partner={p} width={p.mw} height={p.mh} />
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* 3. OUR SOLUTIONS */}
      <section
        id="solutions"
        className="w-full bg-[#fafafa] px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:pt-[96px] min-[810px]:pb-[104px] flex flex-col items-center gap-[40px] min-[810px]:gap-[56px]"
      >
        <div className="w-full max-w-[680px] flex flex-col items-center text-center gap-[16px]">
          <p className="text-[14px] font-[500] tracking-[0.08em] leading-[1.4em] text-[#0b5cd5] uppercase">
            our solutions
          </p>
        </div>

        <div className="w-full max-w-[960px] bg-[#e8eaed] border border-[#e8eaed] rounded-[16px] overflow-hidden grid grid-cols-1 min-[640px]:grid-cols-2 min-[1000px]:grid-cols-3 gap-[1px]">
          {HOME_SOLUTIONS.map((item) => (
            <div
              key={item.title}
              className="bg-white flex flex-col items-center text-center gap-[12px] p-[28px_24px_32px] min-[810px]:p-[40px_24px_44px_28px] h-full"
            >
              <div className="w-full pb-[20px] flex justify-center items-center">
                <img
                  src={item.icon}
                  alt=""
                  width={30}
                  height={30}
                  decoding="async"
                  className="w-[30px] h-[30px] block object-cover"
                />
              </div>

              <h3 className="text-[23px] font-[500] tracking-[-0.01em] leading-[1.3em] text-[#081e45]">
                {item.title}
              </h3>

              <p className="text-[14px] font-[300] tracking-[0.08em] leading-[1.4em] text-[#8c8c8c] uppercase">
                {item.tag}
              </p>

              <p className="text-[15px] font-[400] tracking-[-0.005em] leading-[1.6em] text-[#4b5563]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />

      {/* 4. INDUSTRIES WE SERVE */}
      <section
        id="use-cases"
        className="w-full bg-white px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:pt-[120px] min-[810px]:pb-[141px] flex flex-col items-center gap-[40px] min-[810px]:gap-[56px]"
      >
        <div className="w-full max-w-[680px] flex flex-col items-center text-center gap-[16px]">
          <p className="text-[14px] font-[500] tracking-[0.08em] leading-[1.4em] text-[#0b5cd5] uppercase">
            Industries We Serve
          </p>
        </div>

        <div className="w-full max-w-[759px] bg-[#e8eaed] border border-[#e8eaed]/80 rounded-[16px] overflow-hidden grid grid-cols-1 min-[640px]:grid-cols-2 gap-[1px]">
          {INDUSTRIES.map((ind) => (
            <div key={ind.name} className="bg-white h-full flex flex-col">
              <div
                className={`${ind.tintClass} flex-1 flex flex-col items-center justify-center p-[32px] min-[810px]:p-[40px]`}
              >
                <h3
                  style={{ color: ind.textColor }}
                  className="text-[28px] min-[810px]:text-[35px] font-[500] tracking-[-0.045em] leading-[1.2em] text-center"
                >
                  {ind.name}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />

      {/* 5. BRAND STATEMENT */}
      <section
        id="about"
        className="w-full bg-[#fafafa] px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[80px] min-[1200px]:py-[165px] flex justify-center"
      >
        <div className="w-[82%] min-[810px]:w-[87%] min-[1200px]:w-full max-w-[1030px] text-center">
          <h2 className="text-[24px] min-[810px]:text-[43px] font-[500] tracking-[-0.03em] leading-[1.35em] min-[810px]:leading-[1.25em] text-[#0a0a0a]">
            Optimus designs and delivers networking solutions by bringing structure, consistency, and engineering discipline to every solution,{' '}
            <span className="font-[500] text-[#0b5cd5]">
              ensuring quality is never compromised,
            </span>{' '}
            even as customer needs evolve.
          </h2>
        </div>
      </section>

      <SectionDivider />
    </div>
  );
}
