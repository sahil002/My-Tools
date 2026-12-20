import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Code2, Megaphone, MonitorSmartphone, Search, Video, Workflow, Layers3, Send, Check, Sparkles, AlertCircle, Target, MessageSquare, ShieldCheck, Rocket, Palette, TrendingUp } from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import { SEOHelmet } from '../components/SEOHelmet';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { submitToolRequest } from '../services/toolRequestsService';

type Service = {
  slug: string; title: string; short: string; description: string; icon: React.ElementType;
  deliverables: string[]; outcomes: string[]; timeline: string; fit: string;
};
const services: Service[] = [
  { slug: 'website-development', title: 'Website Development', short: 'Fast, responsive websites built around your business goals.', description: 'From a focused landing page to a complete business website, we plan and build a polished web experience that is easy to use, maintain and grow.', icon: MonitorSmartphone, deliverables: ['Business and company websites', 'Landing pages and lead-generation pages', 'E-commerce storefronts', 'Responsive layouts and performance foundations', 'Content structure and on-page SEO basics'], outcomes: ['A clear, credible online presence', 'A mobile-friendly customer journey', 'A website structured for future growth'], timeline: 'Scoped after requirements review', fit: 'Businesses, founders and teams that need a professional web presence.' },
  { slug: 'saas-development', title: 'SaaS Development', short: 'Turn a product idea into a practical, scalable software platform.', description: 'We help shape and build web-based software, from the first usable release to a more capable product with dashboards, roles and workflows.', icon: Workflow, deliverables: ['Product discovery and feature planning', 'SaaS MVPs and custom web applications', 'User dashboards and admin panels', 'Authentication and role-based access', 'Database and API integration'], outcomes: ['A focused first release', 'Maintainable product foundations', 'A roadmap for future iterations'], timeline: 'Milestones agreed after discovery', fit: 'Startups, founders and businesses building internal or customer-facing software.' },
  { slug: 'ugc-ad-creatives', title: 'UGC Ad Creatives', short: 'Short-form creative concepts designed for social-first campaigns.', description: 'Develop scroll-stopping creative concepts and edited short-form assets for product and service campaigns, with clear hooks and calls to action.', icon: Video, deliverables: ['Creative angles and hooks', 'Short-form video ad editing', 'Captions, overlays and calls to action', 'Platform-ready aspect ratios and exports', 'Creative variations for testing'], outcomes: ['A consistent creative direction', 'Campaign-ready social assets', 'More structured creative testing'], timeline: 'Agreed per creative batch', fit: 'Brands and online sellers that need fresh social ad creative.' },
  { slug: 'meta-ads-management', title: 'Meta Ads Management', short: 'Structured Facebook and Instagram campaigns with measurable goals.', description: 'Plan, launch and improve Meta advertising campaigns around a defined objective, audience, budget and creative testing approach.', icon: Megaphone, deliverables: ['Campaign and account review', 'Campaign structure and setup', 'Audience and placement planning', 'Creative testing recommendations', 'Performance monitoring and reporting'], outcomes: ['Clear campaign objectives and structure', 'More disciplined testing decisions', 'Actionable performance reporting'], timeline: 'Monthly or project-based scope', fit: 'Businesses ready to invest in paid social and track campaign outcomes.' },
  { slug: 'seo-optimization', title: 'SEO & Website Optimization', short: 'Technical improvements that help search engines and visitors.', description: 'Identify and prioritize technical SEO, indexability, content structure and website performance improvements using practical audits and implementation support.', icon: Search, deliverables: ['Technical SEO and indexability review', 'Metadata and heading structure review', 'Sitemap and robots.txt checks', 'Broken link and redirect review', 'Prioritized implementation recommendations'], outcomes: ['A clearer technical SEO baseline', 'Issues prioritized by impact', 'A practical improvement plan'], timeline: 'Audit or ongoing optimization scope', fit: 'Website owners who want to improve technical quality and organic visibility.' },
  { slug: 'automation-integrations', title: 'Automation & Integrations', short: 'Connect tools and simplify repetitive business workflows.', description: 'Reduce manual work by connecting the systems your team already uses and building focused workflow automation.', icon: Layers3, deliverables: ['Workflow and process review', 'API and third-party integrations', 'Form and notification automation', 'Data handoff and reporting workflows', 'Documentation and handover'], outcomes: ['Less repetitive manual work', 'More consistent information flow', 'Documented workflows your team can maintain'], timeline: 'Scoped around systems and complexity', fit: 'Small teams and businesses looking to streamline operations.' },
];
const process = [
  { n: '01', title: 'Discovery', text: 'We understand your goals, audience, requirements and constraints.' },
  { n: '02', title: 'Proposal', text: 'You receive a clear scope, deliverables, timeline and project estimate.' },
  { n: '03', title: 'Build & review', text: 'We work in milestones and share progress for your feedback.' },
  { n: '04', title: 'Launch & handover', text: 'We complete agreed checks, launch and provide the handover.' },
];

