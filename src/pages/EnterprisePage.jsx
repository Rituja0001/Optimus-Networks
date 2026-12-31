import React from 'react';
import { ENTERPRISE_PARTNERS } from '../data/partnerLogos';
import { PartnerLogoSvg } from '../components/PartnerLogos';

const SERVICES = [
  {
    title: 'NetConnect+ Metro',
    tag: 'GLOBAL CONNECTIVITY',
    description:
      'For enterprises with regional sites requiring resilient, private, managed connectivity up to 400G.',
    icon: 'https://framerusercontent.com/images/qF7vDS7CIi6fWu8ZCZZvJyV9A.svg?width=30&height=30',
  },
  {
    title: 'NetSec HiTouch',
    tag: 'EXPERT ENGINEERING',
    description:
      'Advanced firewall support led by dedicated, named engineers, acting as an extension of your team.',
    icon: 'https://framerusercontent.com/images/FJOsVx6pdEq5AgHxFdBt1g9bvPE.svg?width=30&height=30',
  },
  {
    title: '24/7/365 NOC',
    tag: 'MONITOR & RESPONSE',
    description:
      'Continuous visibility across circuits, devices and cloud on-ramps, with proactive alerting.',
    icon: 'https://framerusercontent.com/images/HteNzLnQKWKKEWzhqgkSUt8p2k.svg?width=30&height=30',
  },
  {
    title: 'Network Intelligence',
    tag: 'AUTOMATED OPERATIONS',
    description:
      'Engineered provisioning, lifecycle management and fabric analytics from aggregation points.',
    icon: 'https://framerusercontent.com/images/2QdICGiRF0hCgCFFXKArcNIyN3U.svg?width=30&height=30',
  },
  {
    title: 'NetConnect+ Gateway',
    tag: 'MANAGED CONNECTIVITY',
    description:
      'Vendor-neutral fabric unifying multi-carrier circuits with secure edge handoff.',
    icon: 'https://framerusercontent.com/images/P7KUH2UnDEtlNplyyH17zwFDqQ.svg?width=30&height=30',
  },
  {
    title: 'iTAB',
    tag: 'TECHNICAL ADVISORY',
    description:
      'Independent advice, providing clarity, direction and confidence in your technology decisions.',
    icon: 'https://framerusercontent.com/images/R839gFScyXx9WwmnFfLbOx5c48.svg?width=30&height=30',
  },
];

const CASE_STUDIES = [
  {
    id: 'global-wan',
    title: 'Global WAN',
    summary:
      'Redesigned connectivity across AMER, EMEA and APAC. Migrated 40+ circuits and modernised infrastructure across five data centres.',
    tintClass: 'bg-[#187d76]/[0.03]',
  },
  {
    id: 'sd-access',
    title: 'SD-Access',
    summary:
      'Designed and deployed Cisco SDA across London and New York. Integrated wireless, network access control and trading infrastructure.',
    tintClass: 'bg-[#96237b]/[0.03]',
  },
];

