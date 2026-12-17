import { useEffect, useState } from 'react';
import { SearchBar } from '../components/SearchBar';
import { ToolCard } from '../components/ToolCard';
import { CategoryCard } from '../components/CategoryCard';
import { GuideCard } from '../components/GuideCard';
import { FAQAccordion } from '../components/FAQAccordion';
import { AdSlot } from '../components/AdSlotPlaceholder';
import { SEOHelmet } from '../components/SEOHelmet';
import { ShareButton } from '../components/ShareModal';
import { Link, useRouter } from '../context/RouterContext';
import { useCategories } from '../data/categories';
import { useMergedTools } from '../services/toolRegistryService';
import { subscribeUser } from '../services/subscriberService';
import { getPublicMergedGuidesSync, syncGuidesFromSupabase, GUIDES_UPDATED_EVENT } from '../services/guideStorageDB';
import { getSiteUrl } from '../data/siteConfig';
import {
  Zap,
  CheckCircle2,
  FileCheck,
  Smartphone,
  ArrowRight,
  Wrench,
  BookOpen,
  Sparkles,
  LayoutGrid,
  ArrowUpRight,
  Mail,
  Shield,
  Calculator,
  Type,
  TrendingUp,
  Percent,
  Cpu,
  Clock,
  ExternalLink,
  Sliders,
  Layers,
  Star,
  Check,
} from 'lucide-react';