function ServiceInquiry({ selectedService }: { selectedService: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [service, setService] = useState(selectedService || 'Not sure yet');
  const [state, setState] = useState<'idle'|'sending'|'success'|'error'>('idle');
  const [error, setError] = useState('');
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    if (!name.trim() || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.trim()) || details.trim().length < 20) {
      setError('Please enter your name, a valid email and at least 20 characters about your project.'); return;
    }
    setState('sending');
    try {
      // Reuse PRBSolver's existing request pipeline so inquiries are saved locally
      // immediately and synchronized to the existing admin Requests inbox.
      submitToolRequest({
        toolName: `[Service Inquiry] ${service}`,
        category: 'Digital Services',
        description: details.trim(),
        useCase: 'Agency project inquiry submitted from the Services pages.',
        requesterName: name.trim(),
        requesterEmail: email.trim(),
      });
      setState('success');
    } catch (e) { setState('error'); setError(e instanceof Error ? e.message : 'Unable to save your inquiry.'); }
  };
  return <section id="service-inquiry" className="rounded-3xl border border-[#DDD6FE] bg-white p-6 sm:p-9 shadow-[0_8px_28px_rgba(30,16,53,0.04)]">
    <div className="max-w-2xl mb-6"><span className="text-xs font-bold uppercase tracking-[0.16em] text-[#7C3AED]">Start a project</span><h2 className="mt-2 text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-[#1E1035]">Tell us what you’re planning.</h2><p className="mt-2 text-sm leading-6 text-[#6D6582]">Share a little about your goals. We’ll use the details to understand the scope before discussing timelines or pricing.</p></div>
    {state === 'success' ? <div role="status" className="rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-6 text-center"><CheckCircle2 className="mx-auto h-8 w-8 text-green-600"/><h3 className="mt-3 font-bold text-[#1E1035]">Inquiry sent</h3><p className="mt-1 text-sm text-[#6D6582]">Thanks for sharing your project. We’ll review the details.</p></div> :
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <label className="text-xs font-semibold text-[#1E1035]">Your name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/10" placeholder="Name"/></label>
      <label className="text-xs font-semibold text-[#1E1035]">Work email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/10" placeholder="you@company.com"/></label>
      <label className="sm:col-span-2 text-xs font-semibold text-[#1E1035]">Service you’re interested in<select value={service} onChange={e=>setService(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#7C3AED]">{services.map(s=><option key={s.slug} value={s.title}>{s.title}</option>)}<option value="Not sure yet">Not sure yet</option></select></label>
      <label className="sm:col-span-2 text-xs font-semibold text-[#1E1035]">Project details<textarea required rows={5} value={details} onChange={e=>setDetails(e.target.value)} className="mt-1.5 w-full resize-y rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/10" placeholder="What are you trying to build or achieve? Include any useful requirements, links or target dates."/></label>
      {error && <p role="alert" className="sm:col-span-2 flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700"><AlertCircle className="h-4 w-4 shrink-0"/>{error}</p>}
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3"><button disabled={state==='sending'} className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-60"><Send className="h-4 w-4"/>{state==='sending'?'Sending inquiry':'Send project inquiry'}</button><span className="text-[11px] text-[#8B849F]">No commitment. Scope and pricing are discussed after review.</span></div>
    </form>}
  </section>;
}

function ServicesDirectoryLanding() {
  const capabilities = [
    { icon: MonitorSmartphone, n: '01', title: 'Website Development', text: 'Professional business websites, landing pages and online stores built for clarity, speed and mobile users.', slug: 'website-development', tags: ['Business websites', 'Landing pages', 'E-commerce'] },
    { icon: Workflow, n: '02', title: 'SaaS Development', text: 'Custom SaaS platforms and web applications with useful workflows, dashboards and room to grow.', slug: 'saas-development', tags: ['SaaS MVPs', 'Web apps', 'Admin panels'] },
    { icon: Video, n: '03', title: 'UGC Ad Creatives', text: 'Short-form creative concepts and video edits that give your product campaigns a clear message.', slug: 'ugc-ad-creatives', tags: ['Creative concepts', 'Short-form video', 'Ad variations'] },
    { icon: Megaphone, n: '04', title: 'Meta Ads Management', text: 'Facebook and Instagram campaign planning, setup and optimization around defined objectives.', slug: 'meta-ads-management', tags: ['Campaign setup', 'Audience planning', 'Testing'] },
    { icon: Search, n: '05', title: 'SEO & Website Optimization', text: 'Technical SEO reviews and practical improvements for a healthier, more discoverable website.', slug: 'seo-optimization', tags: ['Technical SEO', 'Indexability', 'Site health'] },
    { icon: Layers3, n: '06', title: 'Automation & Integrations', text: 'Connect the tools you use and simplify repetitive workflows with focused automation.', slug: 'automation-integrations', tags: ['API integrations', 'Workflows', 'Notifications'] },
  ];
  const values = [
    { icon: Target, title: 'Purpose before pixels', text: 'We begin with your goals, audience and real requirements—not a one-size-fits-all template.' },
    { icon: MessageSquare, title: 'Clear communication', text: 'Know what is being delivered, what happens next and where your project stands.' },
    { icon: ShieldCheck, title: 'Built to move forward', text: 'Practical foundations, thoughtful implementation and a useful project handover.' },
  ];
  return <>
    <section className="relative isolate overflow-hidden rounded-[30px] border border-[#DDD6FE] bg-[#F5F3FF]">
      <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border border-[#DDD6FE] opacity-70"/>
      <div className="pointer-events-none absolute right-24 -bottom-44 h-96 w-96 rounded-full border border-[#DDD6FE] opacity-50"/>
      <div className="relative grid items-center gap-9 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.05fr_.95fr] lg:gap-10 lg:px-14 lg:py-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.15em] text-[#6D28D9]"><Sparkles className="h-3.5 w-3.5"/> PRBSolver Digital Services</span>
          <h1 className="mt-6 max-w-2xl text-[2.45rem] font-heading font-extrabold leading-[1.08] tracking-[-.04em] text-[#1E1035] sm:text-5xl lg:text-[3.65rem]">Your next big idea deserves a <span className="text-[#7C3AED]">better digital execution.</span></h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-[#625A78] sm:text-base">From your first website to a custom SaaS product or a smarter growth campaign, we bring strategy, design and development together to move your business forward.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#service-inquiry" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(124,58,237,0.18)] transition-all hover:-translate-y-0.5 hover:bg-[#6D28D9]">Let's discuss your project <ArrowUpRight className="h-4 w-4"/></a>
            <a href="#our-services" className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8CEF8] bg-white px-5 py-3.5 text-sm font-bold text-[#35264F] transition-colors hover:border-[#A78BFA]">Explore services <ArrowRight className="h-4 w-4"/></a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#625A78]"><span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-[#7C3AED]"/> Clear scope</span><span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-[#7C3AED]"/> Milestone-based work</span><span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-[#7C3AED]"/> Practical handover</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="absolute -left-3 top-10 z-10 hidden rounded-xl border border-[#DDD6FE] bg-white px-3.5 py-2.5 shadow-[0_8px_24px_rgba(30,16,53,0.08)] sm:block"><p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#8B849F]">Our approach</p><p className="mt-0.5 text-xs font-bold text-[#1E1035]">Thoughtful by design</p></div>
          <div className="overflow-hidden rounded-[24px] bg-[#21133A] p-5 text-white shadow-[0_24px_55px_rgba(30,16,53,0.18)] sm:p-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#C4B5FD]">The digital journey</p><p className="mt-1 text-lg font-bold tracking-tight">From idea to impact</p></div><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#C4B5FD]"><Rocket className="h-5 w-5"/></div></div>
            <div className="mt-6 space-y-3">{process.map(step=><div key={step.n} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[.055] p-3.5 transition-colors hover:bg-white/[.09]"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A78BFA]/40 bg-[#382456] font-mono text-[10px] font-bold text-[#DDD6FE]">{step.n}</span><div><p className="text-sm font-bold text-white">{step.title}</p><p className="mt-1 text-[11px] leading-5 text-[#C5BDD4]">{step.text}</p></div><ArrowUpRight className="ml-auto mt-1 h-4 w-4 shrink-0 text-[#A78BFA]"/></div>)}</div>
            <div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full border border-white/10 bg-white/[.06] px-3 py-1.5 text-[10px] font-medium text-[#E5DDF5]">Web & SaaS</span><span className="rounded-full border border-white/10 bg-white/[.06] px-3 py-1.5 text-[10px] font-medium text-[#E5DDF5]">Creative & Ads</span><span className="rounded-full border border-white/10 bg-white/[.06] px-3 py-1.5 text-[10px] font-medium text-[#E5DDF5]">SEO & Automation</span></div>
          </div>
          <div className="absolute -bottom-4 -right-2 hidden items-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-4 py-3 shadow-[0_8px_24px_rgba(30,16,53,0.08)] sm:flex"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#7C3AED]"><CheckCircle2 className="h-4 w-4"/></span><div><p className="text-[10px] font-bold text-[#1E1035]">One connected team</p><p className="text-[9px] text-[#8B849F]">Strategy · Build · Growth</p></div></div>
        </div>
      </div>
    </section>

    <section className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EDE9FE] bg-white p-4 sm:grid-cols-4 sm:p-5">{[{icon:Code2,label:'Digital development'},{icon:Palette,label:'Creative direction'},{icon:TrendingUp,label:'Growth marketing'},{icon:Workflow,label:'Connected workflows'}].map(item=>{const Icon=item.icon;return <div key={item.label} className="flex items-center gap-2.5 px-2 py-2 sm:justify-center"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]"><Icon className="h-4 w-4"/></span><span className="text-xs font-semibold text-[#4F4863]">{item.label}</span></div>})}</section>

    <section id="our-services" className="scroll-mt-24">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#7C3AED]">What we can do for you</p><h2 className="mt-2 max-w-2xl text-2xl font-extrabold tracking-tight text-[#1E1035] sm:text-3xl">Digital services for every stage of your business</h2></div><p className="max-w-md text-sm leading-6 text-[#6D6582]">Choose one focused service or bring multiple needs together under one project.</p></div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{capabilities.map(item=>{const Icon=item.icon;return <article key={item.slug} className="group flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-[#EDE9FE] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C4B5FD] hover:shadow-[0_16px_36px_rgba(30,16,53,0.07)] sm:p-6">
        <div className="flex items-center justify-between"><span className="text-[10px] font-bold tracking-[.16em] text-[#9D95B3]">{item.n} / SERVICE</span><span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED] transition-transform duration-300 group-hover:scale-110"><Icon className="h-5 w-5"/></span></div>
        <h3 className="mt-5 text-lg font-bold leading-snug text-[#1E1035]">{item.title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-[#6D6582]">{item.text}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">{item.tags.map(tag=><span key={tag} className="rounded-md bg-[#FAF9FE] px-2 py-1 text-[10px] font-medium text-[#6D6582]">{tag}</span>)}</div>
        <Link href={'/services/' + item.slug} className="mt-5 inline-flex items-center gap-2 border-t border-[#F0ECFA] pt-4 text-sm font-bold text-[#7C3AED]">Explore service <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1"/></Link>
      </article>})}</div>
    </section>

    <section className="overflow-hidden rounded-[26px] border border-[#DDD6FE] bg-white"><div className="grid lg:grid-cols-[.85fr_1.15fr]">
      <div className="bg-[#F5F3FF] p-6 sm:p-9"><p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#7C3AED]">Why PRBSolver</p><h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[#1E1035] sm:text-3xl">Good work starts with understanding what matters.</h2><p className="mt-4 text-sm leading-6 text-[#6D6582]">You do not need a complicated process. You need the right solution, a team that communicates and work that supports your next step.</p><a href="#service-inquiry" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#7C3AED]">Talk through your idea <ArrowUpRight className="h-4 w-4"/></a></div>
      <div className="grid gap-0 sm:grid-cols-3">{values.map(item=>{const Icon=item.icon;return <div key={item.title} className="border-t border-[#EDE9FE] p-6 sm:border-l sm:border-t-0 sm:p-7"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]"><Icon className="h-5 w-5"/></span><h3 className="mt-5 text-base font-bold text-[#1E1035]">{item.title}</h3><p className="mt-2 text-xs leading-6 text-[#6D6582]">{item.text}</p></div>})}</div>
    </div></section>

    <section><div className="mb-7 max-w-2xl"><p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#7C3AED]">A clear process</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E1035] sm:text-3xl">A straightforward path from brief to launch</h2><p className="mt-3 text-sm leading-6 text-[#6D6582]">Every project is different, but the way we work stays transparent and collaborative.</p></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{process.map((step,index)=><div key={step.n} className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><span className="font-mono text-xs font-bold text-[#7C3AED]">{step.n}</span>{index<3&&<ArrowRight className="hidden h-4 w-4 text-[#C4B5FD] lg:block"/>}</div><h3 className="mt-5 font-bold text-[#1E1035]">{step.title}</h3><p className="mt-2 text-xs leading-6 text-[#6D6582]">{step.text}</p></div>)}</div>
    </section>

    <section className="rounded-[26px] bg-[#21133A] px-6 py-8 text-white sm:px-9 sm:py-10"><div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div className="max-w-2xl"><p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#C4B5FD]">Have a project in mind?</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Let's turn your next idea into something real.</h2><p className="mt-2 text-sm leading-6 text-[#D2C9E2]">Tell us what you are planning. We will review your requirements and help define a sensible next step.</p></div><a href="#service-inquiry" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-[#4C1D95] transition-colors hover:bg-[#F5F3FF]">Start a conversation <ArrowUpRight className="h-4 w-4"/></a></div></section>
    <ServiceInquiry selectedService=""/>
    <section className="flex flex-col gap-3 rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><p className="text-sm font-bold text-[#1E1035]">Looking for ready-to-use digital products?</p><p className="mt-1 text-xs leading-5 text-[#6D6582]">Explore PRBSolver's free calculators, online tools and growing SaaS products.</p></div><Link href="/tools" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#7C3AED]">Browse products <ArrowRight className="h-4 w-4"/></Link></section>
  </>;
}

export function ServicesView({ serviceSlug }: { serviceSlug?: string }) {
  const { currentPath } = useRouter();
  const [activeServiceIndex, setActiveServiceIndex] = useState(0);
  const activeService = services[activeServiceIndex] ?? services[0];
  const selected = services.find(s => s.slug === serviceSlug);
  if (serviceSlug && !selected) return <div className="mx-auto max-w-3xl py-20 text-center"><h1 className="text-2xl font-bold text-[#1E1035]">Service not found</h1><Link href="/services" className="mt-4 inline-flex text-[#7C3AED]">Explore services <ArrowRight className="ml-2 h-4 w-4"/></Link></div>;
  if (!selected) return <div className="mx-auto max-w-7xl space-y-10 py-1 sm:space-y-14">
    <SEOHelmet title="Digital Services & Development Agency | PRBSolver" description="Web development, SaaS products, UGC ad creatives, Meta Ads, SEO optimization and workflow automation for growing businesses." canonicalPath={currentPath} breadcrumbs={[{label:'Home',path:'/'},{label:'Services',path:'/services'}]}/>
    <Breadcrumbs items={[{label:'Services',path:'/services'}]}/>
    <ServicesDirectoryLanding/>
  </div>;
  const isDetail = Boolean(selected);
  const title = selected ? `${selected.title} Services` : 'Digital Services for Your Next Move';
  const description = selected ? selected.description : 'From business websites and SaaS products to creative campaigns and technical SEO, get practical digital support from one team.';
  return <div className="mx-auto max-w-7xl space-y-10 sm:space-y-14">
    <SEOHelmet title={selected ? `${selected.title} | PRBSolver Services` : 'Digital Services & Development Agency | PRBSolver'} description={description} canonicalPath={currentPath} breadcrumbs={[{label:'Home',path:'/'},{label:'Services',path:'/services'},...(selected?[{label:selected.title,path:`/services/${selected.slug}`}]:[])]}/>
    <Breadcrumbs items={[{label:'Services',path:'/services'},...(selected?[{label:selected.title,path:`/services/${selected.slug}`}]:[])]}/>
    <section className="relative overflow-hidden rounded-[28px] border border-[#DDD6FE] bg-white">
      <div className="grid lg:grid-cols-[1.12fr_.88fr]">
        <div className="relative z-10 p-7 sm:p-10 lg:p-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#7C3AED]"><Sparkles className="h-3.5 w-3.5"/> PRBSolver Digital Services</span>
          <h1 className="mt-5 max-w-2xl text-3xl sm:text-4xl lg:text-[3.25rem] font-heading font-extrabold leading-[1.1] tracking-tight text-[#1E1035]">{selected ? selected.title : <>Build better digital experiences.<span className="text-[#7C3AED]"> Grow with confidence.</span></>}</h1>
          <p className="mt-5 max-w-xl text-sm sm:text-base leading-7 text-[#6D6582]">{selected ? selected.description : 'We design, build and improve digital products and marketing experiences for businesses that want practical solutions, clear communication and room to grow.'}</p>
          <div className="mt-7 flex flex-wrap gap-3"><a href="#service-inquiry" className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-bold text-white hover:bg-[#6D28D9]">Discuss your project <ArrowUpRight className="h-4 w-4"/></a>{!selected && <Link href="/tools" className="inline-flex items-center gap-2 rounded-xl border border-[#EDE9FE] px-5 py-3 text-sm font-semibold text-[#1E1035] hover:border-[#DDD6FE]">Explore our products <ArrowRight className="h-4 w-4"/></Link>}</div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#6D6582]"><span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-green-600"/> Clear project scope</span><span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-green-600"/> Milestone-based delivery</span><span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-green-600"/> Practical handover</span></div>
        </div>
        <div className="relative min-h-[320px] lg:min-h-full overflow-hidden bg-[#F5F3FF] p-5 sm:p-8 flex items-center">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-[#DDD6FE] opacity-70"/>
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full border border-[#DDD6FE] opacity-70"/>
          <div className="relative w-full rounded-2xl border border-[#DDD6FE] bg-white p-5 sm:p-6 shadow-[0_12px_36px_rgba(30,16,53,0.06)]">
            <div className="flex items-center justify-between border-b border-[#EDE9FE] pb-4">
              <div><p className="text-[10px] uppercase tracking-[.18em] text-[#8B849F] font-bold">Explore our capabilities</p><p className="mt-1 font-bold text-[#1E1035]">One team. Practical expertise.</p></div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]"><Code2 className="h-5 w-5"/></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {services.map((item,index)=>{const ItemIcon=item.icon;return <button key={item.slug} type="button" onClick={()=>setActiveServiceIndex(index)} aria-pressed={activeServiceIndex===index} className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all duration-200 ${activeServiceIndex===index?'border-[#7C3AED] bg-[#F5F3FF] text-[#5B21B6] shadow-sm':'border-[#EDE9FE] bg-white text-[#6D6582] hover:border-[#C4B5FD] hover:bg-[#FAF9FE]'}`}><ItemIcon className="h-4 w-4 shrink-0"/><span>{item.title}</span></button>})}
            </div>
            <div className="mt-4 rounded-xl border border-[#EDE9FE] bg-[#FAF9FE] p-4 transition-all duration-300" aria-live="polite">
              <div className="flex items-center justify-between gap-3"><p className="text-sm font-bold text-[#1E1035]">{activeService.title}</p><span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#7C3AED] border border-[#DDD6FE]">Service {String(activeServiceIndex+1).padStart(2,'0')}</span></div>
              <p className="mt-2 text-xs leading-5 text-[#6D6582]">{activeService.short}</p>
              <div className="mt-3 flex flex-wrap gap-2">{activeService.deliverables.slice(0,2).map(item=><span key={item} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[10px] font-medium text-[#4F4863] border border-[#EDE9FE]"><Check className="h-3 w-3 text-[#7C3AED]"/>{item}</span>)}</div>
            </div>
            <p className="mt-3 text-[10px] text-[#8B849F]">Select a capability to preview what we can help you deliver.</p>
          </div>
        </div>
      </div>
    </section>
    {!selected && <section className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EDE9FE] bg-white p-4 sm:grid-cols-4 sm:p-5">
      {[{value:'06',label:'Service areas'},{value:'01',label:'Connected team'},{value:'04',label:'Clear delivery stages'},{value:'100%',label:'Focused on your goals'}].map(item=><div key={item.label} className="px-2 py-2 text-center sm:border-r sm:border-[#EDE9FE] last:border-0"><p className="text-2xl font-extrabold tracking-tight text-[#7C3AED]">{item.value}</p><p className="mt-1 text-[11px] font-medium text-[#6D6582]">{item.label}</p></div>)}
    </section>}
    {selected ? <section className="grid gap-5 lg:grid-cols-[1fr_1fr]"><div className="rounded-2xl border border-[#EDE9FE] bg-white p-6 sm:p-8"><h2 className="text-xl font-bold text-[#1E1035]">What’s included</h2><ul className="mt-5 space-y-3">{selected.deliverables.map(x=><li key={x} className="flex gap-2.5 text-sm text-[#4F4863]"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#7C3AED] mt-0.5"/>{x}</li>)}</ul></div><div className="rounded-2xl border border-[#EDE9FE] bg-white p-6 sm:p-8"><h2 className="text-xl font-bold text-[#1E1035]">What we work towards</h2><ul className="mt-5 space-y-3">{selected.outcomes.map(x=><li key={x} className="flex gap-2.5 text-sm text-[#4F4863]"><CheckCircle2 className="h-4 w-4 shrink-0 text-green-600 mt-0.5"/>{x}</li>)}</ul><div className="mt-6 border-t border-[#EDE9FE] pt-5"><p className="text-xs font-bold text-[#1E1035]">Typical engagement</p><p className="mt-1 text-sm text-[#6D6582]">{selected.timeline}</p><p className="mt-4 text-xs font-bold text-[#1E1035]">Who it’s for</p><p className="mt-1 text-sm text-[#6D6582]">{selected.fit}</p></div></div></section> :
    <section><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#7C3AED]">What we do</p><h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E1035]">Services built around real business needs</h2></div><p className="max-w-md text-sm leading-6 text-[#6D6582]">Choose a service to explore its scope, or tell us about a combined project.</p></div><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{services.map(s=>{const Icon=s.icon;return <article key={s.slug} className="group relative overflow-hidden rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#C4B5FD] hover:shadow-[0_14px_34px_rgba(30,16,53,0.07)]"><div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED] transition-transform duration-300 group-hover:scale-110"><Icon className="h-5 w-5"/></div><h3 className="mt-4 text-lg font-bold text-[#1E1035]">{s.title}</h3><p className="mt-2 min-h-[52px] text-sm leading-6 text-[#6D6582]">{s.short}</p><Link href={`/services/${s.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#7C3AED]">Explore service <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1"/></Link></article>})}</div></section>}
    <section className="grid gap-5 md:grid-cols-4">{process.map(p=><div key={p.n} className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><span className="font-mono text-xs font-bold text-[#7C3AED]">{p.n}</span><h3 className="mt-3 font-bold text-[#1E1035]">{p.title}</h3><p className="mt-2 text-xs leading-5 text-[#6D6582]">{p.text}</p></div>)}</section>
    <ServiceInquiry selectedService={selected?.title || ''}/>
    <section className="rounded-2xl border border-[#DDD6FE] bg-[#F5F3FF] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><div><h2 className="text-lg font-bold text-[#1E1035]">Looking for ready-to-use solutions?</h2><p className="mt-1 text-sm text-[#6D6582]">Explore PRBSolver’s free calculators, online tools and growing SaaS products.</p></div><Link href="/tools" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white border border-[#DDD6FE] px-4 py-3 text-sm font-bold text-[#7C3AED]">Browse products <ArrowRight className="h-4 w-4"/></Link></section>
  </div>;
}
