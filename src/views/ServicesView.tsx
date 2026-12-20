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
    { icon: MonitorSmartphone, n: '01', title: 'Website Development', text: 'High-quality business websites and landing pages that make your brand clear, credible and easy to choose.', slug: 'website-development', tags: ['Business websites', 'Landing pages', 'E-commerce'] },
    { icon: Workflow, n: '02', title: 'SaaS & Web Applications', text: 'Useful digital products, customer portals and internal platforms shaped around real workflows.', slug: 'saas-development', tags: ['SaaS products', 'Web apps', 'Dashboards'] },
    { icon: Video, n: '03', title: 'UGC Ad Creatives', text: 'Short-form creative concepts and edited assets built to communicate your offer in the social feed.', slug: 'ugc-ad-creatives', tags: ['Creative strategy', 'Short-form video', 'Ad variations'] },
    { icon: Megaphone, n: '04', title: 'Meta Ads Management', text: 'Thoughtful campaign setup and ongoing testing for Facebook and Instagram advertising.', slug: 'meta-ads-management', tags: ['Campaign setup', 'Audience planning', 'Optimization'] },
    { icon: Search, n: '05', title: 'SEO & Optimization', text: 'Technical SEO reviews and practical site improvements that strengthen your search foundations.', slug: 'seo-optimization', tags: ['Technical SEO', 'Indexability', 'Site health'] },
    { icon: Layers3, n: '06', title: 'Automation & Integrations', text: 'Connect the tools your business uses and make recurring processes simpler and more reliable.', slug: 'automation-integrations', tags: ['API integrations', 'Workflows', 'Notifications'] },
  ];
  const principles = [
    { n: '01', title: 'Understand the business', text: 'We start with your goals, audience and the problem the project needs to solve.' },
    { n: '02', title: 'Shape the right solution', text: 'We define the scope, priorities and delivery plan before the build begins.' },
    { n: '03', title: 'Design, build and refine', text: 'Work is delivered in clear milestones, with room for review and useful feedback.' },
    { n: '04', title: 'Launch with confidence', text: 'We complete the agreed checks and hand over the work with the next steps clear.' },
  ];
  return (
    <div className="space-y-16 sm:space-y-20 lg:space-y-24">
      {/* Agency-style hero */}
      <section className="relative isolate overflow-hidden rounded-[30px] border border-[#E7E0FA] bg-[#F7F5FD]">
        <div className="pointer-events-none absolute -right-28 -top-32 h-[28rem] w-[28rem] rounded-full border border-[#DDD6FE]"/>
        <div className="pointer-events-none absolute right-20 top-12 h-64 w-64 rounded-full border border-[#E5DDF8]"/>
        <div className="relative grid items-center gap-10 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.04fr_.96fr] lg:gap-12 lg:px-14 lg:py-20">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.17em] text-[#6D28D9] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7C3AED]"/> PRBSolver · Digital partner
            </div>
            <h1 className="mt-7 max-w-[680px] font-heading text-[2.65rem] font-extrabold leading-[1.04] tracking-[-.055em] text-[#1E1035] sm:text-5xl lg:text-[4.15rem]">
              Make your next digital move <span className="text-[#7C3AED]">your best one.</span>
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-[#625A78] sm:text-base sm:leading-8">
              We help businesses turn ideas into digital experiences that work—from high-performing websites and custom software to creative campaigns, SEO and smarter workflows.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#service-inquiry" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(124,58,237,.2)] transition-all hover:-translate-y-0.5 hover:bg-[#6D28D9]">
                Start a project <ArrowUpRight className="h-4 w-4"/>
              </a>
              <a href="#our-services" className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCD3F3] bg-white px-6 py-3.5 text-sm font-bold text-[#35264F] transition-colors hover:border-[#A78BFA]">
                Explore what we do <ArrowRight className="h-4 w-4"/>
              </a>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#E4DDF3] pt-6 text-[11px] font-semibold text-[#625A78]">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#7C3AED]"/> Clear project scope</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#7C3AED]"/> Collaborative delivery</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#7C3AED]"/> Practical handover</span>
            </div>
          </div>

          {/* Crafted product / agency visual, not fabricated client metrics */}
          <div className="relative mx-auto w-full max-w-[570px] lg:pr-2">
            <div className="absolute -left-4 top-12 z-20 hidden rounded-2xl border border-[#E7E0F4] bg-white px-4 py-3 shadow-[0_12px_30px_rgba(30,16,53,.1)] sm:block">
              <p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#9D95B3]">The starting point</p>
              <p className="mt-1 text-xs font-bold text-[#1E1035]">A clear business goal</p>
            </div>
            <div className="overflow-hidden rounded-[25px] border border-[#34244D] bg-[#211632] p-4 shadow-[0_28px_65px_rgba(35,20,57,.22)] sm:p-5">
              <div className="flex items-center justify-between border-b border-white/10 px-1 pb-4">
                <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#A78BFA]"/><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#D9CFF0]">Project workspace</span></div>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] font-semibold text-[#CFC3E4]">PRBSolver Studio</span>
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-3 py-5">
                <div><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#B7A6D8]">From brief to launch</p><h2 className="mt-2 max-w-[260px] text-2xl font-bold leading-tight tracking-tight text-white sm:text-[1.75rem]">Build something that moves business forward.</h2></div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8B6BC1]/40 bg-[#3B2857] text-[#D8C5FF]"><Sparkles className="h-5 w-5"/></div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#2A1D3D] p-4">
                <div className="mb-4 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[.15em] text-[#B7A6D8]">Connected capabilities</span><span className="text-[9px] text-[#A99ABF]">01 — 06</span></div>
                <div className="grid grid-cols-2 gap-2">
                  {[{icon:MonitorSmartphone,label:'Web experiences'},{icon:Workflow,label:'SaaS & software'},{icon:Video,label:'Creative content'},{icon:Megaphone,label:'Paid campaigns'},{icon:Search,label:'SEO foundations'},{icon:Layers3,label:'Automation'}].map((item)=><div key={item.label} className="flex items-center gap-2 rounded-xl border border-white/[.08] bg-white/[.045] px-2.5 py-3"><item.icon className="h-4 w-4 shrink-0 text-[#C4A9FF]"/><span className="text-[10px] font-semibold text-[#E8E0F4]">{item.label}</span></div>)}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl border border-[#8B6BC1]/25 bg-[#39284F] px-4 py-3">
                <div><p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#B7A6D8]">One focused process</p><p className="mt-1 text-xs font-semibold text-white">Discover · Design · Deliver</p></div>
                <ArrowUpRight className="h-5 w-5 text-[#C4A9FF]"/>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-2 z-20 hidden items-center gap-2.5 rounded-2xl border border-[#E7E0F4] bg-white px-4 py-3 shadow-[0_12px_30px_rgba(30,16,53,.1)] sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1ECFC] text-[#7C3AED]"><Check className="h-4 w-4"/></span>
              <div><p className="text-[10px] font-bold text-[#1E1035]">Built around your goals</p><p className="text-[9px] text-[#8B849F]">Not a one-size-fits-all package</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* Positioning strip */}
      <section className="grid gap-5 border-y border-[#EEEAF6] py-6 sm:grid-cols-3 sm:gap-8 sm:py-8">
        {[{n:'01',title:'Strategy with purpose',text:'Start with the problem, audience and outcome.'},{n:'02',title:'Design that feels clear',text:'Make the experience intuitive and considered.'},{n:'03',title:'Delivery that makes sense',text:'Keep scope, milestones and next steps visible.'}].map(item=><div key={item.n} className="flex gap-4"><span className="pt-0.5 font-mono text-[11px] font-bold text-[#9D85CE]">{item.n}</span><div><h2 className="text-sm font-bold text-[#1E1035]">{item.title}</h2><p className="mt-1 text-xs leading-5 text-[#756D87]">{item.text}</p></div></div>)}
      </section>

      {/* Services as editorial capability showcase */}
      <section id="our-services" className="scroll-mt-24">
        <div className="grid gap-6 lg:grid-cols-[.78fr_1.22fr] lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#7C3AED]">What we bring together</p>
            <h2 className="mt-4 max-w-md font-heading text-3xl font-extrabold leading-tight tracking-[-.04em] text-[#1E1035] sm:text-4xl">Everything you need to build, launch and grow.</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-[#6D6582]">A connected set of digital services, shaped around your priorities. Start with one requirement or bring the bigger picture to the table.</p>
            <a href="#service-inquiry" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#7C3AED] hover:text-[#5B21B6]">Let's talk about your goals <ArrowUpRight className="h-4 w-4"/></a>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {capabilities.map(item=>{const Icon=item.icon;return <article key={item.slug} className="group relative flex min-h-[230px] flex-col rounded-2xl border border-[#EAE5F4] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9B8F0] hover:shadow-[0_16px_38px_rgba(38,22,64,.07)] sm:p-6">
              <div className="flex items-center justify-between"><span className="font-mono text-[10px] font-bold tracking-[.16em] text-[#A69AB9]">{item.n} / CAPABILITY</span><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F0FC] text-[#7C3AED] transition-transform duration-300 group-hover:scale-110"><Icon className="h-[18px] w-[18px]"/></span></div>
              <h3 className="mt-5 text-base font-bold text-[#1E1035]">{item.title}</h3>
              <p className="mt-2 flex-1 text-xs leading-6 text-[#716982]">{item.text}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">{item.tags.map(tag=><span key={tag} className="rounded-md bg-[#F8F6FC] px-2 py-1 text-[9px] font-semibold text-[#756B88]">{tag}</span>)}</div>
              <Link href={'/services/'+item.slug} className="mt-5 inline-flex items-center gap-2 border-t border-[#F0ECF7] pt-4 text-xs font-bold text-[#7C3AED]">Explore service <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"/></Link>
            </article>})}
          </div>
        </div>
      </section>

      {/* Dark feature band */}
      <section className="relative isolate overflow-hidden rounded-[28px] bg-[#211632] px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/10"/>
        <div className="pointer-events-none absolute -right-2 top-8 h-52 w-52 rounded-full border border-white/[.07]"/>
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_.9fr] lg:gap-14">
          <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#C4A9FF]">One partner, connected thinking</p><h2 className="mt-4 max-w-xl font-heading text-3xl font-extrabold leading-tight tracking-[-.04em] sm:text-4xl">Your website, product and marketing should work together.</h2><p className="mt-5 max-w-xl text-sm leading-7 text-[#D0C6DE]">A great website is stronger when the product experience is clear. A campaign works harder when the landing page is ready. We look at how the pieces connect—not just the task in front of us.</p><a href="#service-inquiry" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#3B2458] transition-colors hover:bg-[#F1ECFC]">Discuss a connected project <ArrowUpRight className="h-4 w-4"/></a></div>
          <div className="rounded-2xl border border-white/10 bg-white/[.045] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#C4A9FF]">How the pieces connect</p><span className="text-[9px] text-[#A99ABF]">A joined-up approach</span></div>
            <div className="space-y-2">
              {[{n:'01',t:'Digital foundation',d:'Website · Product · User experience'},{n:'02',t:'Audience connection',d:'Creative · Campaigns · Messaging'},{n:'03',t:'Continuous improvement',d:'SEO · Insights · Automation'}].map((item,i)=><div key={item.n} className="flex items-center gap-3 rounded-xl border border-white/[.08] bg-[#30213F] p-3.5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#493260] font-mono text-[10px] font-bold text-[#DCCBFF]">{item.n}</span><div className="min-w-0"><p className="text-xs font-bold text-white">{item.t}</p><p className="mt-1 text-[10px] text-[#BEB1D0]">{item.d}</p></div><span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[#A78BFA]"/></div>)}
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section>
        <div className="mb-8 max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#7C3AED]">How we work</p><h2 className="mt-3 font-heading text-3xl font-extrabold tracking-[-.04em] text-[#1E1035] sm:text-4xl">A clear process. No guesswork.</h2><p className="mt-4 text-sm leading-7 text-[#6D6582]">From the first conversation to the final handover, you know what we are working on and what comes next.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{principles.map((item,i)=><div key={item.n} className="relative rounded-2xl border border-[#EAE5F4] bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><span className="font-mono text-xs font-bold text-[#7C3AED]">{item.n}</span>{i<3&&<ArrowUpRight className="h-4 w-4 text-[#B4A2D6]"/>}</div><h3 className="mt-6 text-sm font-bold text-[#1E1035]">{item.title}</h3><p className="mt-2 text-xs leading-6 text-[#716982]">{item.text}</p></div>)}</div>
      </section>

      {/* Conversion CTA */}
      <section className="relative isolate overflow-hidden rounded-[28px] border border-[#DED4F3] bg-[#F4F0FC] px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-[#D8C9F1]"/>
        <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_auto]">
          <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#7C3AED]">Have something in mind?</p><h2 className="mt-3 max-w-2xl font-heading text-3xl font-extrabold leading-tight tracking-[-.04em] text-[#1E1035] sm:text-4xl">Let's make the next step a real one.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-[#6D6582]">Tell us what you want to build, improve or launch. We’ll review the details and help you work out a sensible way forward.</p></div>
          <a href="#service-inquiry" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#6D28D9]">Start a conversation <ArrowUpRight className="h-4 w-4"/></a>
        </div>
      </section>

      <ServiceInquiry selectedService=""/>
      <section className="flex flex-col gap-3 rounded-2xl border border-[#EAE5F4] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><p className="text-sm font-bold text-[#1E1035]">Prefer to explore our ready-to-use products?</p><p className="mt-1 text-xs leading-5 text-[#6D6582]">Browse PRBSolver calculators, online tools and software products.</p></div><Link href="/tools" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#7C3AED]">Explore products <ArrowRight className="h-4 w-4"/></Link></section>
    </div>
  );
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
