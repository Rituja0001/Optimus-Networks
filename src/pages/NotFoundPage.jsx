import React, { useEffect } from 'react';

export default function NotFoundPage({ onNavigate, onOpenModal }) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = '404: Page Not Found | Optimus Networks';

    let robotsMeta = document.querySelector('meta[name="robots"]');
    const createdMeta = !robotsMeta;
    const prevContent = robotsMeta?.getAttribute('content') || '';
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      document.title = prevTitle;
      if (createdMeta && robotsMeta.parentNode) {
        robotsMeta.parentNode.removeChild(robotsMeta);
      } else if (robotsMeta) {
        robotsMeta.setAttribute('content', prevContent);
      }
    };
  }, []);

  return (
    <main className="w-full bg-white px-[20px] py-[72px] min-[810px]:px-[30px] min-[810px]:py-[112px]">
      <div className="max-w-[760px] mx-auto text-center">
        <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[12.5px] font-[500] uppercase tracking-[0.08em] mb-5">
          404 · Page Not Found
        </span>

        <h1 className="text-[32px] sm:text-[44px] lg:text-[52px] font-[500] tracking-[-0.035em] leading-[1.1] text-[#081e45] mb-4">
          We couldn&apos;t find that page.
        </h1>

        <p className="text-[16px] sm:text-[18px] text-[#4b5563] max-w-[540px] mx-auto leading-[1.6] mb-8">
          The link you followed may be outdated or mistyped. You can head back to the homepage, jump straight to one of our core services, or speak with an engineer.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <button
            type="button"
            onClick={() => onNavigate?.('/')}
            className="min-h-[46px] px-6 rounded-[6px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[15px] cursor-pointer transition-colors"
          >
            Back to Home →
          </button>
          <button
            type="button"
            onClick={() => onOpenModal?.('contact')}
            className="min-h-[46px] px-6 rounded-[6px] border border-[#0b5cd5] bg-white hover:bg-[#f5f8fc] text-[#0b5cd5] font-[500] text-[15px] cursor-pointer transition-colors"
          >
            Contact Sales
          </button>
        </div>

        <div className="bg-[#fafafa] border border-[#e8eaed] rounded-[16px] p-5 sm:p-6 text-left">
          <p className="text-[12.5px] font-[500] uppercase tracking-[0.06em] text-[#6b7280] mb-3.5 text-center sm:text-left">
            Popular destinations
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Homepage', sub: 'Overview & network solutions', path: '/' },
              { label: 'Business Broadband', sub: 'Live postcode availability & checkout', path: '/broadband' },
              { label: 'Enterprise Networking', sub: 'Managed circuits, SD-WAN & WiFi', path: '/enterprise' },
              { label: 'Tailscale Secure Access', sub: 'Remote access without rip-and-replace', path: '/tailscale-secure-access' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.(item.path);
                }}
                className="p-3.5 rounded-[10px] bg-white border border-[#e8eaed] hover:border-[#0b5cd5] transition-colors block"
              >
                <div className="text-[14.5px] font-[500] text-[#081e45]">{item.label}</div>
                <div className="text-[12.5px] text-[#4b5563] mt-0.5">{item.sub}</div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
