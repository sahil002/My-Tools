import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Code2, Gauge, Layers3, Megaphone, MonitorSmartphone, MousePointer2, Play, Search, ShieldCheck, Sparkles, Video, Workflow, Zap } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { SEOHelmet } from '../components/SEOHelmet';

const services = [
  { slug: 'website-development', image: '/images/services/website-development.svg', number: '01', title: 'Website Development', short: 'Distinctive, responsive websites that turn first impressions into real enquiries.', detail: 'From focused landing pages to complete business websites, we plan and build digital experiences that are clear, fast and ready to grow.', icon: MonitorSmartphone, tags: ['Business websites', 'Landing pages', 'E-commerce experiences'], deliverables: ['Business and company websites', 'Landing pages and conversion-focused pages', 'Responsive layouts for mobile, tablet and desktop', 'Content structure and on-page SEO foundations'] },
  { slug: 'saas-development', image: '/images/services/saas-development.svg', number: '02', title: 'SaaS & Web Apps', short: 'Turn a product idea into a polished, practical web application.', detail: 'We help shape and build web-based products, customer portals and internal platforms with thoughtful workflows, clear interfaces and maintainable foundations.', icon: Code2, tags: ['SaaS MVPs', 'Dashboards', 'Custom workflows'], deliverables: ['SaaS MVPs and custom web applications', 'Dashboards, admin panels and user workflows', 'Database and API integrations', 'Deployment and launch support'] },
  { slug: 'ugc-ad-creatives', image: '/images/services/ugc-ad-creatives.svg', number: '03', title: 'UGC Ad Creatives', short: 'Social-first creative concepts that make your product easier to notice.', detail: 'Create clear, platform-ready ad creative concepts that show the product, communicate the benefit and give your campaigns fresh angles to test.', icon: Video, tags: ['Creative concepts', 'Short-form video', 'Ad variations'], deliverables: ['UGC-style short video concepts', 'Hooks, scripts and creative direction', 'Vertical edits for Reels and TikTok', 'Ad variations for creative testing'] },
  { slug: 'meta-ads-management', image: '/images/services/meta-ads-management.svg', number: '04', title: 'Meta Ads Management', short: 'Structured Facebook and Instagram campaigns built around measurable goals.', detail: 'Plan, launch and improve Meta campaigns with a focus on clear objectives, relevant audiences, useful creative tests and ongoing performance review.', icon: Megaphone, tags: ['Campaign setup', 'Audience strategy', 'Optimization'], deliverables: ['Campaign and account setup review', 'Audience and campaign structure', 'Creative testing plan', 'Performance monitoring and optimization'] },
  { slug: 'seo-website-optimization', image: '/images/services/seo-optimization.svg', number: '05', title: 'SEO & Website Optimization', short: 'Stronger technical foundations, better discoverability and smoother experiences.', detail: 'Find and prioritize technical website issues, strengthen on-page foundations and improve the experience visitors get when they land on your site.', icon: Search, tags: ['Technical SEO', 'Site audits', 'Performance'], deliverables: ['Technical SEO and indexability review', 'Metadata, headings and internal-link review', 'Performance and mobile usability recommendations', 'Actionable issue prioritization'] },
];

const process = [
  { number: '01', title: 'Discover', description: 'We understand your business, audience, goals and what success should look like.' },
  { number: '02', title: 'Shape the plan', description: 'We define scope, deliverables, milestones and a project-specific quote.' },
  { number: '03', title: 'Design & build', description: 'We create, develop and review the work in clear, manageable stages.' },
  { number: '04', title: 'Launch & support', description: 'We prepare the agreed handover and discuss the next improvements.' },
];

const showcase = [
  { type: 'WEB EXPERIENCE', title: 'A sharper digital storefront', description: 'A polished business website concept with a clear message, product focus and conversion path.', label: 'Website concept', tone: 'from-violet-100 via-white to-indigo-100' },
  { type: 'SAAS PRODUCT', title: 'A product interface that feels simple', description: 'A dashboard concept showing how complex workflows can become easier to understand.', label: 'SaaS concept', tone: 'from-slate-100 via-white to-violet-100' },
  { type: 'GROWTH CREATIVE', title: 'Creative built to stop the scroll', description: 'A campaign creative direction concept for short-form social placements and testing.', label: 'Campaign concept', tone: 'from-fuchsia-100 via-white to-rose-100' },
];

