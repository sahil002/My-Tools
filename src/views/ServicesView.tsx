import { ArrowRight, ArrowUpRight, Check, Code2, Megaphone, MonitorSmartphone, Search, ShieldCheck, Sparkles, Video, Workflow } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { SEOHelmet } from '../components/SEOHelmet';

const services = [
  { slug: 'website-development', title: 'Website Development', short: 'Fast, responsive websites built around your business goals.', detail: 'From a focused landing page to a complete business website, we plan and build clear digital experiences that are easy to use, maintain and grow.', icon: MonitorSmartphone, deliverables: ['Business and company websites', 'Landing pages and conversion-focused pages', 'Responsive layouts for mobile, tablet and desktop', 'Content structure and on-page SEO foundations'] },
  { slug: 'saas-development', title: 'SaaS & Web App Development', short: 'Turn your product idea into a practical, scalable web application.', detail: 'We help shape and build web-based products, customer portals and internal platforms with thoughtful workflows, clear interfaces and maintainable foundations.', icon: Code2, deliverables: ['SaaS MVPs and custom web applications', 'Dashboards, admin panels and user workflows', 'Database and API integrations', 'Deployment and launch support'] },
  { slug: 'ugc-ad-creatives', title: 'UGC Ad Creatives', short: 'Short-form creative concepts designed for social-first campaigns.', detail: 'Create clear, platform-ready ad creative concepts that show the product, communicate the benefit and give your campaigns fresh angles to test.', icon: Video, deliverables: ['UGC-style short video concepts', 'Hooks, scripts and creative direction', 'Vertical edits for Reels and TikTok', 'Ad variations for creative testing'] },
  { slug: 'meta-ads-management', title: 'Meta Ads Management', short: 'Structured Facebook and Instagram campaigns with measurable goals.', detail: 'Plan, launch and improve Meta campaigns with a focus on clear objectives, relevant audiences, useful creative tests and ongoing performance review.', icon: Megaphone, deliverables: ['Campaign and account setup review', 'Audience and campaign structure', 'Creative testing plan', 'Performance monitoring and optimization'] },
  { slug: 'seo-website-optimization', title: 'SEO & Website Optimization', short: 'Improve technical foundations, discoverability and site experience.', detail: 'Find and prioritize technical website issues, strengthen on-page foundations and improve the experience visitors get when they land on your site.', icon: Search, deliverables: ['Technical SEO and indexability review', 'Metadata, headings and internal-link review', 'Performance and mobile usability recommendations', 'Actionable issue prioritization'] },
];

const process = [
  { number: '01', title: 'Understand', description: 'We learn about your business, audience, goals and current setup.' },
  { number: '02', title: 'Plan', description: 'You receive a clear scope, deliverables, timeline and quote before work begins.' },
  { number: '03', title: 'Build', description: 'We work through agreed milestones and keep progress visible.' },
  { number: '04', title: 'Review & launch', description: 'We refine the work with your feedback and prepare the agreed handover.' },
];

