import React, { useEffect } from 'react';
import NotFoundPage from './pages/NotFoundPage';

export default function ArticlePage({ slug, onNavigateHome, onNavigate, onOpenModal }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const articlesData = {
    'aiops-is-here-to-stay': {
      title: 'AIOps is here to stay',
      subtitle: 'Will it take our jobs? Maybe. Should we all learn to code? Possibly. But until then...',
      readTime: '5 min read',
      heroImage: 'https://framerusercontent.com/images/BG013WyWBxPSBLCgzW1zEhL4.jpg?width=1200&height=800',
      content: (
        <>
          <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
            Even if all automation, development, and AI innovation stopped today, most organisations already have the tools and capability to improve operational efficiency, potentially by up to 80%. The opportunity to make meaningful changes exists today.
          </p>

          <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
            If you're running a NOC, SOC, or Offshore Service Centre, start by asking yourself whether any of the following tasks are still being done manually:
          </p>

          {/* Bullet tasks */}
          <div className="space-y-3 pl-1">
            {[
              'BAU activations, configurations, or remediation steps',
              'Correlating events during an outage',
              'Using runbooks for L1/L2 tasks on the CLI',
              'Conducting Post-Incident Reviews (PIRs)',
              'Gathering incident information and raising tickets to third-party vendors',
              'Performing asset patching and upgrades',
            ].map((task, idx) => (
              <div key={idx} className="flex items-start gap-3.5">
                <span className="w-[7px] h-[7px] rounded-[3px] bg-[#0b5cd5] mt-2.5 shrink-0"></span>
                <span className="text-[16px] sm:text-[17px] text-[#1f2328] leading-[1.6em]">{task}</span>
              </div>
            ))}
          </div>

          <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
            If the answer is yes, then it's worth considering that your service may not be operating as efficiently as it could be. Many organisations have already automated these types of tasks, freeing up time and capacity to explore next-generation tools and services.
          </p>

          {/* Section: Picture this... */}
          <div className="pt-6 sm:pt-8 space-y-5">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              Picture this...
            </h2>

            <div className="bg-[#fafafa] border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 space-y-5">
              {[
                { num: '01', text: 'A circuit-down event creates a ticket.' },
                { num: '02', text: 'In parallel, an asset lookup is triggered, showing the impact and relevant inventory (which it includes in the notification).' },
                { num: '03', text: 'A remediation bridge is launched, with stakeholders automatically invited.' },
                { num: '04', text: 'A live Slack feed logs key actions (which have already begun, when authorised), including notification to the telco.' },
                { num: '05', text: 'Once service is restored, a series of validation steps are started, comparing before-and-after states for compliance and ensuring a normalised state...' },
                { num: '06', text: 'The process continues with follow-ups and ends with a full PIR, complete with stats and insights into past occurrences.' },
              ].map((step, sIdx) => (
                <div key={sIdx} className="flex items-start gap-4">
                  <span className="text-[14px] font-[500] text-[#0b5cd5] tracking-[0.04em] shrink-0 pt-0.5">{step.num}</span>
                  <p className="text-[15px] sm:text-[16px] text-[#1f2328] leading-[1.6em] m-0">{step.text}</p>
                </div>
              ))}
            </div>

            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              If you're already doing this, great job. If not, how achievable do you think this is?
            </p>
          </div>

          {/* Section: Two practical paths */}
          <div className="pt-6 sm:pt-8 space-y-6">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              Two practical paths
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              If you're looking to operate more efficiently or run a leaner model, here are two practical paths to consider:
            </p>

            <div className="space-y-6">
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="text-[14px] font-[500] text-[#0b5cd5] tracking-[0.04em]">01</span>
                  <h3 className="text-[19px] sm:text-[20px] font-[500] text-[#0a0a0a] tracking-[-0.02em]">
                    Lean on your vendors.
                  </h3>
                </div>
                <p className="text-[16px] sm:text-[17px] text-[#4b5563] leading-[1.7em]">
                  Established vendors have already introduced improvements that reduce repetitive work. If your current provider hasn't, it's reasonable to challenge them as to why not. There's little excuse in today's environment.
                </p>
                <p className="text-[16px] sm:text-[17px] text-[#4b5563] leading-[1.7em]">
                  Alternatively, consider partnering with an MSP that specialises in automation and development. This can help you stay vendor-agnostic while expanding capability.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="text-[14px] font-[500] text-[#0b5cd5] tracking-[0.04em]">02</span>
                  <h3 className="text-[19px] sm:text-[20px] font-[500] text-[#0a0a0a] tracking-[-0.02em]">
                    Build internal capability.
                  </h3>
                </div>
                <p className="text-[16px] sm:text-[17px] text-[#4b5563] leading-[1.7em]">
                  For larger organisations, having some in-house expertise is essential, whether to lead change or offer advisory support. I've seen teams that invested early now enjoying the benefits just a year on.
                </p>
                <p className="text-[16px] sm:text-[17px] text-[#4b5563] leading-[1.7em]">
                  While this approach can bring great results, it's not without challenges, especially around budget and resource constraints. A phased strategy that combines off-the-shelf tools with internal development is often a practical and cost-effective route.
                </p>
              </div>
            </div>
          </div>

          {/* Section: For Small and Medium Businesses */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              For Small and Medium Businesses
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              For Small and Medium Businesses (SMBs), this is a real opportunity to level the playing field. What was once out of reach is now more accessible, with scalable pricing models across the market. The challenge? Making the right choice.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              My advice to SMBs: consider working with an Agnostic Trusted Technology Provider (ATTP). These partners sit on the customer's side of the table, maintaining relationships across multiple vendors. They negotiate on your behalf, often without additional cost, and help align the right solutions to your needs.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              Having started my career as part of a Network Operations team, I find it exciting to see just how far the tools and capabilities have come. Building a state-of-the-art NOC is no longer a far-off ambition.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[500] leading-[1.75em] tracking-[-0.01em]">
              The only real blocker now is not starting.
            </p>
          </div>

          {/* Section: Services and solutions worth a look */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              Services and solutions worth a look
            </h2>
            <p className="text-[16px] sm:text-[17px] text-[#4b5563] leading-[1.6em]">
              Some of the Services and Solutions I've come across, but there are so many more.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                { name: 'Network to Code — networktocode.com', url: 'https://networktocode.com/', icon: 'https://framerusercontent.com/images/Qh19NFByxoYWhLH09uZPEHqshnQ.svg?width=20&height=20' },
                { name: 'InSync IT — insyncit.net', url: 'https://insyncit.net/', icon: 'https://framerusercontent.com/images/BjBX79TUZQWoBZTZfVJYUwaxkdE.svg?width=20&height=20' },
                { name: 'NetBrain — netbraintech.com', url: 'https://www.netbraintech.com/', icon: 'https://framerusercontent.com/images/xe5PzqbuOvAHZP0HHXAkKLpOw.svg?width=20&height=20' },
                { name: 'Itential — itential.com', url: 'https://www.itential.com/', icon: 'https://framerusercontent.com/images/b3rbVjoYin05YvUCAk6Zgso2vB0.svg?width=20&height=20' },
              ].map((v, vIdx) => (
                <a
                  key={vIdx}
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3.5 rounded-[10px] border border-[#e8eaed] bg-white hover:border-[#0b5cd5] hover:bg-blue-50/20 transition-all group"
                >
                  <img src={v.icon} alt="" className="w-5 h-5 shrink-0" />
                  <span className="text-[14px] sm:text-[15px] font-[500] text-[#0b5cd5] group-hover:underline truncate">
                    {v.name}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Section: How to start 101 */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              How to start 101
            </h2>

            <div className="bg-[#fafafa] border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 divide-y divide-[#e8eaed]">
              {[
                { time: 'Start', desc: 'Hire at least two DevOps Specialists to sit with your Operations Team.' },
                { time: 'Month 1–3', desc: 'Build the initial toolsets to ingest, store, correlate and visualise.' },
                { time: 'Month 3–6', desc: 'Build workflows and sampling of simple BAU processes.' },
                { time: 'Month 6–9', desc: 'Start your development program into production, one process at a time.' },
                { time: 'Month 9+', desc: 'Keep going, refine, try new tools and, most importantly, measure.' },
              ].map((row, rIdx) => (
                <div key={rIdx} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
                  <span className="text-[14px] font-[500] text-[#0b5cd5] sm:w-[110px] shrink-0 tracking-[0.02em]">
                    {row.time}
                  </span>
                  <span className="text-[15px] sm:text-[16px] text-[#1f2328] leading-[1.6em]">
                    {row.desc}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-[16px] sm:text-[17px] text-[#4b5563] leading-[1.7em] pt-2">
              All along the journey, work with your stakeholders, build community and talk to market leaders.
            </p>
          </div>
        </>
      ),
    },
    'striving-for-quality': {
      title: 'Striving for Quality: A Cultural Principle',
      subtitle: "The day the network breaks has been written. We just don't know when it is, so let's make sure we're preparing.",
      readTime: '4 min read',
      heroImage: 'https://framerusercontent.com/images/HRu0pqEFDVst2ifryRdvvZdWD6I.jpg?width=1200&height=800',
      content: (
        <>
          {/* Quote Block */}
          <div className="bg-[#fafafa] border-l-4 border-[#0b5cd5] p-5 sm:p-6 rounded-r-[12px] space-y-3">
            <p className="text-[16px] sm:text-[17px] text-[#1f2328] italic font-[400] leading-[1.75em]">
              “She suddenly thought one afternoon, when looking in the glass at her fairness, that there was yet another date, of greater importance to her than those, that of her own death, when all these charms would have disappeared, a day which lay sly and unseen among all the other days of the year, giving no sign or sound when she annually passed over it, but not the less surely there. When was it? Why did she not feel the chill of each yearly encounter with such a cold relation?”
            </p>
            <p className="text-[14px] font-[500] text-[#0b5cd5] tracking-[0.02em]">
              — Thomas Hardy
            </p>
          </div>

          <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
            This passage was written by Thomas Hardy, and it's one of my favourites. It speaks of the silent inevitability of an event that remains hidden among all other days, lying sly and unseen: a perfect metaphor for the day the network breaks. It's always there, lurking, but we rarely give it the attention it deserves.
          </p>

          {/* Section: A principle we've neglected */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              A principle we've neglected
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              Yesterday I attended Arista Networks Innovate in NYC, where I immersed myself in discussions that reiterated a realisation: we as engineers seem to have neglected a critical principle when designing systems, and that is not to compromise on quality. Meeting Ken Duda for the first time only reinforced this.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              Our industry has established design principles that guide us, yet one essential aspect remains strangely absent: ensuring post-delivery testing and qualifying is a fundamental pillar of any design process. It's time we redefine those principles and incorporate quality assurance as a core value, not just a reactive measure.
            </p>
          </div>

          {/* Section: Self-reflection, applied to the network */}
          <div className="pt-6 sm:pt-8 space-y-5">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              Self-reflection, applied to the network
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              One of the most valuable skills I've learned over the years is self-reflection, the ability to question my own actions and thinking. I find it keeps me grounded and fosters growth. We should apply this mindset to our network designs and service delivery.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              Imagine designing a leaf-and-spine fabric. Now ask:
            </p>

            <div className="bg-[#fafafa] border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 space-y-5">
              {[
                { num: '01', text: 'Beyond standard monitoring and alerting, what mechanisms are in place for self-testing?' },
                { num: '02', text: 'Are we continually qualifying each component?' },
                { num: '03', text: 'Are we questioning the responses, engaging in self-reflection on the network and asking “what if”?' },
              ].map((step, sIdx) => (
                <div key={sIdx} className="flex items-start gap-4">
                  <span className="text-[14px] font-[500] text-[#0b5cd5] tracking-[0.04em] shrink-0 pt-0.5">{step.num}</span>
                  <p className="text-[15px] sm:text-[16px] text-[#1f2328] leading-[1.6em] m-0">{step.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Validating before, and after, go-live */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              Validating before, and after, go-live
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              At Arista Networks Innovate, I was impressed to see CloudVision's approach to testing and validation, where orchestration components enforce pre-defined validation across a virtual environment before going live. It's a proactive method that could mitigate failures before they manifest.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              But can we take this a step further? Can we embed continuous, silent validation as a cultural norm, akin to intent-based verification running periodically and seamlessly?
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              Unlike the girl in the poem, we have the ability to try and pre-empt.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              We have the opportunity to prepare and embed a culture of constant testing and reflection into our environment. It's time we make it a non-negotiable part of every design and service.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              I haven't figured out all the answers yet, but I'm sold on the discipline. It's a small step, but an important one. Let's challenge ourselves to embrace continual in-flight testing and validation as core engineering principles.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[500] leading-[1.75em] tracking-[-0.01em]">
              The day the network breaks has been written, we just don't know when it is, so let's make sure we're preparing.
            </p>
          </div>
        </>
      ),
    },
    'almost-zero-marketing-budget': {
      title: 'How Arista leads with almost zero marketing budget',
      subtitle: "You don't see many billboards or magazine ads for Arista. Yet it's right up there competing with the best, if not leading.",
      readTime: '2 min read',
      heroImage: 'https://framerusercontent.com/images/wYipT027rlY8MBIbusOrexuG5Y.jpg?width=1200&height=800',
      content: (
        <>
          <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
            Almost zero marketing budget? Did I hear that right? Now that I think about it, you don't see many billboards or magazine ads for Arista. Yet it's right up there competing with the best, if not leading.
          </p>

          <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
            So, what are some of the key differentiators (in my opinion)?
          </p>

          {/* Section: A unified software platform */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              A unified software platform
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              It might not sound groundbreaking, but for operators and system admins, it makes a world of difference. I personally think it reflects on the engineering culture that underpins Arista's strategy.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              Take SysDB: think of it as a dynamic, distributed data lake on every Arista platform. It keeps internal systems in sync, while allowing them to operate independently and respond intelligently in real time.
            </p>
          </div>

          {/* Section: Fully automated 24/7 testing */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              Fully automated 24/7 testing
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              Every feature, every function, constantly tested. This means full regression testing for every maintenance release or bugfix, which likely explains the low volume of Arista CVEs.
            </p>
          </div>

          {/* Section: Steady, robust development */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              Steady, robust development
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              Arista takes a steady, robust development approach, with no gimmicks and no rushed features just to tick boxes. And yet they still manage to innovate ahead of the pack.
            </p>
          </div>

          {/* Section: Ahead of the pack, even in 2014 */}
          <div className="pt-6 sm:pt-8 space-y-4">
            <h2 className="text-[24px] sm:text-[28px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.25em]">
              Ahead of the pack, even in 2014
            </h2>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[400] leading-[1.75em] tracking-[-0.01em]">
              I remember back in 2014, whilst I was doing some product testing, Arista not only outperformed the field: the 7150 was the only product offering hardware multicast and unicast NAT. If I remember correctly, it was also the only platform with a dedicated oscillator for precision timing.
            </p>
            <p className="text-[17px] sm:text-[18px] text-[#1f2328] font-[500] leading-[1.75em] tracking-[-0.01em]">
              They were the new kid on the block, but already perfectly aligned with their target audience.
            </p>
          </div>
        </>
      ),
    },
  };

  const article = articlesData[slug];

  if (!article) {
    return (
      <NotFoundPage
        onNavigate={(path) => (onNavigate ? onNavigate(path) : onNavigateHome?.())}
        onOpenModal={onOpenModal}
      />
    );
  }

  return (
    <article className="min-h-screen bg-white text-[#1f2328] selection:bg-[#0b5cd5] selection:text-white pb-20 sm:pb-28">
      {/* Article Header Container */}
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        {/* Back Link */}
        <button
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome('articles');
          }}
          className="inline-flex items-center gap-1.5 text-[15px] font-[500] text-[#081e45] hover:text-[#0b5cd5] transition-colors cursor-pointer mb-6 sm:mb-8 select-none"
        >
          <span>← Fresh Takes</span>
        </button>

        {/* Title */}
        <h1 className="text-[32px] sm:text-[44px] lg:text-[50px] font-[500] tracking-[-0.035em] text-[#0a0a0a] leading-[1.12em] mb-4 sm:mb-5">
          {article.title}
        </h1>

        {/* Subtitle */}
        <p className="text-[17px] sm:text-[20px] lg:text-[21px] font-[400] text-[#4b5563] tracking-[-0.015em] leading-[1.55em] mb-4 sm:mb-5">
          {article.subtitle}
        </p>

        {/* Read Time */}
        <div className="text-[13px] font-[500] text-[#6b7280] mb-8 sm:mb-10">
          {article.readTime}
        </div>

        {/* Hero Image */}
        <div className="w-full h-[240px] sm:h-[380px] lg:h-[440px] rounded-[16px] overflow-hidden mb-10 sm:mb-14 bg-slate-100 shadow-xs">
          <img
            src={article.heroImage}
            alt={article.title}
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Article Body */}
        <div className="space-y-6 sm:space-y-7">
          {article.content}
        </div>

        {/* Author Card at bottom */}
        <div className="mt-14 sm:mt-20 pt-8 sm:pt-10 border-t border-[#e8eaed]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#e7effb] text-[#0b5cd5] font-[500] text-[15px] flex items-center justify-center shrink-0">
              JK
            </div>
            <div>
              <span className="text-[11px] font-[500] text-[#0b5cd5] uppercase tracking-[0.07em] block mb-0.5">
                Written by
              </span>
              <h3 className="text-[16px] font-[500] text-[#0a0a0a] leading-tight">
                Jan Khodabaksh
              </h3>
              <p className="text-[13px] text-[#4b5563] mt-0.5">
                Principal Director
              </p>
            </div>
          </div>
          <p className="text-[12px] sm:text-[13px] text-[#6b7280] mt-4 leading-normal">
            Gawsworth Business Court, Shellow Lane, Congleton, Cheshire, CW12 2NX
          </p>
        </div>
      </div>
    </article>
  );
}