const ARTICLES = [
  {
    url: '/fresh-takes/aiops-is-here-to-stay',
    title: 'AIOps is here to stay, the question is, will it take our jobs?',
    description:
      "Most NOCs and SOCs already have the tools to improve efficiency by up to 80%. Here's where to start.",
    image:
      'https://framerusercontent.com/images/BG013WyWBxPSBLCgzW1zEhL4.jpg?width=1200&height=800',
  },
  {
    url: '/fresh-takes/striving-for-quality',
    title: 'Striving for quality mean focusing on a cultural principle',
    description:
      'The day the network breaks has already been written. Why continual testing should be a core engineering value.',
    image:
      'https://framerusercontent.com/images/HRu0pqEFDVst2ifryRdvvZdWD6I.jpg?width=1200&height=800',
  },
  {
    url: '/fresh-takes/almost-zero-marketing-budget',
    title: 'How Arista leads with almost zero marketing budget',
    description:
      'No billboards, no gimmicks. What really sets Arista apart, from SysDB to automated 24/7 testing.',
    image:
      'https://framerusercontent.com/images/wYipT027rlY8MBIbusOrexuG5Y.jpg?width=1200&height=800',
  },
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

export default function EnterprisePage({ onNavigate, onOpenModal }) {
  const scrollToSolutions = () => {
    const el = document.getElementById('enterprise-solutions');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="optinet-cv bg-white text-[#1f2328] w-full">
      {/* 1. HERO SECTION */}
      <section className="w-full bg-white px-[20px] pt-[48px] pb-[56px] min-[810px]:px-[30px] min-[810px]:py-[72px] min-[1200px]:pt-[96px] min-[1200px]:pb-[88px] flex justify-center">
        <div className="w-full max-w-[1140px] flex justify-center">
          <div className="w-full max-w-[760px] flex flex-col items-center text-center gap-[28px] min-[810px]:gap-[34px]">
            <h1 className="text-[34px] min-[810px]:text-[42px] min-[1200px]:text-[50px] font-[500] min-[1200px]:font-[500] tracking-[-0.035em] leading-[1.12em] text-[#081e45]">
              <span>Global networking</span>
              <br />
              <span>solutions that</span>
              <br />
              <span className="italic font-[400] whitespace-nowrap">pack a punch</span>
            </h1>

            <p className="w-full min-[810px]:w-[95%] min-[810px]:max-w-[95%] text-[16px] min-[810px]:text-[18px] font-[400] tracking-[-0.005em] leading-[1.6em] text-[#1f2328] [text-wrap:balance]">
              Redefined through engineering discipline, a culture of continual quality, and intelligent automation delivering clarity, control, and confidence.
            </p>

            <div className="w-full max-w-[420px] pt-[8px] flex items-center justify-center gap-[10px]">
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
                className="flex-1 min-h-[44px] h-[48px] px-[12px] rounded-[4px] bg-white border border-[#0b5cd5] hover:bg-[#f5f8fc] text-[#0b5cd5] font-[500] text-[16px] tracking-[-0.02em] whitespace-nowrap flex items-center justify-center gap-[8px] cursor-pointer transition-colors"
              >
                <span>Find out more</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PARTNER LOGOS STRIP */}
      <section className="w-full bg-white px-[20px] pt-[8px] pb-[56px] min-[810px]:px-[30px] min-[810px]:pb-[80px] flex flex-col items-center gap-[32px]">
        <p className="text-[16px] font-[400] tracking-[-0.02em] leading-[1.4em] text-[#4b5563] text-center">
          Expertise across leading technologies
        </p>

        {/* Desktop & Tablet static flex row */}
        <div className="hidden min-[810px]:flex flex-wrap justify-center items-center gap-[28px_56px] w-full max-w-[1140px]">
          {ENTERPRISE_PARTNERS.map((p) => (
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
                {ENTERPRISE_PARTNERS.map((p) => (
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

      {/* 3. SERVICES & SOLUTIONS */}
      <section
        id="enterprise-solutions"
        className="w-full bg-[#fafafa] px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:pt-[96px] min-[810px]:pb-[104px] flex flex-col items-center gap-[40px] min-[810px]:gap-[56px]"
      >
        <div className="w-full max-w-[680px] flex flex-col items-center text-center gap-[16px]">
          <p className="text-[14px] font-[500] tracking-[0.08em] leading-[1.4em] text-[#0b5cd5] uppercase">
            Services &amp; Solutions
          </p>
          <p className="w-[78%] max-w-[530px] text-[18px] font-[400] tracking-[-0.005em] leading-[1.6em] text-[#4b5563] text-center [text-wrap:balance]">
            Designed, deployed and supported with quality &amp; engineering discipline at its core.
          </p>
        </div>

        <div className="w-full max-w-[960px] bg-[#e8eaed] border border-[#e8eaed] rounded-[16px] overflow-hidden grid grid-cols-1 min-[640px]:grid-cols-2 min-[1000px]:grid-cols-3 gap-[1px]">
          {SERVICES.map((svc) => (
            <div
              key={svc.title}
              className="bg-white flex flex-col items-center text-center gap-[12px] p-[28px_24px_32px] min-[810px]:p-[40px_24px_44px_28px] h-full"
            >
              <div className="w-full pb-[20px] flex justify-center items-center">
                <img
                  src={svc.icon}
                  alt=""
                  width={30}
                  height={30}
                  decoding="async"
                  className="w-[30px] h-[30px] block object-cover"
                />
              </div>

              <h3 className="text-[23px] font-[500] tracking-[-0.01em] leading-[1.3em] text-[#081e45]">
                {svc.title}
              </h3>

              <p className="text-[14px] font-[300] tracking-[0.08em] leading-[1.4em] text-[#8c8c8c] uppercase">
                {svc.tag}
              </p>

              <p className="text-[15px] font-[400] tracking-[-0.005em] leading-[1.6em] text-[#4b5563]">
                {svc.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />

      {/* 4. CASE STUDIES */}
      <section
        id="enterprise-use-cases"
        className="w-full bg-white px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:pt-[120px] min-[810px]:pb-[141px] flex flex-col items-center gap-[40px] min-[810px]:gap-[56px]"
      >
        <div className="w-full max-w-[680px] flex flex-col items-center text-center gap-[16px]">
          <p className="text-[14px] font-[500] tracking-[0.08em] leading-[1.4em] text-[#0b5cd5] uppercase">
            case studies
          </p>
          <p className="w-[78%] max-w-[530px] text-[18px] font-[400] tracking-[-0.005em] leading-[1.6em] text-[#4b5563] text-center [text-wrap:balance]">
            Shaped by engineering agility, where quality and innovation are embedded at every stage.
          </p>
        </div>

        <div className="w-full max-w-[759px] bg-[#e8eaed] border border-[#e8eaed]/80 rounded-[16px] overflow-hidden grid grid-cols-1 min-[810px]:grid-cols-2 gap-[1px]">
          {CASE_STUDIES.map((cs) => (
            <div key={cs.id} className="bg-white h-full flex flex-col">
              <div
                className={`${cs.tintClass} flex-1 flex flex-col items-start justify-between gap-[24px] p-[28px] min-[810px]:p-[40px]`}
              >
                <div className="flex flex-col items-start gap-[24px] w-full">
                  <p className="text-[36px] min-[810px]:text-[44px] min-[1200px]:text-[50px] font-[500] tracking-[-0.045em] leading-[1em] text-black text-left">
                    {cs.title}
                  </p>

                  <p className="text-[16px] font-[400] tracking-[-0.01em] leading-[1.45em] text-[#4b5563] text-left min-[810px]:min-h-[78px]">
                    {cs.summary}
                  </p>
                </div>

                <p className="text-[16px] font-[500] tracking-[-0.01em] leading-[1.4em] text-[#1f2328] underline decoration-[#1f2328] underline-offset-[5px] decoration-[1.5px] text-left select-none">
                  Read case study
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />

      {/* 5. BRAND STATEMENT */}
      <section
        id="enterprise-about"
        className="w-full bg-[#fafafa] px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[80px] min-[1200px]:py-[94px] flex justify-center"
      >
        <div className="w-[82%] min-[810px]:w-[87%] min-[1200px]:w-full max-w-[1030px] text-center">
          <h2 className="text-[28px] min-[810px]:text-[41px] font-[500] min-[810px]:font-[500] tracking-[-0.03em] leading-[1.2em] min-[810px]:leading-[1.25em] text-[#0a0a0a] max-[809px]:[text-wrap:balance]">
            Optimus Networks was founded and is now run by an engineering-focused team with a background in building solutions for some of the world’s largest banks and critical services infrastructure.
          </h2>
        </div>
      </section>

      <SectionDivider />

      {/* 6. ENGINEERS' DIARY */}
      <section className="w-full bg-white px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:pt-[110px] min-[810px]:pb-[96px] flex flex-col items-center gap-[40px] min-[810px]:gap-[56px]">
        <div className="w-full max-w-[680px] flex flex-col items-center text-center gap-[16px]">
          <p className="text-[14px] font-[500] tracking-[0.08em] leading-[1.4em] text-[#0b5cd5] uppercase">
            Engineers&apos; Diary
          </p>
          <p className="w-[78%] max-w-[530px] text-[18px] font-[400] tracking-[-0.005em] leading-[1.6em] text-[#4b5563] text-center [text-wrap:balance]">
            How we put leading technology to work, from secure remote access to always-on connectivity.
          </p>
        </div>

        <div className="w-full max-w-[1140px] bg-[#e8eaed] border border-[#e8eaed] rounded-[16px] overflow-hidden grid grid-cols-1 min-[810px]:grid-cols-3 gap-[1px]">
          {ARTICLES.map((art) => (
            <a
              key={art.url}
              href={art.url}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(art.url);
              }}
              className="bg-white flex flex-col justify-start items-stretch group text-left no-underline"
            >
              <div className="w-full h-[220px] relative overflow-hidden bg-slate-100 shrink-0">
                <img
                  src={art.image}
                  alt={art.title}
                  width={1200}
                  height={800}
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300 block"
                />
              </div>

              <div className="border-t border-[#e8eaed] p-[28px_28px_32px] flex-1 flex flex-col justify-between gap-[14px]">
                <div className="flex flex-col gap-[14px]">
                  <h3 className="text-[22px] min-[810px]:text-[25px] font-[500] tracking-[-0.02em] leading-[1.3em] text-[#0a0a0a] group-hover:text-[#0b5cd5] transition-colors line-clamp-2 min-h-[52px]">
                    {art.title}
                  </h3>
                  <p className="text-[15px] font-[400] tracking-[-0.005em] leading-[1.6em] text-[#4b5563] line-clamp-3 min-h-[72px]">
                    {art.description}
                  </p>
                </div>

                <div>
                  <span className="text-[16px] font-[500] tracking-[-0.01em] leading-[1.4em] text-[#1f2328] underline decoration-[#1f2328] underline-offset-[5px] decoration-[1.5px] group-hover:text-[#0b5cd5] group-hover:decoration-[#0b5cd5] transition-colors inline-block">
                    Read article
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