export function ServicesView() {
  const [managedServices, setManagedServices] = useState<any[] | null>(null);
  useEffect(() => {
    let active = true;
    fetch('/api/services?action=list').then(r => r.json()).then(data => {
      if (!active || !data?.success || !Array.isArray(data.items)) return;
      setManagedServices(data.items.map((item: any) => {
        const existing = services.find(s => s.slug === item.slug);
        return { ...existing, ...item, image: item.image_url || existing?.image || '/images/services/website-development.svg',
          short: item.short_description || existing?.short || '', detail: item.description || existing?.detail || '',
          icon: existing?.icon || Layers3, tags: Array.isArray(item.tags) ? item.tags : [],
          deliverables: Array.isArray(item.deliverables) ? item.deliverables : [] };
      }));
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const serviceList = managedServices || services;
  return (
    <div className="w-full overflow-hidden bg-white">
      <SEOHelmet title="Digital Agency Services | Website, SaaS, Ads & SEO | PRBSolver" description="PRBSolver is a digital agency for website development, SaaS and web app development, UGC ad creatives, Meta Ads management, and technical SEO." canonicalPath="/services" schema={[{ '@type': 'CollectionPage', name: 'PRBSolver Digital Agency Services', description: 'Website development, SaaS development, creative advertising and SEO services.' }]} />

      {/* HERO — layered 3D product-stage composition */}
      <section className="relative isolate overflow-hidden bg-[#FAF9FE]">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_30%,rgba(196,181,253,.38),transparent_34%),radial-gradient(ellipse_at_8%_90%,rgba(221,214,254,.5),transparent_32%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[.95fr_1.05fr] lg:px-8 lg:pb-28 lg:pt-24">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-white/90 px-4 py-2 text-xs font-bold tracking-wide text-[#6D28D9] shadow-sm"><span className="h-2 w-2 rounded-full bg-[#7C3AED]" /> PRBSOLVER DIGITAL AGENCY</div>
            <h1 className="text-[2.65rem] font-extrabold leading-[1.04] tracking-[-.045em] text-[#1E1035] sm:text-6xl lg:text-[4.35rem]">We turn bold ideas into <span className="text-[#7C3AED]">digital reality.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#6D6582] sm:text-lg">Websites, SaaS products, performance creative and growth support—designed to work together, built to move your business forward.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(124,58,237,.22)] transition hover:-translate-y-0.5 hover:bg-[#6D28D9]">Start a project <ArrowUpRight className="h-4 w-4" /></Link>
              <a href="#showcase" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-6 py-3.5 text-sm font-bold text-[#372E4C] transition hover:border-[#7C3AED]"><Play className="h-4 w-4 text-[#7C3AED]" /> Explore our work style</a>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#E7E1F3] pt-6 text-xs font-semibold text-[#6D6582]"><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-[#7C3AED]" /> Strategy before execution</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-[#7C3AED]" /> Clear project milestones</span></div>
          </div>

          <div className="relative mx-auto w-full max-w-[620px] [perspective:1400px]">
            <div className="pointer-events-none absolute left-[12%] top-[14%] h-64 w-64 rounded-full bg-[#C4B5FD]/50 blur-[80px]" />
            <div className="relative [transform:rotateY(-12deg)_rotateX(5deg)] [transform-style:preserve-3d]">
              <div className="absolute -right-3 top-12 h-[78%] w-8 translate-x-3 rounded-r-2xl bg-[#4C1D95] shadow-xl [transform:translateZ(-35px)]" />
              <div className="relative overflow-hidden rounded-[26px] border border-white/80 bg-white shadow-[0_35px_90px_rgba(49,25,87,.22)] [transform:translateZ(28px)]">
                <div className="flex items-center gap-2 border-b border-[#EEEAF7] bg-white px-5 py-4"><span className="h-2.5 w-2.5 rounded-full bg-[#FCA5A5]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FCD34D]" /><span className="h-2.5 w-2.5 rounded-full bg-[#86EFAC]" /><div className="ml-3 h-6 flex-1 rounded-md bg-[#F7F5FB] px-3 text-[9px] leading-6 text-[#9A91AA]">prbsolver.studio / your-next-big-thing</div></div>
                <div className="grid min-h-[340px] grid-cols-[1fr_.82fr] gap-3 bg-[#FCFBFF] p-5 sm:min-h-[390px] sm:p-7">
                  <div className="flex flex-col justify-center"><span className="w-fit rounded-full bg-[#F0EAFE] px-3 py-1.5 text-[9px] font-extrabold tracking-[.16em] text-[#7C3AED]">DIGITAL EXPERIENCE</span><div className="mt-5 space-y-2"><div className="h-4 w-[88%] rounded bg-[#24143D]" /><div className="h-4 w-[68%] rounded bg-[#24143D]" /><div className="h-4 w-[78%] rounded bg-[#A78BFA]" /></div><p className="mt-5 max-w-[210px] text-[10px] leading-5 text-[#817790]">A clear message. A considered interface. A better path from interest to action.</p><div className="mt-6 flex gap-2"><div className="h-8 w-24 rounded-lg bg-[#7C3AED]" /><div className="h-8 w-20 rounded-lg border border-[#DDD6FE] bg-white" /></div><div className="mt-8 grid grid-cols-3 gap-2"><div className="h-12 rounded-lg bg-[#F0EAFE]" /><div className="h-12 rounded-lg bg-[#E9E5F2]" /><div className="h-12 rounded-lg bg-[#DDD6FE]" /></div></div>
                  <div className="relative flex items-center justify-center"><div className="absolute inset-4 rounded-[26px] bg-gradient-to-br from-[#DDD6FE] to-[#F5F3FF]" /><div className="relative w-[88%] rotate-[7deg] rounded-2xl border border-white bg-white p-3 shadow-[0_18px_35px_rgba(55,35,90,.16)]"><div className="h-28 rounded-xl bg-gradient-to-br from-[#4C1D95] via-[#7C3AED] to-[#C4B5FD] sm:h-36"><div className="flex h-full items-end p-3"><div className="w-3/4 space-y-1.5"><div className="h-2 w-full rounded bg-white/90" /><div className="h-2 w-2/3 rounded bg-white/55" /></div></div></div><div className="mt-3 flex items-center justify-between"><div className="space-y-1.5"><div className="h-2 w-20 rounded bg-[#35234C]" /><div className="h-1.5 w-14 rounded bg-[#D8D1E5]" /></div><div className="h-7 w-7 rounded-lg bg-[#F0EAFE]" /></div></div></div>
                </div>
                <div className="flex items-center justify-between border-t border-[#EEEAF7] bg-white px-5 py-3"><span className="text-[9px] font-bold tracking-[.14em] text-[#8B849F]">IDEA → DESIGN → BUILD → GROW</span><span className="text-[9px] font-extrabold text-[#7C3AED]">PRBSOLVER</span></div>
              </div>
              <div className="absolute -left-8 top-[20%] rounded-2xl border border-white bg-white p-3 shadow-[0_16px_35px_rgba(49,25,87,.16)] [transform:translateZ(75px)_rotateY(12deg)] sm:-left-12"><div className="flex items-center gap-2"><span className="rounded-lg bg-[#F0EAFE] p-2 text-[#7C3AED]"><Layers3 className="h-4 w-4" /></span><div><p className="text-[10px] font-extrabold text-[#24143D]">Built with purpose</p><p className="text-[9px] text-[#8B849F]">Strategy + execution</p></div></div></div>
              <div className="absolute -bottom-7 right-[8%] rounded-2xl border border-white bg-white px-4 py-3 shadow-[0_16px_35px_rgba(49,25,87,.16)] [transform:translateZ(90px)_rotateY(-8deg)]"><div className="flex items-center gap-2"><span className="rounded-lg bg-[#F0EAFE] p-2 text-[#7C3AED]"><Zap className="h-4 w-4" /></span><div><p className="text-[10px] font-extrabold text-[#24143D]">Made to move you forward</p><p className="text-[9px] text-[#8B849F]">One connected partner</p></div></div></div>
            </div>
          </div>
        </div>
        <div className="border-y border-[#EDE9FE] bg-white"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 text-center sm:grid-cols-4 sm:px-6 lg:px-8"><div><p className="text-sm font-extrabold text-[#1E1035]">Strategy-led</p><p className="mt-1 text-[11px] text-[#8B849F]">Clear direction</p></div><div><p className="text-sm font-extrabold text-[#1E1035]">Design-focused</p><p className="mt-1 text-[11px] text-[#8B849F]">Thoughtful details</p></div><div><p className="text-sm font-extrabold text-[#1E1035]">Build-ready</p><p className="mt-1 text-[11px] text-[#8B849F]">Practical delivery</p></div><div><p className="text-sm font-extrabold text-[#1E1035]">Growth-aware</p><p className="mt-1 text-[11px] text-[#8B849F]">Built for next steps</p></div></div></div>
      </section>

      {/* SERVICES */}
      <section id="our-services" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">What we do</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1E1035] sm:text-5xl">The right expertise.<br /><span className="text-[#8B70B8]">All working together.</span></h2></div><p className="max-w-md text-sm leading-7 text-[#6D6582]">Bring us a specific challenge or a bigger ambition. We connect the right mix of digital capabilities around your goals.</p></div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {serviceList.map((service) => { const Icon = service.icon; return <article key={service.slug} className="group relative flex min-h-[300px] flex-col overflow-hidden rounded-[24px] border border-[#EDE9FE] bg-white p-7 transition duration-300 hover:-translate-y-1.5 hover:border-[#C4B5FD] hover:shadow-[0_24px_55px_rgba(55,35,90,.10)]"><div className="absolute right-5 top-4 text-5xl font-black tracking-tighter text-[#F4F0FB] transition group-hover:text-[#EDE5FC]">{service.number}</div><Link href={`/services/${service.slug}`} className="relative -mx-7 -mt-7 mb-2 block h-44 overflow-hidden"><img src={service.image} alt={`${service.title} visual preview`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /><span className="absolute bottom-3 left-4 rounded-full border border-white/80 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6D28D9]">Explore service</span></Link><span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED] shadow-[inset_0_0_0_1px_#E4DAFC] transition group-hover:-rotate-6 group-hover:scale-105"><Icon className="h-5 w-5" /></span><h3 className="relative mt-6 text-xl font-extrabold text-[#1E1035]"><Link href={`/services/${service.slug}`} className="hover:text-[#7C3AED]">{service.title}</Link></h3><p className="mt-3 text-sm leading-7 text-[#6D6582]">{service.short}</p><div className="mt-5 flex flex-wrap gap-2">{service.tags.map((tag: string) => <span key={tag} className="rounded-full bg-[#F8F6FC] px-2.5 py-1 text-[10px] font-semibold text-[#756A86]">{tag}</span>)}</div><Link href={`/services/${service.slug}`} className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-extrabold text-[#7C3AED]">Explore service <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link></article>; })}
        </div>
      </section>

      {/* CONCEPT PORTFOLIO */}
      <section id="showcase" className="relative overflow-hidden bg-[#211236] py-20 text-white sm:py-24">
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-[#7C3AED]/20 blur-[100px]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#C4B5FD]">The work, imagined</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">A glimpse of what<br />we can create together.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-[#D4C9E5]">A visual direction preview across the kind of digital experiences we build. These are concept showcases—not client case studies or claimed project results.</p></div><span className="w-fit rounded-full border border-[#725B91] px-4 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#D9C9F3]">Concept portfolio · Visual previews</span></div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {showcase.map((item, index) => <article key={item.title} className="group"><div className={`relative mb-5 aspect-[4/3] overflow-hidden rounded-[22px] border border-white/10 bg-gradient-to-br ${item.tone} p-5 [perspective:900px]`}><div className={`absolute inset-x-7 top-7 h-[78%] rounded-xl border border-white/70 bg-white p-3 shadow-[0_22px_45px_rgba(0,0,0,.22)] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-x-2 ${index === 1 ? 'rotate-[-4deg]' : index === 2 ? 'rotate-[4deg]' : 'rotate-[-2deg]'}`}><div className="flex items-center gap-1.5 border-b border-[#EEEAF7] pb-2"><i className="h-1.5 w-1.5 rounded-full bg-[#FCA5A5]" /><i className="h-1.5 w-1.5 rounded-full bg-[#FCD34D]" /><i className="h-1.5 w-1.5 rounded-full bg-[#86EFAC]" /><div className="ml-2 h-2 w-1/2 rounded bg-[#F1EEF7]" /></div>{index === 0 ? <div className="grid h-[88%] grid-cols-[1fr_.8fr] gap-2 pt-3"><div className="flex flex-col justify-center"><div className="h-2 w-4/5 rounded bg-[#33204B]" /><div className="mt-2 h-2 w-3/5 rounded bg-[#7C3AED]" /><div className="mt-4 h-5 w-16 rounded bg-[#7C3AED]" /></div><div className="rounded-lg bg-gradient-to-br from-[#4C1D95] to-[#C4B5FD]" /></div> : index === 1 ? <div className="grid h-[88%] grid-cols-[.35fr_1fr] gap-2 pt-3"><div className="rounded bg-[#302044]" /><div><div className="h-3 w-1/2 rounded bg-[#35234C]" /><div className="mt-3 grid grid-cols-2 gap-2"><div className="h-12 rounded bg-[#EDE9FE]" /><div className="h-12 rounded bg-[#F3F0F8]" /></div><div className="mt-2 h-12 rounded bg-[#F5F3FF]" /></div></div> : <div className="flex h-[88%] items-center gap-3 pt-3"><div className="flex-1 space-y-2"><div className="h-2 w-4/5 rounded bg-[#35234C]" /><div className="h-2 w-3/5 rounded bg-[#A78BFA]" /><div className="mt-4 h-7 w-16 rounded bg-[#7C3AED]" /></div><div className="h-[85%] w-2/5 rounded-lg bg-gradient-to-br from-[#F0ABFC] via-[#A78BFA] to-[#7C3AED]" /></div>}</div><span className="absolute bottom-4 left-4 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#4C1D95]">{item.label}</span></div><p className="text-[10px] font-extrabold tracking-[.18em] text-[#B9A4DB]">{item.type}</p><h3 className="mt-2 text-xl font-extrabold">{item.title}</h3><p className="mt-2 text-sm leading-7 text-[#CFC3DE]">{item.description}</p></article>)}
          </div>
        </div>
      </section>

      {/* WHY PRBSOLVER */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[.85fr_1.15fr] lg:px-8 lg:py-28">
        <div className="max-w-lg"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">Why work with PRBSolver</p><h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#1E1035] sm:text-5xl">More than a supplier. A partner in the process.</h2><p className="mt-5 text-sm leading-7 text-[#6D6582]">We bring product thinking and practical execution together—so your website, software and growth activity support the same bigger picture.</p><Link href="/contact" className="mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-[#7C3AED]">Talk through your idea <ArrowRight className="h-4 w-4" /></Link></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-[22px] border border-[#EDE9FE] bg-[#FAF9FE] p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#7C3AED]"><MousePointer2 className="h-5 w-5" /></span><h3 className="mt-5 text-lg font-extrabold text-[#1E1035]">Built around the user</h3><p className="mt-2 text-sm leading-7 text-[#6D6582]">Clear journeys and useful experiences come before decoration.</p></div>
          <div className="rounded-[22px] border border-[#EDE9FE] bg-white p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]"><Workflow className="h-5 w-5" /></span><h3 className="mt-5 text-lg font-extrabold text-[#1E1035]">Connected capabilities</h3><p className="mt-2 text-sm leading-7 text-[#6D6582]">Development, creative and optimization can work as one joined-up plan.</p></div>
          <div className="rounded-[22px] border border-[#EDE9FE] bg-white p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]"><Gauge className="h-5 w-5" /></span><h3 className="mt-5 text-lg font-extrabold text-[#1E1035]">Quality with purpose</h3><p className="mt-2 text-sm leading-7 text-[#6D6582]">We focus on the details that improve clarity, usability and maintainability.</p></div>
          <div className="rounded-[22px] border border-[#EDE9FE] bg-[#FAF9FE] p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#7C3AED]"><ShieldCheck className="h-5 w-5" /></span><h3 className="mt-5 text-lg font-extrabold text-[#1E1035]">Clear expectations</h3><p className="mt-2 text-sm leading-7 text-[#6D6582]">Scope, milestones and deliverables are discussed before work begins.</p></div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="border-y border-[#EDE9FE] bg-[#FAF9FE] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">A clear path forward</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1E1035] sm:text-5xl">From first conversation<br />to a confident launch.</h2><p className="mt-4 text-sm leading-7 text-[#6D6582]">A simple, transparent process keeps the project moving and everyone aligned.</p></div><div className="relative mt-14 grid gap-5 md:grid-cols-4"><div className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-[#D8C9F2] md:block" />{process.map((step) => <div key={step.number} className="relative rounded-[22px] border border-[#E8E1F4] bg-white p-6 shadow-[0_8px_24px_rgba(55,35,90,.04)]"><span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DDD6FE] bg-[#F5F3FF] text-sm font-black text-[#7C3AED]">{step.number}</span><h3 className="mt-6 text-lg font-extrabold text-[#1E1035]">{step.title}</h3><p className="mt-2 text-sm leading-7 text-[#6D6582]">{step.description}</p></div>)}</div></div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"><div className="text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">Good to know</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1E1035] sm:text-4xl">Questions before we get started?</h2></div><div className="mt-10 divide-y divide-[#EDE9FE] border-y border-[#EDE9FE]">{[{q:'How do I get a quote?',a:'Share your goals, requirements and any timeline you have in mind through our contact page. We will review the details and discuss a project-specific scope and quote.'},{q:'Can I combine multiple services?',a:'Yes. A website project may also need SEO foundations or creative support. We can discuss the right combination and sequence for your goals.'},{q:'Do you work on existing websites and products?',a:'Yes, you can enquire about a new build or improvements to an existing website, SaaS product or campaign. We will first review the current setup.'},{q:'What happens after I send an inquiry?',a:'We review the information you share, clarify important requirements and outline suitable next steps before any work is agreed.'},{q:'Do you show fixed package prices?',a:'Project requirements vary, so we prepare a quote around the agreed scope and deliverables instead of publishing generic prices that may not fit your needs.'}].map((item) => <details key={item.q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left text-sm font-bold text-[#1E1035] sm:text-base">{item.q}<span className="text-xl font-normal text-[#7C3AED] transition group-open:rotate-45">+</span></summary><p className="mt-3 max-w-3xl pr-8 text-sm leading-7 text-[#6D6582]">{item.a}</p></details>)}</div></section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-[#251342] px-4 py-16 text-white sm:px-6 sm:py-20"><div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#7C3AED]/30 blur-[90px]" /><div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#C4B5FD]">Your next move starts here</p><h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">Have something in mind?<br />Let's make it happen.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-[#D7CBE8]">Tell us what you want to build, launch or improve. We’ll help you shape the right next step.</p></div><Link href="/contact" className="inline-flex min-h-13 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-extrabold text-[#4C1D95] shadow-xl transition hover:-translate-y-1 hover:bg-[#F5F3FF]">Let's discuss your project <ArrowUpRight className="h-4 w-4" /></Link></div></section>
    </div>
  );
}

const serviceDetails: Record<string, {
  eyebrow: string; headline: string; intro: string; problem: string; bestFor: string[];
  outcomes: string[]; timeline: { title: string; description: string; output: string }[];
  projects: { title: string; type: string; description: string; image: string }[];
  faqs: { q: string; a: string }[];
}> = {
  'website-development': {
    eyebrow: 'Digital presence & conversion experiences',
    headline: 'A website that makes your business feel impossible to ignore.',
    intro: 'We plan, design and develop polished websites that explain what you do, build trust and guide visitors toward the next step—whether that is an enquiry, booking or purchase.',
    problem: 'A confusing website can make a great business look ordinary. We bring structure, visual direction, responsive development and clear calls to action together in one cohesive experience.',
    bestFor: ['New businesses building their first serious online presence', 'Established brands ready for a redesign', 'Service businesses that need more qualified enquiries', 'Founders launching landing pages or product websites'],
    outcomes: ['Custom visual direction and page layouts', 'Responsive development for mobile, tablet and desktop', 'Clear navigation, page hierarchy and conversion paths', 'On-page SEO foundations and technical setup', 'Launch checks, handover and agreed post-launch support'],
    timeline: [
      { title: 'Discovery & content map', description: 'Understand the business, audience, competitors, goals and required pages.', output: 'Project brief + sitemap' },
      { title: 'Visual direction', description: 'Set the design language, page structure and key interface components.', output: 'Design direction + page concepts' },
      { title: 'Development', description: 'Build responsive pages, connect agreed integrations and add the approved content.', output: 'Working website preview' },
      { title: 'Review & refinement', description: 'Check layouts, links, forms, accessibility basics and mobile behaviour; apply agreed revisions.', output: 'Reviewed release candidate' },
      { title: 'Launch & handover', description: 'Prepare the production release and share the agreed access and handover notes.', output: 'Live website + handover' },
    ],
    projects: [
      { title: 'Business website experience', type: 'Brand website concept', description: 'A premium service-business layout with a clear value proposition, trust sections and enquiry journey.', image: '/images/services/website-development.svg' },
      { title: 'Conversion landing page', type: 'Campaign landing concept', description: 'A focused single-page experience designed around one offer, supporting proof and a direct action.', image: '/images/services/ugc-ad-creatives.svg' },
      { title: 'Product-led storefront', type: 'Digital product concept', description: 'A product-first layout with feature storytelling, product details and a simple path to conversion.', image: '/images/services/saas-development.svg' },
    ],
    faqs: [
      { q: 'Can you redesign my existing website?', a: 'Yes. We can review the current site, identify what should be retained or improved and plan a redesign around your goals.' },
      { q: 'Will the website work on mobile?', a: 'Responsive behaviour across mobile, tablet and desktop is part of the planned build and review process.' },
      { q: 'Can I request extra pages or features?', a: 'Yes. We will confirm the page list, integrations and additional requirements in the project scope before work begins.' },
    ],
  },
  'saas-development': {
    eyebrow: 'Product strategy, SaaS & custom web applications',
    headline: 'Turn your product idea into a working digital platform.',
    intro: 'From an MVP to a feature-rich web application, we help shape the product experience and build the workflows, interfaces and technical foundations behind it.',
    problem: 'A SaaS product is more than a dashboard. It needs a clear user journey, sensible data structure, reliable workflows and an interface that makes complex tasks feel manageable.',
    bestFor: ['Founders validating a SaaS idea or MVP', 'Businesses replacing manual processes with software', 'Teams that need customer portals or internal dashboards', 'Existing products that need new workflows or a UI refresh'],
    outcomes: ['Product discovery and MVP feature definition', 'User journeys, dashboard and application UI', 'Frontend and backend implementation within agreed scope', 'Database, authentication and API integrations', 'Testing, deployment preparation and handover'],
    timeline: [
      { title: 'Product discovery', description: 'Clarify the target users, core problem, business model and first release goals.', output: 'Product brief + MVP scope' },
      { title: 'UX & architecture', description: 'Map user flows, data entities, roles and the main application structure.', output: 'User flows + technical plan' },
      { title: 'Core build', description: 'Implement the agreed application modules, interfaces and integrations.', output: 'Functional staging build' },
      { title: 'QA & iteration', description: 'Test primary workflows, permissions, responsive layouts and key edge cases.', output: 'Tested release candidate' },
      { title: 'Release & next phase', description: 'Prepare deployment, handover and a prioritized roadmap for future iterations.', output: 'Launch + product roadmap' },
    ],
    projects: [
      { title: 'SaaS analytics workspace', type: 'Dashboard concept', description: 'A product dashboard concept with key metrics, clear navigation and actionable data views.', image: '/images/services/saas-development.svg' },
      { title: 'Customer portal', type: 'Web app concept', description: 'A self-service workspace concept for customer information, activity and task completion.', image: '/images/services/website-development.svg' },
      { title: 'Workflow automation app', type: 'Operations concept', description: 'A modular interface concept that turns repetitive manual steps into guided workflows.', image: '/images/services/meta-ads-management.svg' },
    ],
    faqs: [
      { q: 'Can you build an MVP first?', a: 'Yes. We can prioritize the smallest useful release, agree the essential workflows and keep later features in a separate roadmap.' },
      { q: 'Can you work with my existing code or database?', a: 'We can review an existing project and confirm the technical fit, access requirements and scope before proposing changes.' },
      { q: 'Do you provide ongoing development?', a: 'Further iterations and support can be discussed as a separate phase with a clear scope.' },
    ],
  },
  'ugc-ad-creatives': {
    eyebrow: 'Short-form creative strategy & production',
    headline: 'Creative that earns attention—and gives people a reason to care.',
    intro: 'We develop UGC-style ad concepts, hooks, scripts and short-form creative directions that make your product benefits clear across Reels, TikTok and paid social placements.',
    problem: 'When every ad says the same thing, audiences scroll past. A stronger creative system tests different angles, demonstrates the product and communicates the benefit quickly.',
    bestFor: ['E-commerce and direct-to-consumer brands', 'Apps and SaaS products that need clearer demos', 'Businesses testing new social ad angles', 'Brands that need a repeatable short-form content direction'],
    outcomes: ['Audience and product angle discovery', 'Hook ideas, scripts and creative briefs', 'UGC-style concepts and product demonstration direction', 'Vertical-first creative formats and variations', 'Review notes and a structured testing handoff'],
    timeline: [
      { title: 'Product & audience brief', description: 'Understand the offer, target audience, differentiators and campaign objective.', output: 'Creative brief' },
      { title: 'Angles & hooks', description: 'Develop creative territories, opening hooks and message directions.', output: 'Hook and concept shortlist' },
      { title: 'Script & storyboard', description: 'Shape the narrative, scenes, on-screen text and call to action.', output: 'Approved scripts / storyboard' },
      { title: 'Creative production', description: 'Produce or assemble the agreed creative assets and platform formats.', output: 'Draft creative set' },
      { title: 'Review & delivery', description: 'Refine approved variations and package files for the agreed placements.', output: 'Final creative handoff' },
    ],
    projects: [
      { title: 'Problem-to-solution reel', type: 'UGC concept', description: 'A relatable opening, quick product demonstration and concise benefit-led close.', image: '/images/services/ugc-ad-creatives.svg' },
      { title: 'Product feature explainer', type: 'Demo creative concept', description: 'A short visual walkthrough that makes a product feature easy to understand.', image: '/images/services/saas-development.svg' },
      { title: 'Offer-led campaign creative', type: 'Paid social concept', description: 'A direct-response creative direction built around a specific offer and next action.', image: '/images/services/meta-ads-management.svg' },
    ],
    faqs: [
      { q: 'Do you provide scripts and hooks?', a: 'Yes. Hooks, scripts and creative direction are part of the planned concept development.' },
      { q: 'Which platforms are supported?', a: 'Creative can be planned for vertical placements such as Instagram Reels, Facebook placements and TikTok, depending on the agreed brief.' },
      { q: 'Can you create multiple variations?', a: 'Yes. We can scope different hooks, angles and edits as a creative testing set.' },
    ],
  },
  'meta-ads-management': {
    eyebrow: 'Paid social strategy & campaign operations',
    headline: 'Make your Meta campaigns more structured, focused and testable.',
    intro: 'We help plan and manage Facebook and Instagram campaigns around your business objective, audience, offer and creative—then use performance signals to guide the next improvements.',
    problem: 'Launching ads without a clear structure makes it difficult to understand what is working. A thoughtful campaign plan connects the objective, audience, creative and measurement approach.',
    bestFor: ['Businesses starting paid social campaigns', 'Brands that need a clearer account structure', 'Advertisers testing new audiences and creative angles', 'Teams that want ongoing campaign review and optimization'],
    outcomes: ['Campaign and account structure review', 'Objective, audience and funnel planning', 'Creative testing and campaign setup recommendations', 'Tracking and measurement checks within agreed access', 'Ongoing review, insights and optimization actions'],
    timeline: [
      { title: 'Account & goal review', description: 'Review the business objective, offer, account setup and available tracking signals.', output: 'Account review + goal definition' },
      { title: 'Campaign strategy', description: 'Define campaign structure, audience approach, budget framework and creative needs.', output: 'Campaign plan' },
      { title: 'Build & launch preparation', description: 'Set up agreed campaigns, placements, tracking and creative variations.', output: 'Pre-launch checklist' },
      { title: 'Monitor & learn', description: 'Review delivery and early performance signals against the agreed objective.', output: 'Performance observations' },
      { title: 'Optimize & report', description: 'Recommend or apply agreed changes and summarize learnings for the next cycle.', output: 'Optimization notes + next tests' },
    ],
    projects: [
      { title: 'Campaign structure blueprint', type: 'Paid media concept', description: 'A structured view of campaign groups, audiences and creative test lanes.', image: '/images/services/meta-ads-management.svg' },
      { title: 'Creative testing matrix', type: 'Testing framework concept', description: 'A visual framework for comparing hooks, formats and message angles.', image: '/images/services/ugc-ad-creatives.svg' },
      { title: 'Performance overview', type: 'Reporting concept', description: 'A clean reporting interface that connects spend, delivery and useful next actions.', image: '/images/services/saas-development.svg' },
    ],
    faqs: [
      { q: 'Do you guarantee ad results?', a: 'No responsible provider can guarantee campaign outcomes. Results depend on the offer, audience, budget, creative, market and other factors.' },
      { q: 'Can you work with an existing ad account?', a: 'Yes. We can begin with an account and tracking review, subject to the access and permissions required.' },
      { q: 'Is ad spend included in your service fee?', a: 'Media spend is separate from service fees and is paid directly through your advertising account.' },
    ],
  },
  'seo-website-optimization': {
    eyebrow: 'Technical SEO, discoverability & website health',
    headline: 'Build a healthier website with a stronger foundation for search.',
    intro: 'We review the technical and on-page elements that help search engines understand your website and help visitors use it—then prioritize practical improvements.',
    problem: 'A website can look polished and still have crawl, indexing, metadata, performance or internal-link issues. We turn scattered technical findings into a clear improvement plan.',
    bestFor: ['Websites with indexing or crawl concerns', 'Businesses planning a redesign or migration', 'Sites with technical SEO warnings or broken links', 'Teams that want a prioritized website health roadmap'],
    outcomes: ['Technical SEO and indexability review', 'Titles, descriptions, headings and canonical checks', 'Sitemap, robots.txt and internal-link review', 'Performance and mobile usability recommendations', 'Prioritized findings and implementation guidance'],
    timeline: [
      { title: 'Baseline audit', description: 'Review the website structure, crawl access, indexation signals and technical health.', output: 'Baseline findings' },
      { title: 'Issue diagnosis', description: 'Validate priority issues and distinguish confirmed problems from warnings or unavailable checks.', output: 'Verified issue list' },
      { title: 'Optimization plan', description: 'Prioritize fixes by impact, effort and dependencies.', output: 'SEO action roadmap' },
      { title: 'Implementation support', description: 'Apply agreed technical and on-page improvements or guide your development team.', output: 'Updated pages / technical fixes' },
      { title: 'Recheck & handoff', description: 'Revisit completed work and document remaining opportunities.', output: 'Follow-up review' },
    ],
    projects: [
      { title: 'Technical SEO health review', type: 'Audit concept', description: 'A structured audit view that groups crawl, metadata and technical findings by priority.', image: '/images/services/seo-optimization.svg' },
      { title: 'Indexability improvement plan', type: 'SEO roadmap concept', description: 'A page-level planning view for canonical, robots and sitemap improvements.', image: '/images/services/website-development.svg' },
      { title: 'Performance opportunity map', type: 'Optimization concept', description: 'A prioritized view of mobile experience and performance improvement opportunities.', image: '/images/services/saas-development.svg' },
    ],
    faqs: [
      { q: 'Can you guarantee Google rankings?', a: 'No. Search rankings depend on many factors outside any provider’s control. We focus on technical quality, clarity and best-practice implementation.' },
      { q: 'Can you help with indexing problems?', a: 'Yes. We can investigate crawlability, indexability signals, canonical tags, robots rules and sitemap setup.' },
      { q: 'Do you provide an audit report?', a: 'The agreed scope can include a prioritized findings report and recommended implementation steps.' },
    ],
  },
};

export function ServiceDetailView({ slug }: { slug: string }) {
  const [managedService, setManagedService] = useState<any>(null);
  useEffect(() => {
    let active = true;
    fetch('/api/services?action=list').then(r => r.json()).then(data => {
      if (!active || !data?.success) return;
      setManagedService((data.items || []).find((item: any) => item.slug === slug) || null);
    }).catch(() => {});
    return () => { active = false; };
  }, [slug]);
  const baseService: any = services.find((item) => item.slug === slug);
  const service: any = managedService ? {
    ...(baseService || {}), ...managedService,
    image: managedService.image_url || baseService?.image || '/images/services/website-development.svg',
    short: managedService.short_description || baseService?.short || '',
    icon: baseService?.icon || Layers3,
    tags: Array.isArray(managedService.tags) ? managedService.tags : [],
    deliverables: Array.isArray(managedService.deliverables) ? managedService.deliverables : [],
  } : baseService;
  const baseDetail: any = serviceDetails[slug];
  const detail: any = baseDetail ? (managedService ? {
    ...baseDetail,
    intro: managedService.description || baseDetail.intro,
    outcomes: Array.isArray(managedService.deliverables) && managedService.deliverables.length ? managedService.deliverables : baseDetail.outcomes,
    projects: Array.isArray(managedService.projects) && managedService.projects.length ? managedService.projects.map((p: any) => ({
      title: p.title, type: p.project_type, description: p.description, image: p.image_url || managedService.image_url || '/images/services/website-development.svg'
    })) : baseDetail.projects,
  } : baseDetail) : (managedService ? {
    eyebrow: 'PRBSolver service',
    headline: managedService.short_description || managedService.title,
    intro: managedService.description || managedService.short_description,
    problem: managedService.description || managedService.short_description,
    bestFor: managedService.tags || [],
    outcomes: managedService.deliverables || [],
    timeline: [],
    projects: (managedService.projects || []).map((p: any) => ({ title:p.title, type:p.project_type, description:p.description, image:p.image_url || managedService.image_url || '/images/services/website-development.svg' })),
    faqs: [],
  } : undefined);
  if (!service || !detail) return <div className="mx-auto max-w-3xl py-20 text-center"><h1 className="text-3xl font-bold text-[#1E1035]">Service not found</h1><p className="mt-3 text-[#6D6582]">The service page may have moved or is not available.</p><Link href="/services" className="mt-6 inline-flex text-sm font-bold text-[#7C3AED]">View all services <ArrowRight className="ml-2 h-4 w-4" /></Link></div>;
  const Icon = service.icon;
  const serviceSchema = { '@type': 'Service', name: service.title, description: detail.intro, provider: { '@type': 'Organization', name: 'PRBSolver', url: 'https://www.prbsolver.com' } };
  const inquiryUrl = (intent: string) => `/contact?service=${encodeURIComponent(service.title)}&intent=${encodeURIComponent(intent)}`;
  return (
    <div className="w-full overflow-hidden bg-white">
      <SEOHelmet title={`${service.title} | PRBSolver Digital Agency`} description={detail.intro} canonicalPath={`/services/${service.slug}`} schema={serviceSchema} />
      <section className="relative isolate overflow-hidden bg-[#FAF9FE]">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_28%,rgba(196,181,253,.42),transparent_36%),radial-gradient(ellipse_at_8%_90%,rgba(221,214,254,.55),transparent_32%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[.9fr_1.1fr] lg:px-8 lg:py-20">
          <div>
            <Link href="/services" className="inline-flex items-center gap-2 text-xs font-bold text-[#7C3AED] hover:underline">← All PRBSolver services</Link>
            <p className="mt-8 text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">{detail.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.06] tracking-tight text-[#1E1035] sm:text-5xl lg:text-[3.7rem]">{service.title}</h1>
            <h2 className="mt-5 text-xl font-bold leading-snug text-[#4C356C] sm:text-2xl">{detail.headline}</h2>
            <p className="mt-5 text-sm leading-8 text-[#6D6582] sm:text-base">{detail.intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={inquiryUrl('Request a quote')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_rgba(124,58,237,.2)] transition hover:-translate-y-0.5 hover:bg-[#6D28D9]">Request a project quote <ArrowUpRight className="h-4 w-4" /></Link>
              <Link href={inquiryUrl('Ask a question')} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-5 py-3.5 text-sm font-bold text-[#4C356C] transition hover:border-[#7C3AED]">Ask a question <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <p className="mt-4 text-[11px] leading-5 text-[#8B849F]">Share your brief first. Scope, availability and pricing are confirmed before any order is accepted.</p>
          </div>
          <div className="relative [perspective:1200px]">
            <div className="absolute -inset-5 rounded-[36px] bg-[#C4B5FD]/35 blur-2xl" />
            <div className="relative overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_35px_90px_rgba(49,25,87,.2)] [transform:rotateY(-7deg)_rotateX(3deg)]">
              <img src={service.image} alt={`${service.title} 3D visual preview`} className="aspect-[1.48] w-full object-cover" />
              <div className="flex items-center justify-between border-t border-[#EDE9FE] px-5 py-4"><div><p className="text-[10px] font-extrabold uppercase tracking-widest text-[#7C3AED]">PRBSolver service studio</p><p className="mt-1 text-sm font-bold text-[#1E1035]">Strategy · Design · Delivery</p></div><span className="rounded-xl bg-[#F5F3FF] p-3 text-[#7C3AED]"><Icon className="h-5 w-5" /></span></div>
            </div>
            <div className="absolute -bottom-5 -left-4 rounded-2xl border border-white bg-white px-4 py-3 shadow-xl [transform:translateZ(70px)]"><p className="text-[9px] font-extrabold uppercase tracking-wider text-[#8B849F]">Your project</p><p className="mt-1 text-xs font-extrabold text-[#35204F]">Planned around your goals</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[.85fr_1.15fr] lg:px-8 lg:py-20">
        <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">The challenge we solve</p><h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#1E1035] sm:text-4xl">Good work deserves a better digital experience.</h2><p className="mt-5 text-sm leading-8 text-[#6D6582]">{detail.problem}</p></div>
        <div className="rounded-[26px] border border-[#EDE9FE] bg-[#FAF9FE] p-7 sm:p-9"><h3 className="text-lg font-extrabold text-[#1E1035]">This service is a strong fit if you are…</h3><ul className="mt-6 grid gap-4 sm:grid-cols-2">{detail.bestFor.map((item: string) => <li key={item} className="flex gap-3 text-sm leading-6 text-[#514963]"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#7C3AED]"><Check className="h-3.5 w-3.5" /></span>{item}</li>)}</ul></div>
      </section>

      <section className="bg-[#211236] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#C4B5FD]">What you get</p><h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">A clear scope. A considered result.</h2><p className="mt-4 text-sm leading-7 text-[#D4C9E5]">The exact deliverables are tailored to your brief and confirmed before work starts.</p></div><div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{detail.outcomes.map((item: string, i: number) => <div key={item} className="flex min-h-24 items-start gap-3 rounded-2xl border border-white/10 bg-white/[.06] p-5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED] text-xs font-black">{String(i + 1).padStart(2, '0')}</span><p className="text-sm leading-6 text-[#F0EAF8]">{item}</p></div>)}</div></div>
      </section>

      <section id="project-showcase" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">Project showcase</p><h2 className="mt-4 text-3xl font-extrabold text-[#1E1035] sm:text-4xl">Visual directions for projects like yours.</h2><p className="mt-4 text-sm leading-7 text-[#6D6582]">These are PRBSolver concept explorations to demonstrate possible creative directions—not claimed client commissions or completed case studies.</p></div><span className="w-fit rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-4 py-2 text-[10px] font-extrabold uppercase tracking-wider text-[#6D28D9]">Concept portfolio</span></div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">{detail.projects.map((project: any, i: number) => <article key={project.title} className="group overflow-hidden rounded-[24px] border border-[#EDE9FE] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(55,35,90,.12)]"><div className="relative overflow-hidden bg-[#F5F3FF]"><img src={project.image} alt={project.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" /><span className="absolute bottom-4 left-4 rounded-full border border-white/80 bg-white/90 px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#6D28D9]">Concept {String(i + 1).padStart(2, '0')}</span></div><div className="p-6"><p className="text-[10px] font-extrabold uppercase tracking-widest text-[#7C3AED]">{project.type}</p><h3 className="mt-2 text-lg font-extrabold text-[#1E1035]">{project.title}</h3><p className="mt-3 text-sm leading-7 text-[#6D6582]">{project.description}</p></div></article>)}</div>
      </section>

      <section className="border-y border-[#EDE9FE] bg-[#FAF9FE] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">Project timeline</p><h2 className="mt-4 text-3xl font-extrabold text-[#1E1035] sm:text-4xl">A clear journey from brief to delivery.</h2><p className="mt-4 text-sm leading-7 text-[#6D6582]">Each stage has a purpose and a tangible checkpoint. Final timing depends on the approved scope, feedback and required integrations.</p></div><div className="relative mt-12">{detail.timeline.map((step: any, i: number) => <div key={step.title} className="relative grid grid-cols-[48px_1fr] gap-5 pb-9 last:pb-0 sm:grid-cols-[64px_1fr] sm:gap-7"><div className="relative flex justify-center"><span className="z-10 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D9CCF1] bg-white text-xs font-black text-[#7C3AED] shadow-sm">{String(i + 1).padStart(2, '0')}</span>{i !== detail.timeline.length - 1 && <span className="absolute bottom-[-4px] top-11 w-px bg-[#C8B6E8]" />}</div><div className="rounded-[20px] border border-[#E8E1F4] bg-white p-5 sm:p-6"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><h3 className="text-base font-extrabold text-[#1E1035] sm:text-lg">{step.title}</h3><span className="w-fit rounded-full bg-[#F5F3FF] px-3 py-1 text-[10px] font-bold text-[#6D28D9]">Milestone {String(i + 1).padStart(2, '0')}</span></div><p className="mt-3 text-sm leading-7 text-[#6D6582]">{step.description}</p><p className="mt-4 flex items-center gap-2 text-xs font-extrabold text-[#4C356C]"><Check className="h-4 w-4 text-[#7C3AED]" /> Output: {step.output}</p></div></div>)}</div></div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_.85fr] lg:px-8 lg:py-20">
        <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#7C3AED]">Frequently asked</p><h2 className="mt-4 text-3xl font-extrabold text-[#1E1035] sm:text-4xl">Before you start.</h2><div className="mt-7 divide-y divide-[#EDE9FE] border-y border-[#EDE9FE]">{detail.faqs.map((item: any) => <details key={item.q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#1E1035]">{item.q}<span className="text-xl text-[#7C3AED] transition group-open:rotate-45">+</span></summary><p className="mt-3 pr-6 text-sm leading-7 text-[#6D6582]">{item.a}</p></details>)}</div></div>
        <aside className="relative h-fit overflow-hidden rounded-[26px] bg-[#251342] p-7 text-white shadow-[0_24px_60px_rgba(37,19,66,.18)] sm:p-9"><div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#7C3AED]/30 blur-3xl" /><div className="relative"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#C4B5FD]">Let's plan your project</p><h3 className="mt-4 text-2xl font-extrabold leading-tight sm:text-3xl">Have a question or ready to get started?</h3><p className="mt-4 text-sm leading-7 text-[#D7CBE8]">Tell us what you need. Ask a question, share your requirements or request a tailored quote. We will review the brief before confirming scope and next steps.</p><div className="mt-7 grid gap-3"><Link href={inquiryUrl('Ask a question')} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-5 py-3.5 text-sm font-bold text-white hover:bg-white/10">Ask about this service <ArrowRight className="h-4 w-4" /></Link><Link href={inquiryUrl('Request a quote')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-extrabold text-[#4C1D95] hover:bg-[#F5F3FF]">Request a quote / order <ArrowUpRight className="h-4 w-4" /></Link></div><p className="mt-4 text-[10px] leading-5 text-[#C7B8DB]">No payment is taken on this page. Your request starts a project discussion; final scope, timeline and pricing are agreed separately.</p></div></aside>
      </section>
    </div>
  );
}