export function ServicesView() {
  return (
    <div className="w-full">
      <SEOHelmet title="Digital Services | Website, SaaS, Ads & SEO" description="Explore PRBSolver digital services: website development, SaaS and web app development, UGC ad creatives, Meta Ads management, and SEO optimization." canonicalPath="/services" schema={[{ '@type': 'CollectionPage', name: 'PRBSolver Digital Services', description: 'Website development, SaaS development, creative advertising and SEO services.' }]} />
      <section className="relative overflow-hidden border-b border-[#EDE9FE] bg-[#FAF9FE]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.08fr_.92fr] lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-white px-3.5 py-2 text-xs font-semibold text-[#6D28D9]"><Sparkles className="h-4 w-4" /> PRBSolver Digital Services</div>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#1E1035] sm:text-5xl lg:text-[3.65rem]">Build better digital experiences. <span className="text-[#7C3AED]">Grow with confidence.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#6D6582] sm:text-lg">From websites and SaaS products to ad creatives, Meta campaigns and SEO, get practical digital support under one roof.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#6D28D9]">Discuss your project <ArrowUpRight className="h-4 w-4" /></Link>
              <a href="#our-services" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-6 py-3 text-sm font-semibold text-[#372E4C] transition hover:border-[#7C3AED] hover:text-[#6D28D9]">Explore services <ArrowRight className="h-4 w-4" /></a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-[#6D6582]"><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-[#7C3AED]" /> Clear scope before work</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-[#7C3AED]" /> Milestone-based delivery</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-[#7C3AED]" /> Practical, maintainable solutions</span></div>
          </div>
          <div className="relative">
            <div className="rounded-[28px] border border-[#DDD6FE] bg-white p-4 shadow-[0_18px_55px_rgba(55,35,90,0.09)] sm:p-6">
              <div className="flex items-center justify-between border-b border-[#F0ECFA] pb-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#8B849F]">One partner, connected services</p><p className="mt-1 text-lg font-extrabold text-[#1E1035]">Your digital growth toolkit</p></div><span className="rounded-xl bg-[#F5F3FF] p-3 text-[#7C3AED]"><Workflow className="h-6 w-6" /></span></div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {services.slice(0,4).map((service) => { const Icon = service.icon; return <div key={service.slug} className="rounded-2xl border border-[#EDE9FE] bg-[#FCFBFF] p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EAFE] text-[#7C3AED]"><Icon className="h-5 w-5" /></span><p className="mt-3 text-sm font-bold leading-snug text-[#1E1035]">{service.title}</p><p className="mt-1 text-xs leading-5 text-[#8B849F]">{service.short}</p></div>; })}
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#F5F3FF] p-4"><ShieldCheck className="h-5 w-5 shrink-0 text-[#7C3AED]" /><p className="text-xs leading-5 text-[#5B5270]">Thoughtful planning, clear deliverables and a focus on outcomes—not unnecessary complexity.</p></div>
            </div>
            <div className="pointer-events-none absolute -right-4 -top-4 -z-10 h-32 w-32 rounded-full bg-[#EDE9FE] blur-2xl" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <section id="our-services" className="scroll-mt-24">
          <div className="mx-auto mb-9 max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#7C3AED]">What we do</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E1035] sm:text-4xl">Digital services built around your next step</h2><p className="mt-4 text-sm leading-7 text-[#6D6582]">Choose a focused service or combine the right capabilities for a complete project.</p></div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => { const Icon = service.icon; return <article key={service.slug} className="group flex h-full flex-col rounded-2xl border border-[#EDE9FE] bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-[#C4B5FD] hover:shadow-[0_14px_35px_rgba(55,35,90,0.08)]"><span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]"><Icon className="h-5 w-5" /></span><h3 className="mt-5 text-lg font-bold text-[#1E1035]">{service.title}</h3><p className="mt-2 text-sm leading-6 text-[#6D6582]">{service.short}</p><Link href={`/services/${service.slug}`} className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-[#7C3AED] group-hover:text-[#6D28D9]">Explore service <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link></article>; })}
          </div>
        </section>


        <section className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#EDE9FE] bg-[#FAF9FE] p-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7C3AED]">Built around your goals</p><h2 className="mt-3 text-xl font-extrabold text-[#1E1035]">Not one-size-fits-all packages.</h2><p className="mt-3 text-sm leading-7 text-[#6D6582]">We start with what you need, then define a practical scope, deliverables and timeline for your project.</p></div>
          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7C3AED]">Connected capabilities</p><h2 className="mt-3 text-xl font-extrabold text-[#1E1035]">Build, launch and improve.</h2><p className="mt-3 text-sm leading-7 text-[#6D6582]">Bring development, creative production and optimization together when your project needs more than one discipline.</p></div>
          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7C3AED]">Clear collaboration</p><h2 className="mt-3 text-xl font-extrabold text-[#1E1035]">Know what happens next.</h2><p className="mt-3 text-sm leading-7 text-[#6D6582]">Agree on scope and milestones before work begins, review progress along the way and confirm the handover.</p></div>
        </section>

        <section className="rounded-[28px] border border-[#EDE9FE] bg-[#FAF9FE] p-6 sm:p-9">
          <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#7C3AED]">From idea to outcome</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E1035]">What can we help you move forward?</h2><p className="mt-4 text-sm leading-7 text-[#6D6582]">Whether you are starting from scratch or improving something already live, we can scope the work around the next practical milestone.</p></div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {title:'Launch a business website',description:'Present your business clearly and give visitors a useful next step.'},
              {title:'Validate a SaaS idea',description:'Shape an MVP, core workflows and the foundations for a product.'},
              {title:'Create better ad content',description:'Develop short-form creative concepts and variations for testing.'},
              {title:'Improve website visibility',description:'Identify technical SEO and experience issues worth prioritizing.'},
            ].map((item) => <div key={item.title} className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><h3 className="font-bold text-[#1E1035]">{item.title}</h3><p className="mt-2 text-sm leading-6 text-[#6D6582]">{item.description}</p></div>)}
          </div>
        </section>

        <section className="rounded-[28px] border border-[#EDE9FE] bg-white p-6 sm:p-9">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#7C3AED]">Frequently asked questions</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E1035]">A few things you may want to know.</h2></div>
          <div className="mx-auto mt-7 max-w-3xl divide-y divide-[#EDE9FE]">
            {[
              {q:'How do I get a price for my project?',a:'Send us your goals, required features and any timeline you have in mind. We will review the requirements and discuss a project-specific scope and quote.'},
              {q:'Can I combine more than one service?',a:'Yes. For example, a website project may also need SEO foundations or ad creative support. We can discuss the right combination and sequence.'},
              {q:'Do you work on existing websites and products?',a:'You can contact us about a new build or improvements to an existing website, SaaS product or campaign. We will first review the current setup and requirements.'},
              {q:'What happens after I submit an inquiry?',a:'We review the information you share, clarify any important requirements and outline suitable next steps before any work is agreed.'},
              {q:'Do you publish fixed package prices?',a:'Project requirements vary, so we provide a quote based on scope and deliverables rather than showing generic prices that may not fit your needs.'},
            ].map((item) => <details key={item.q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-bold text-[#1E1035]">{item.q}<span className="text-xl font-normal text-[#7C3AED] transition group-open:rotate-45">+</span></summary><p className="mt-3 max-w-3xl pr-8 text-sm leading-7 text-[#6D6582]">{item.a}</p></details>)}
          </div>
        </section>

        <section className="rounded-[28px] border border-[#EDE9FE] bg-white p-6 sm:p-9">
          <div className="grid gap-8 lg:grid-cols-[.75fr_1.25fr]"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#7C3AED]">How we work</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E1035]">A clear process from idea to delivery.</h2><p className="mt-4 text-sm leading-7 text-[#6D6582]">You stay informed at every stage, with scope and expectations agreed before the build starts.</p></div><div className="grid gap-4 sm:grid-cols-2">{process.map((step) => <div key={step.number} className="rounded-2xl bg-[#FAF9FE] p-5"><p className="text-xs font-extrabold tracking-widest text-[#7C3AED]">{step.number}</p><h3 className="mt-3 font-bold text-[#1E1035]">{step.title}</h3><p className="mt-2 text-sm leading-6 text-[#6D6582]">{step.description}</p></div>)}</div></div>
        </section>

        <section className="grid items-center gap-7 rounded-[28px] bg-[#251342] px-6 py-9 text-white sm:px-10 sm:py-12 lg:grid-cols-[1fr_auto]"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#C4B5FD]">Have a project in mind?</p><h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Let's turn your idea into something useful.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-[#E9E2F7]">Tell us what you want to build or improve. We'll review your requirements and discuss a suitable scope and next steps.</p></div><Link href="/contact" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#4C1D95] transition hover:bg-[#F5F3FF]">Request a project quote <ArrowUpRight className="h-4 w-4" /></Link></section>
        <p className="text-center text-xs text-[#8B849F]">Not sure which service fits? <Link href="/contact" className="font-semibold text-[#7C3AED] hover:underline">Tell us about your goal</Link> and we'll help you identify a sensible starting point.</p>
      </div>
    </div>
  );
}

export function ServiceDetailView({ slug }: { slug: string }) {
  const service = services.find((item) => item.slug === slug);
  if (!service) return <div className="mx-auto max-w-3xl py-20 text-center"><h1 className="text-3xl font-bold text-[#1E1035]">Service not found</h1><p className="mt-3 text-[#6D6582]">The service page may have moved or is not available.</p><Link href="/services" className="mt-6 inline-flex text-sm font-bold text-[#7C3AED]">View all services <ArrowRight className="ml-2 h-4 w-4" /></Link></div>;
  const Icon = service.icon;
  const serviceSchema = { '@type': 'Service', name: service.title, description: service.detail, provider: { '@type': 'Organization', name: 'PRBSolver', url: 'https://www.prbsolver.com' } };
  return <div className="mx-auto max-w-5xl py-4 sm:py-8"><SEOHelmet title={service.title + ' Services'} description={service.short} canonicalPath={`/services/${service.slug}`} schema={serviceSchema} /><div className="rounded-[28px] border border-[#EDE9FE] bg-white p-7 sm:p-12"><Link href="/services" className="text-sm font-semibold text-[#7C3AED] hover:underline">← All services</Link><div className="mt-9 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7C3AED]"><Icon className="h-7 w-7" /></div><p className="mt-7 text-xs font-bold uppercase tracking-[.18em] text-[#7C3AED]">PRBSolver Digital Services</p><h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-[#1E1035] sm:text-5xl">{service.title}</h1><p className="mt-5 max-w-3xl text-lg leading-8 text-[#6D6582]">{service.detail}</p><div className="mt-10 grid gap-8 border-t border-[#EDE9FE] pt-8 md:grid-cols-[1fr_auto]"><div><h2 className="text-xl font-bold text-[#1E1035]">What this can include</h2><ul className="mt-5 grid gap-3 sm:grid-cols-2">{service.deliverables.map((item) => <li key={item} className="flex items-start gap-2 text-sm leading-6 text-[#514963]"><Check className="mt-1 h-4 w-4 shrink-0 text-[#7C3AED]" />{item}</li>)}</ul></div><div className="h-fit rounded-2xl bg-[#FAF9FE] p-5 md:w-64"><h3 className="font-bold text-[#1E1035]">Let's discuss your project</h3><p className="mt-2 text-xs leading-5 text-[#6D6582]">Share your goals and requirements to receive a project-specific scope and quote.</p><Link href="/contact" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-3 text-sm font-bold text-white hover:bg-[#6D28D9]">Get a quote <ArrowUpRight className="h-4 w-4" /></Link></div></div></div></div>;
}