export function HomeView() {
  const [allGuides, setAllGuides] = useState(getPublicMergedGuidesSync);
  const [featuredServices, setFeaturedServices] = useState<Array<{slug:string;title:string;short_description:string}>>([]);
  useEffect(() => {
    let active = true;
    fetch('/api/services?action=list').then(r => r.json()).then(data => {
      if (active && data?.success) setFeaturedServices((data.items || []).filter((item:any) => item.is_featured));
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const refreshGuides = () => setAllGuides(getPublicMergedGuidesSync());
    window.addEventListener(GUIDES_UPDATED_EVENT, refreshGuides);
    void syncGuidesFromSupabase().then(() => {
      if (active) refreshGuides();
    });
    return () => {
      active = false;
      window.removeEventListener(GUIDES_UPDATED_EVENT, refreshGuides);
    };
  }, []);
  const { navigate } = useRouter();
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [subscribeEmail, setSubscribeEmail] = useState('');
  const [subscribeMsg, setSubscribeMsg] = useState('');
  const [subscribedEmailText, setSubscribedEmailText] = useState('');
  const [subscribed, setSubscribed] = useState(() => {
    try {
      return localStorage.getItem('online_tools_subscribed') === 'true';
    } catch {
      return false;
    }
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (subscribeEmail.trim()) {
      const res = subscribeUser(subscribeEmail, 'homepage_banner');
      if (res.success) {
        setSubscribed(true);
        setSubscribeMsg(res.message);
        setSubscribedEmailText(subscribeEmail.trim());
        try {
          localStorage.setItem('online_tools_subscribed', 'true');
        } catch {
          // ignore
        }
        setSubscribeEmail('');
      } else {
        setSubscribeMsg(res.message);
      }
    }
  };

  const categories = useCategories();
  const mainCategories = categories.filter((category) => !category.parentCategoryId);
  const { tools } = useMergedTools();

  const popularTools = tools.filter((t) => t.popular || t.featured).length > 0
    ? tools.filter((t) => t.popular || t.featured).slice(0, 6)
    : tools.slice(0, 6);

  const guidesList = allGuides.slice(0, 5);

  const filteredCategories =
    selectedCategoryFilter === 'all'
      ? mainCategories
      : mainCategories.filter((c) => c.id === selectedCategoryFilter || c.slug === selectedCategoryFilter);

  const homeFaq = [
    {
      question: 'Are all calculators and tools on this website free to use?',
      answer: 'Yes. Every calculator, converter, and developer tool on this website is completely free with no paywalls, subscriptions, or hidden charges.'
    },
    {
      question: 'Do I need to create an account or download any software?',
      answer: 'No registration or installation is required. Every utility operates instantly inside your web browser across mobile, tablet, and desktop devices.'
    },
    {
      question: 'How is user privacy protected during calculations?',
      answer: 'All mathematical calculations, code formatting, and text manipulations run locally in your client browser. Your inputs are never sent to external servers.'
    },
    {
      question: 'Can I bookmark or save favorite tools for quick access?',
      answer: 'Yes! Click the heart icon on any tool card or inside the tool page to save it into your Favorites drawer for immediate one-click access.'
    },
    {
      question: 'How can I request a new tool or suggest improvements?',
      answer: 'You can submit requests anytime using our Request a Tool page. We review new tool suggestions and publish updates frequently.'
    }
  ];

  const siteBaseUrl = getSiteUrl().replace(/\/+$/, '');
  const homeSchemas: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${siteBaseUrl}/#organization`,
      name: 'Online Tools',
      url: siteBaseUrl,
      logo: `${siteBaseUrl}/favicon.svg`,
      description: 'Free, fast, and privacy-preserving web calculators, converters, text utilities, and developer tools.',
      sameAs: [],
    },
    {
      '@type': 'WebSite',
      '@id': `${siteBaseUrl}/#website`,
      name: 'Online Tools',
      url: siteBaseUrl,
      description: 'Use practical calculators, converters, text tools, and other online utilities to get everyday tasks done quickly.',
      publisher: {
        '@id': `${siteBaseUrl}/#organization`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${siteBaseUrl}/tools?q={search_term_string}`
        },
        'query-input': 'required name=search_term_string'
      }
    },
    {
      '@type': 'FAQPage',
      mainEntity: homeFaq.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer
        }
      }))
    }
  ];

  return (
    <div className="w-full">
      <SEOHelmet
        title="Free Online Tools, Calculators & Digital Services"
        description="Explore free online tools and calculators, plus PRBSolver digital services for website development, SaaS products, advertising creatives and SEO."
        canonicalPath="/"
        breadcrumbs={[{ label: 'Home', path: '/' }]}
        schema={homeSchemas}
      />

      {/* Premium dimensional homepage hero */}
      <section id="hero-section" aria-label="Search and Discovery" className="prb-home-hero w-full px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[1.02fr_.98fr] lg:gap-5">
          <div className="relative z-10 mx-auto w-full max-w-2xl text-center lg:mx-0 lg:text-left">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-white/85 px-4 py-2 text-[11px] font-bold tracking-[.12em] text-[#6D28D9] shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4" /> YOUR EVERYDAY DIGITAL TOOLKIT
            </div>
            <h1 className="mx-auto max-w-2xl font-heading text-[2.55rem] font-extrabold leading-[1.04] tracking-[-.055em] text-[#1E1035] sm:text-5xl lg:mx-0 lg:text-[4.2rem]">
              Solve more. <span className="bg-gradient-to-r from-[#7C3AED] via-[#8B5CF6] to-[#4C1D95] bg-clip-text text-transparent">Do better.</span>
              <span className="mt-2 block text-[.72em] leading-[1.12] tracking-[-.04em] text-[#4C3B65]">Your digital workspace starts here.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#6D6582] sm:text-base lg:mx-0">
              Practical calculators, smart browser tools, focused guides and digital services—connected in one carefully crafted platform.
            </p>
            <div className="prb-search-wrap mx-auto mt-7 max-w-xl lg:mx-0">
              <SearchBar isHero={true} showButton={true} buttonText="Search" placeholder="What do you need to solve?" />
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs lg:justify-start">
              <span className="mr-1 font-semibold text-[#80758F]">Popular now</span>
              {[
                ...tools.slice(0, 3).map((tool) => ({ label: tool.name, path: `/${tool.category}/${tool.slug}` })),
                { label: `Explore all ${tools.length} tools`, path: '/tools' },
              ].map((chip) => (
                <button key={chip.label} type="button" onClick={() => navigate(chip.path)} className="rounded-full border border-[#DDD6FE] bg-white/85 px-3 py-2 font-semibold text-[#4B3B62] shadow-sm transition hover:-translate-y-0.5 hover:border-[#8B5CF6] hover:text-[#6D28D9]">
                  {chip.label}
                </button>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-semibold text-[#6D6582] lg:justify-start">
              <span className="inline-flex items-center gap-1.5"><Shield className="h-4 w-4 text-emerald-600" /> Privacy-conscious tools</span>
              <span className="inline-flex items-center gap-1.5"><Zap className="h-4 w-4 text-[#7C3AED]" /> Fast browser experience</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-[#7C3AED]" /> No account required</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[590px]">
            <div className="prb-hero-stage" aria-hidden="true">
              <div className="prb-hero-glow" />
              <div className="prb-hero-orbit" />
              <div className="prb-hero-core"><Layers className="h-20 w-20" strokeWidth={1.35} /></div>
              <div className="prb-hero-chip prb-hero-chip-one"><Calculator className="h-7 w-7" /><span><strong>Smart calculators</strong><small>Instant answers</small></span></div>
              <div className="prb-hero-chip prb-hero-chip-two"><Cpu className="h-7 w-7" /><span><strong>Digital utilities</strong><small>Built for everyday work</small></span></div>
              <div className="prb-hero-chip prb-hero-chip-three"><TrendingUp className="h-7 w-7" /><span><strong>Better decisions</strong><small>Clear tools and insights</small></span></div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 grid max-w-7xl grid-cols-2 gap-3 md:grid-cols-4">
          <div className="prb-metric flex items-center gap-3 rounded-2xl p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F1EAFF] text-[#7C3AED]"><Zap className="h-5 w-5"/></span><span><strong className="block text-sm font-extrabold text-[#1E1035]">Instant compute</strong><small className="text-[11px] text-[#6D6582]">Runs in your browser</small></span></div>
          <div className="prb-metric flex items-center gap-3 rounded-2xl p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#ECFDF5] text-emerald-600"><Shield className="h-5 w-5"/></span><span><strong className="block text-sm font-extrabold text-[#1E1035]">Privacy focused</strong><small className="text-[11px] text-[#6D6582]">Your inputs stay yours</small></span></div>
          <div className="prb-metric flex items-center gap-3 rounded-2xl p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F1EAFF] text-[#7C3AED]"><Wrench className="h-5 w-5"/></span><span><strong className="block text-sm font-extrabold text-[#1E1035]">{tools.length} available tools</strong><small className="text-[11px] text-[#6D6582]">Growing tool collection</small></span></div>
          <div className="prb-metric flex items-center gap-3 rounded-2xl p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFF7E8] text-amber-500"><Star className="h-5 w-5 fill-current"/></span><span><strong className="block text-sm font-extrabold text-[#1E1035]">Free to explore</strong><small className="text-[11px] text-[#6D6582]">No subscription needed</small></span></div>
        </div>
      </section>

      {/* Main Container for Remaining Sections (standard max-w-7xl with spacious, balanced padding) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 sm:space-y-16">
        {/* 2. AD SLOT 1 */}
        <AdSlot id="home-top-ad" type="top-leaderboard" />

        {/* 3. POPULAR TOOLS */}
        <section id="popular-tools-section" aria-labelledby="popular-tools-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#EDE9FE]">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-semibold text-[#7C3AED] bg-[#F5F3FF] border border-[#DDD6FE] mb-2 shadow-2xs">
                <Zap className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Most Popular Utilities</span>
              </div>
              <h2 id="popular-tools-heading" className="font-heading font-bold text-xl sm:text-2xl text-[#1E1035] tracking-tight">
                Popular Tools
              </h2>
              <p className="font-sans text-xs sm:text-sm text-[#6D6582] mt-0.5">
                Directly runnable in-browser calculators and converters with real-time results and zero sign-up.
              </p>
            </div>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-heading font-bold text-[#7C3AED] hover:text-[#6D28D9] transition-colors shrink-0 py-1"
            >
              <span>Browse all tools</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Popular Tools: Clean responsive grid displaying real tools */}
          {popularTools.length === 0 ? (
            <div className="p-8 bg-white border border-[#EDE9FE] rounded-2xl flex flex-col justify-center items-center text-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center border border-[#DDD6FE]">
                <Wrench className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-bold text-sm text-[#1E1035]">Ready for Tools</h4>
              <p className="text-xs text-[#6D6582] max-w-sm">
                Add tools or upload ZIP packages from the Admin Dashboard to feature them here.
              </p>
              <Link
                href="/admin/tools"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white text-xs font-heading font-semibold hover:bg-[#6D28D9] transition-all shadow-xs"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Open Admin Tools</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 pt-1">
              {/* Spotlight Card: Most Used Everyday Tools (styled identically to Explore All Categories) */}
              <div className="group relative bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-[0_4px_16px_rgba(124,58,237,0.14)] hover:shadow-[0_12px_32px_rgba(124,58,237,0.22)] hover:-translate-y-0.5 transition-all duration-200 border border-purple-300/25 h-full min-h-[220px]">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="w-8.5 h-8.5 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/20 shrink-0">
                      <Wrench className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/25 shadow-2xs">
                      {tools.length} Tools Live
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-base sm:text-lg text-white leading-snug mb-1">
                    Most Used Everyday Tools
                  </h3>
                  <p className="font-sans text-purple-100/90 text-xs sm:text-[13px] line-clamp-2 leading-relaxed mb-3">
                    Directly runnable in-browser calculators, converters, and utilities with real-time results and zero setup.
                  </p>
                </div>

                {/* Footer Row */}
                <div className="pt-2.5 mt-auto border-t border-white/15 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-purple-200 font-medium flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-200" />
                    <span>Instant Compute</span>
                  </span>

                  <Link
                    href="/tools"
                    className="inline-flex items-center gap-1 font-heading font-semibold text-xs text-[#4C1D95] bg-white hover:bg-purple-50 px-3 py-1 rounded-lg transition-all shadow-2xs focus:outline-hidden after:absolute after:inset-0"
                  >
                    <span>Browse All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Real Tools */}
              {popularTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} hidePopularBadge={true} />
              ))}
            </div>
          )}
        </section>

        {/* 4. FEATURED SAAS */}
        <section id="featured-saas-section" aria-labelledby="featured-saas-heading" className="relative overflow-hidden rounded-[28px] border border-[#DDD6FE] bg-white">
          <div className="absolute inset-x-0 top-0 h-1 bg-[#7C3AED]" />
          <div className="grid lg:grid-cols-[0.92fr_1.08fr]">
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#7C3AED]">
                  <Sparkles className="h-3.5 w-3.5" /> PRBSolver Products
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">Free beta</span>
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B849F]">More than a simple online tool</p>
              <h2 id="featured-saas-heading" className="mt-2 max-w-xl text-2xl font-extrabold leading-tight tracking-tight text-[#1E1035] sm:text-3xl lg:text-[2.15rem]">
                Website SEO &amp; Health Auditor
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#6D6582]">
                Understand what is affecting your website's technical SEO. Review important pages, crawl signals, sitemap and robots.txt, and mobile performance — then turn findings into a prioritized action plan.
              </p>
              <div className="mt-6 grid gap-x-4 gap-y-3 sm:grid-cols-2">
                {[
                  'Technical SEO and indexability checks',
                  'Page-by-page issue discovery',
                  'Mobile PageSpeed insights',
                  'Prioritized recommendations',
                  'Downloadable PDF report',
                  'Up to 10 pages per audit',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs leading-5 text-[#4F4863]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {item}
                  </div>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/website-seo-auditor" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#4C1D95] transition-colors hover:bg-[#F5F3FF]">
                  Explore the product <ArrowUpRight className="h-4 w-4" />
                </Link>
                <span className="text-xs text-[#8B849F]">No account required for the beta</span>
              </div>
            </div>
            <div className="flex items-center border-t border-[#EDE9FE] bg-[#FAF9FE] p-4 sm:p-7 lg:border-l lg:border-t-0">
              <div className="w-full overflow-hidden rounded-2xl border border-[#E5DDFB] bg-white shadow-[0_12px_35px_rgba(55,35,90,0.07)]">
                <div className="flex items-center justify-between border-b border-[#EDE9FE] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#7C3AED]"><FileCheck className="h-4 w-4" /></span>
                    <div><p className="text-xs font-bold text-[#1E1035]">Website audit report</p><p className="text-[10px] text-[#8B849F]">Example interface preview</p></div>
                  </div>
                  <span className="rounded-full bg-[#F5F3FF] px-2.5 py-1 text-[10px] font-semibold text-[#7C3AED]">Preview</span>
                </div>
                <div className="grid grid-cols-3 gap-2 p-3 sm:p-4">
                  {['Overview','Page checks','Action plan'].map((item,index)=>(
                    <div key={item} className={`rounded-lg border px-2 py-2 text-center text-[10px] font-semibold ${index===0?'border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]':'border-[#EDE9FE] bg-white text-[#6D6582]'}`}>{item}</div>
                  ))}
                </div>
                <div className="space-y-3 px-4 pb-4">
                  <div className="rounded-xl border border-[#EDE9FE] p-3">
                    <div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold text-[#1E1035]">Technical checks</span><span className="text-[10px] text-[#8B849F]">Illustrative</span></div>
                    {['Indexability signals','Page titles & descriptions','Canonical configuration','Sitemap & robots.txt'].map((item,index)=>(
                      <div key={item} className="flex items-center justify-between gap-3 border-t border-[#F2EFF9] py-2 text-[10px]">
                        <span className="text-[#6D6582]">{item}</span>
                        <span className={`rounded-full px-2 py-0.5 font-semibold ${index===1?'bg-amber-50 text-amber-700':'bg-[#F5F3FF] text-[#6D28D9]'}`}>{index===1?'Review':'Check'}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-[#F5F3FF] p-3 text-[10px] leading-4 text-[#6D6582]">
                    <Shield className="h-4 w-4 shrink-0 text-[#7C3AED]" />
                    <span>Illustrative layout only — actual findings are generated when you run an audit.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. DIGITAL AGENCY SERVICES FEATURE */}
        <section id="digital-services-section" aria-labelledby="digital-services-heading" className="relative overflow-hidden rounded-[28px] border border-[#C4B5FD] bg-[#251342] text-white shadow-[0_16px_44px_rgba(37,19,66,0.12)]">
          <div className="grid lg:grid-cols-[1.05fr_.95fr]">
            <div className="p-6 sm:p-9 lg:p-11">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#6D28D9]"><Sparkles className="h-3.5 w-3.5" /> Digital Agency · PRBSolver Services</span>
              <h2 id="digital-services-heading" className="mt-5 max-w-xl text-2xl font-extrabold leading-tight tracking-tight text-[#1E1035] sm:text-3xl">Our Digital Agency Services: We build more than tools.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#6D6582]">PRBSolver is also your digital services partner. We design and develop websites and SaaS products, create UGC ad creatives, support Meta campaigns and improve technical SEO—all alongside the digital products we build.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {featuredServices.map((item) => <Link key={item.slug} href={'/services/'+item.slug} className="flex items-start gap-2 text-xs leading-5 text-[#514963] hover:text-[#7C3AED]"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" /><span>{item.title}</span></Link>)}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/services" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]">Explore our services <ArrowUpRight className="h-4 w-4" /></Link>
                <Link href="/contact" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#8B70B8] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-[#39245A]">Discuss a project</Link>
              </div>
            </div>
            <div className="flex items-center border-t border-[#513A70] bg-[#2E1A4A] p-5 sm:p-8 lg:border-l lg:border-t-0">
              <div className="grid w-full grid-cols-2 gap-3">
                {[{icon:Wrench,title:'Websites',desc:'Business sites & landing pages'},{icon:Layers,title:'SaaS products',desc:'Apps, dashboards & workflows'},{icon:Sparkles,title:'Ad creatives',desc:'UGC concepts & short-form ads'},{icon:TrendingUp,title:'Growth & SEO',desc:'Campaigns & technical improvements'}].map((item) => <div key={item.title} className="rounded-2xl border border-[#60477F] bg-[#39245A] p-4"><item.icon className="h-5 w-5 text-[#7C3AED]" /><h3 className="mt-3 text-sm font-bold text-white">{item.title}</h3><p className="mt-1 text-xs leading-5 text-[#D5C8E6]">{item.desc}</p></div>)}
              </div>
            </div>
          </div>
        </section>

        {/* 6. TOOL CATEGORIES SECTION */}
        <section
          id="categories-section"
          aria-labelledby="categories-heading"
          className="rounded-3xl p-5 sm:p-7 bg-white border border-[#EDE9FE] shadow-[0_2px_14px_rgba(124,58,237,0.03)]"
        >
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 pb-3 border-b border-[#EDE9FE]">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-semibold text-[#7C3AED] bg-[#F5F3FF] border border-[#DDD6FE] mb-2 shadow-2xs">
                <LayoutGrid className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Categories Directory</span>
              </div>
              <h2 id="categories-heading" className="font-heading font-bold text-xl sm:text-2xl text-[#1E1035] tracking-tight">
                Find the right tools for every task.
              </h2>
              <p className="font-sans text-xs sm:text-sm text-[#6D6582] mt-0.5 max-w-2xl">
                Browse categories covering online calculators, developer tools, finance, text utilities, and practical everyday converters.
              </p>
            </div>
            <span className="text-xs font-heading font-bold px-3 py-1 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-[#7C3AED] shrink-0 shadow-2xs">
              {mainCategories.length} Main Categories
            </span>
          </div>

          {/* Filter Pills Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategoryFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-heading font-semibold shrink-0 transition-all cursor-pointer ${
                selectedCategoryFilter === 'all'
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'bg-white text-[#6D6582] hover:text-[#1E1035] hover:bg-[#F5F3FF] border border-[#EDE9FE]'
              }`}
            >
              All Categories
            </button>
            {mainCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryFilter(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-heading font-semibold shrink-0 transition-all cursor-pointer ${
                  selectedCategoryFilter === cat.id
                    ? 'bg-[#7C3AED] text-white shadow-xs'
                    : 'bg-white text-[#6D6582] hover:text-[#1E1035] hover:bg-[#F5F3FF] border border-[#EDE9FE]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Category Cards Grid */}
          {mainCategories.length === 0 ? (
            <div className="p-8 text-center bg-[#FAF9FE] border border-[#EDE9FE] rounded-2xl space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE] flex items-center justify-center mx-auto">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-bold text-sm text-[#1E1035]">No Categories Added Yet</h4>
              <p className="text-xs text-[#6D6582] max-w-sm mx-auto">
                Go to the Admin Dashboard to create new categories or load standard templates.
              </p>
              <div className="pt-1">
                <Link
                  href="/admin/categories"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white text-xs font-heading font-semibold hover:bg-[#6D28D9] transition-all shadow-xs"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Manage Categories in Admin</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
              {/* Spotlight Card: Explore All Categories */}
              {selectedCategoryFilter === 'all' && (
                <div className="group relative bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-[0_4px_16px_rgba(124,58,237,0.14)] hover:shadow-[0_12px_32px_rgba(124,58,237,0.22)] hover:-translate-y-0.5 transition-all duration-200 border border-purple-300/25 h-full min-h-[220px]">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="w-8.5 h-8.5 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/20 shrink-0">
                        <LayoutGrid className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/25 shadow-2xs">
                        {categories.length} Categories
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-base sm:text-lg text-white leading-snug mb-1">
                      Explore All Categories
                    </h3>
                    <p className="font-sans text-purple-100/90 text-xs sm:text-[13px] line-clamp-2 leading-relaxed mb-3">
                      Explore main categories and their subject areas to find the right tool faster.
                    </p>
                  </div>

                  {/* Footer Row */}
                  <div className="pt-2.5 mt-auto border-t border-white/15 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-purple-200 font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-purple-200" />
                      <span>Instant Compute</span>
                    </span>

                    <Link
                      href="/category"
                      className="inline-flex items-center gap-1 font-heading font-semibold text-xs text-[#4C1D95] bg-white hover:bg-purple-50 px-3 py-1 rounded-lg transition-all shadow-2xs focus:outline-hidden after:absolute after:inset-0"
                    >
                      <span>Browse All</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Category Cards */}
              {filteredCategories.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          )}
        </section>

        {/* 5. WHY USE OUR TOOLS */}
        <section
          id="why-us-section"
          aria-labelledby="why-us-heading"
          className="border border-[#EDE9FE] rounded-3xl bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_2px_14px_rgba(124,58,237,0.03)]"
        >
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-semibold text-[#7C3AED] bg-[#F5F3FF] border border-[#DDD6FE] mb-2 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Why Choose Us</span>
            </div>
            <h2 id="why-us-heading" className="font-heading font-bold text-xl sm:text-2xl text-[#1E1035] tracking-tight">
              Built For Speed, Privacy &amp; Everyday Accuracy
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#6D6582] mt-0.5">
              Practical utilities designed for straightforward results, zero delays, and everyday convenience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="flex flex-col justify-between p-5 rounded-2xl bg-[#FFFFFF] border border-[#EDE9FE] shadow-2xs hover:border-[#DDD6FE] hover:shadow-xs transition-all">
              <div>
                <div className="flex items-center justify-between w-full mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE] flex items-center justify-center shadow-2xs">
                    <Zap className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-[10px] font-heading font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE]">
                    0ms Latency
                  </span>
                </div>
                <h3 className="font-heading text-base font-bold text-[#1E1035]">Ultra Fast Execution</h3>
                <p className="font-sans text-xs sm:text-[13px] text-[#6D6582] mt-1.5 leading-relaxed">
                  Every calculation executes immediately in your browser with zero network lag or waiting.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between p-5 rounded-2xl bg-[#FFFFFF] border border-[#EDE9FE] shadow-2xs hover:border-[#DDD6FE] hover:shadow-xs transition-all">
              <div>
                <div className="flex items-center justify-between w-full mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE] flex items-center justify-center shadow-2xs">
                    <CheckCircle2 className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-[10px] font-heading font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                    No Logins
                  </span>
                </div>
                <h3 className="font-heading text-base font-bold text-[#1E1035]">Zero Registration</h3>
                <p className="font-sans text-xs sm:text-[13px] text-[#6D6582] mt-1.5 leading-relaxed">
                  Completely free and open. No email signup required, no logins, and zero paywalls.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between p-5 rounded-2xl bg-[#FFFFFF] border border-[#EDE9FE] shadow-2xs hover:border-[#DDD6FE] hover:shadow-xs transition-all">
              <div>
                <div className="flex items-center justify-between w-full mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#9333EA] border border-[#DDD6FE] flex items-center justify-center shadow-2xs">
                    <FileCheck className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-[10px] font-heading font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#9333EA] border border-[#DDD6FE]">
                    Open Math
                  </span>
                </div>
                <h3 className="font-heading text-base font-bold text-[#1E1035]">Transparent Math</h3>
                <p className="font-sans text-xs sm:text-[13px] text-[#6D6582] mt-1.5 leading-relaxed">
                  Calculations include clear mathematical formulas, variable definitions, and breakdown explanations.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between p-5 rounded-2xl bg-[#FFFFFF] border border-[#EDE9FE] shadow-2xs hover:border-[#DDD6FE] hover:shadow-xs transition-all">
              <div>
                <div className="flex items-center justify-between w-full mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#5B21B6] border border-[#DDD6FE] flex items-center justify-center shadow-2xs">
                    <Smartphone className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-[10px] font-heading font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#5B21B6] border border-[#DDD6FE]">
                    All Devices
                  </span>
                </div>
                <h3 className="font-heading text-base font-bold text-[#1E1035]">Fully Responsive</h3>
                <p className="font-sans text-xs sm:text-[13px] text-[#6D6582] mt-1.5 leading-relaxed">
                  Seamlessly responsive layouts that work flawlessly on mobile phones, tablets, and large screens.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. HELPFUL GUIDES & BLOG SECTION */}
        <section id="helpful-guides-section" aria-labelledby="guides-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#EDE9FE]">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-semibold text-[#7C3AED] bg-[#F5F3FF] border border-[#DDD6FE] mb-2 shadow-2xs">
                <BookOpen className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Knowledge Base &amp; Guides</span>
              </div>
              <h2 id="guides-heading" className="font-heading font-bold text-xl sm:text-2xl text-[#1E1035] tracking-tight">
                Helpful Guides &amp; Blog Posts
              </h2>
              <p className="font-sans text-xs sm:text-sm text-[#6D6582] mt-0.5">
                Step-by-step formulas, comprehensive tutorials, and practical mathematical explanations.
              </p>
            </div>
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-heading font-bold text-[#7C3AED] hover:text-[#6D28D9] transition-colors shrink-0 py-1"
            >
              <span>All articles ({allGuides.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 3 cards per line grid on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 pt-1">
            {/* Standout Feature Card: Knowledge Hub & Guides */}
            <div className="group relative bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-[0_4px_16px_rgba(124,58,237,0.14)] hover:shadow-[0_12px_32px_rgba(124,58,237,0.22)] hover:-translate-y-0.5 transition-all duration-200 h-full overflow-hidden border border-purple-300/25">
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="w-8.5 h-8.5 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/20 shrink-0">
                    <BookOpen className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/25 shadow-2xs">
                    Knowledge Hub
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-200 bg-white/10 px-2.5 py-1 rounded-md mb-2.5">
                  <Sparkles className="w-3 h-3 text-purple-200" />
                  <span>Formulas &amp; Explanations</span>
                </div>

                <h3 className="font-heading font-bold text-base sm:text-lg text-white leading-snug mb-1.5">
                  Practical Guides &amp; Math Deep-Dives
                </h3>
                <p className="font-sans text-xs sm:text-[13px] text-purple-100/90 leading-relaxed line-clamp-3 mb-3">
                  Step-by-step tutorials explaining standard calculation formulas, loan amortizations, and text analysis methods.
                </p>
              </div>

              <div className="relative z-10 pt-2.5 mt-auto border-t border-white/15 flex items-center justify-between text-xs">
                <span className="text-[11px] font-medium text-purple-200">
                  {allGuides.length}+ Articles
                </span>
                <Link
                  href="/guides"
                  className="inline-flex items-center gap-1 font-heading font-semibold text-xs text-[#4C1D95] bg-white hover:bg-purple-50 px-3 py-1 rounded-lg transition-all shadow-2xs focus:outline-hidden after:absolute after:inset-0"
                >
                  <span>Browse All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Decorative subtle backdrop orb */}
              <div className="absolute -bottom-10 -right-10 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            </div>

            {guidesList.slice(0, 5).map((guide) => (
              <GuideCard key={guide.slug} guide={guide} />
            ))}
          </div>
        </section>

        {/* 7. NEW SECTION: Email Subscription for Tool Updates */}
        <section
          id="newsletter-section"
          aria-labelledby="newsletter-heading"
          className="relative rounded-3xl bg-gradient-to-br from-[#2E0854] via-[#4C1D95] to-[#7C3AED] text-white p-6 sm:p-10 lg:p-12 overflow-hidden shadow-[0_12px_40px_rgba(124,58,237,0.18)] border border-purple-400/20"
        >
          {/* Decorative Background Orbs */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none transform translate-x-20 -translate-y-20" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full blur-2xl pointer-events-none transform -translate-x-10 translate-y-10" />

          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-semibold bg-white/15 text-white border border-white/25 backdrop-blur-xs shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-purple-200" />
              <span>Weekly Updates · Zero Spam</span>
            </div>

            <h2 id="newsletter-heading" className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-tight">
              Get New Tools &amp; Calculators Delivered to Your Inbox
            </h2>

            <p className="font-sans text-xs sm:text-sm text-purple-100/90 leading-relaxed max-w-lg mx-auto">
              We add new in-browser calculators, text formatters, and developer converters every week. Stay ahead with instant, privacy-friendly updates.
            </p>

            {subscribed ? (
              <div className="p-4 sm:p-5 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md text-center max-w-md mx-auto space-y-2 animate-in fade-in duration-200">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-500 text-white mx-auto shadow-xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-sm sm:text-base text-white">
                  You're Subscribed!
                </h3>
                <p className="font-sans text-xs text-purple-100 leading-relaxed">
                  {subscribeMsg || "Thank you! You'll be the first to know whenever a brand-new tool or converter is published."}
                </p>
                {subscribedEmailText && (
                  <p className="font-mono text-[11px] text-purple-200 font-semibold bg-white/10 py-1 px-3 rounded-full inline-block">
                    {subscribedEmailText}
                  </p>
                )}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubscribed(false);
                      setSubscribeMsg('');
                    }}
                    className="text-[11px] font-heading text-purple-200 hover:text-white underline cursor-pointer"
                  >
                    Subscribe with a different email
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="pt-2 max-w-md mx-auto">
                <div className="flex flex-col sm:flex-row items-center gap-2 p-1.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-inner">
                  <div className="flex items-center gap-2.5 px-3 py-2 w-full text-white">
                    <Mail className="w-4 h-4 text-purple-200 shrink-0" />
                    <input
                      type="email"
                      value={subscribeEmail}
                      onChange={(e) => setSubscribeEmail(e.target.value)}
                      placeholder="Enter your email address..."
                      required
                      style={{ border: 'none', outline: 'none', boxShadow: 'none', background: 'transparent' }}
                      className="search-inner-input subscriber-inner-input w-full bg-transparent border-none outline-none shadow-none text-white placeholder-purple-200/70 text-xs sm:text-sm font-sans focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto shrink-0 px-5 py-2.5 rounded-xl bg-white text-[#4C1D95] hover:bg-purple-50 font-heading font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Subscribe Free</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="pt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-purple-200/80 font-sans">
                  <span>✓ 100% Free Forever</span>
                  <span>•</span>
                  <span>✓ No Spam Guaranteed</span>
                  <span>•</span>
                  <span>✓ Unsubscribe Anytime</span>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* 8. AD SLOT 2 */}
        <AdSlot id="home-bottom-ad" type="bottom-leaderboard" />

        {/* 9. FAQ */}
        <FAQAccordion
          items={homeFaq}
          title="Frequently Asked Questions"
          description="Common questions about using our online tools and calculators."
        />
      </div>
    </div>
  );
}
