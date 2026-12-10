import { SEOHelmet } from '../components/SEOHelmet';
import { Link } from '../context/RouterContext';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  FileSearch,
  Gauge,
  Globe2,
  LockKeyhole,
  Search,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';

const features = [
  { icon: FileSearch, title: 'Technical SEO, clearly explained', description: 'Review titles, meta descriptions, headings, canonical tags, indexability, and crawl signals across the pages checked.' },
  { icon: Globe2, title: 'Crawl and discovery signals', description: 'Inspect robots.txt, XML sitemap availability, response status, internal links, and page-level issues.' },
  { icon: Gauge, title: 'Mobile performance context', description: 'Bring mobile PageSpeed lab metrics alongside technical findings so performance has context.' },
  { icon: Activity, title: 'A prioritized next-step list', description: 'Group findings by severity and work through practical recommendations instead of guessing what to fix first.' },
];

const steps = [
  ['01', 'Enter your website', 'Provide the public URL you want the auditor to review.'],
  ['02', 'Let the crawl run', 'The auditor checks a bounded sample of pages and important technical signals.'],
  ['03', 'Review and take action', 'Explore page-level findings, prioritize fixes, and export a PDF report.'],
];

const faqs = [
  ['Is the Website SEO & Health Auditor free?', 'The auditor is currently presented as a free beta. Audit limits apply, including a maximum crawl of 10 pages per run.'],
  ['How many pages does one audit check?', 'The current beta checks up to 10 pages per audit. It also applies page-size and total-data limits to keep crawls bounded.'],
  ['Does it replace Google Search Console or PageSpeed Insights?', 'No. It is a practical technical review tool. Use it alongside Google Search Console and other specialist tools for a fuller picture of search performance.'],
  ['Do I need to create an account?', 'No account is required to start the current beta audit.'],
  ['Can I download the results?', 'Yes. The auditor provides a client-side PDF export of the generated report.'],
];

function AuditPreview() {
  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-[#DDD6FE] bg-white text-left shadow-[0_18px_55px_rgba(55,35,90,0.10)]">
      <div className="flex items-center justify-between gap-3 border-b border-[#EDE9FE] bg-white px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#7C3AED]"><ShieldCheck className="h-4 w-4" /></div>
          <div><p className="text-xs font-bold text-[#1E1035]">PRBSolver · Website Auditor</p><p className="text-[10px] text-[#8B849F]">Illustrative product interface</p></div>
        </div>
        <span className="rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-1 text-[10px] font-semibold text-[#7C3AED]">Example preview</span>
      </div>
      <div className="grid md:grid-cols-[190px_1fr]">
        <aside className="hidden border-r border-[#EDE9FE] bg-[#FAF9FE] p-4 md:block">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-[#8B849F]">Audit workspace</p>
          {['Overview', 'Page analysis', 'Technical checks', 'Action plan', 'Export report'].map((item, index) => (
            <div key={item} className={`mb-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] font-medium ${index === 0 ? 'bg-white text-[#7C3AED] shadow-sm' : 'text-[#6D6582]'}`}>
              <span className="h-1.5 w-1.5 rounded-full bg-[#B9A5E8]" />{item}
            </div>
          ))}
        </aside>
        <div className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="text-sm font-bold text-[#1E1035]">Audit overview</p><p className="mt-1 text-[10px] text-[#8B849F]">A preview of how findings are organized</p></div>
            <span className="rounded-lg border border-[#EDE9FE] px-3 py-1.5 text-[10px] font-semibold text-[#6D6582]">PDF export</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              ['Crawl scope', 'Up to 10 pages'],
              ['Analysis', 'Technical SEO'],
              ['Performance', 'Mobile lab data'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-[#EDE9FE] bg-[#FAF9FE] p-3">
                <p className="text-[10px] text-[#8B849F]">{label}</p><p className="mt-1 text-xs font-bold text-[#1E1035]">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-[#EDE9FE]">
            <div className="flex items-center justify-between border-b border-[#EDE9FE] px-3 py-2.5"><p className="text-xs font-bold text-[#1E1035]">Example findings</p><span className="text-[10px] text-[#8B849F]">Illustrative only</span></div>
            {[
              ['Indexability & crawl access', 'Technical checks'],
              ['Page titles and descriptions', 'On-page checks'],
              ['Mobile loading experience', 'Performance'],
              ['Internal links and discovery', 'Site structure'],
            ].map(([name, type]) => (
              <div key={name} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EFF9] px-3 py-3 last:border-0">
                <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#7C3AED]"><FileCheck2 className="h-3.5 w-3.5" /></span><span className="text-[11px] font-medium text-[#4F4863]">{name}</span></div>
                <span className="text-[10px] text-[#8B849F]">{type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SeoAuditorLandingView() {
  const productSchema = {
    '@type': 'SoftwareApplication',
    name: 'Website SEO & Health Auditor',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web',
    description: 'Review technical SEO, website health, sitemap and robots.txt availability, and mobile performance insights.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: 'https://www.prbsolver.com/website-seo-auditor',
  };

  return (
    <div className="w-full">
      <SEOHelmet
        title="Free Website SEO & Health Auditor"
        description="Check technical SEO, website health, sitemap and robots.txt, page-level issues, and mobile performance with the PRBSolver Website SEO & Health Auditor."
        canonicalPath="/website-seo-auditor"
        breadcrumbs={[
          { label: 'Home', path: '/' },
          { label: 'Website SEO & Health Auditor', path: '/website-seo-auditor' },
        ]}
        schema={productSchema}
      />

      <section className="relative overflow-hidden border-b border-[#EDE9FE] bg-[#FAF9FE] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#7C3AED]">
              <ShieldCheck className="h-4 w-4" /> PRBSolver product · Free beta
            </div>
            <h1 className="mx-auto mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#1E1035] sm:text-4xl lg:text-5xl">
              Know what is holding your website's SEO back.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#6D6582] sm:text-base">
              Get a practical technical SEO and website health review. Check important pages, understand crawl and indexability signals, and see which fixes deserve attention first.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/apps/website-seo-auditor" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]">
                Start a free audit <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#how-it-works" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-6 py-3 text-sm font-semibold text-[#1E1035] transition-colors hover:border-[#7C3AED] hover:text-[#7C3AED]">
                See how it works <ChevronRight className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#6D6582]">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Up to 10 pages per audit</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Prioritized recommendations</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> PDF report export</span>
              <span className="inline-flex items-center gap-1.5"><LockKeyhole className="h-3.5 w-3.5 text-[#7C3AED]" /> No account required</span>
            </div>
          </div>
          <div className="mt-12 sm:mt-14"><AuditPreview /></div>
          <p className="mt-3 text-center text-[10px] text-[#8B849F]">Illustrative interface preview — example labels only, not live audit results.</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="auditor-features">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7C3AED]">What it checks</p>
            <h2 id="auditor-features" className="mt-2 text-2xl font-bold tracking-tight text-[#1E1035] sm:text-3xl">A clearer view of your website's technical health</h2>
            <p className="mt-3 text-sm leading-6 text-[#6D6582]">Bring key technical signals together and understand what to investigate next.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return <article key={feature.title} className="rounded-2xl border border-[#EDE9FE] bg-white p-5 transition-colors hover:border-[#DDD6FE]">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]"><Icon className="h-5 w-5" /></div>
                <h3 className="mt-4 text-base font-bold text-[#1E1035]">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6D6582]">{feature.description}</p>
              </article>;
            })}
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="auditor-how-it-works" className="rounded-3xl border border-[#EDE9FE] bg-white p-6 sm:p-9">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7C3AED]">Three simple steps</p>
            <h2 id="auditor-how-it-works" className="mt-2 text-2xl font-bold tracking-tight text-[#1E1035] sm:text-3xl">From website URL to a practical action plan</h2>
          </div>
          <div className="mt-9 grid gap-7 md:grid-cols-3">
            {steps.map(([number, title, description]) => <div key={number} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-sm font-bold text-[#7C3AED]">{number}</span>
              <div><h3 className="font-bold text-[#1E1035]">{title}</h3><p className="mt-1.5 text-sm leading-6 text-[#6D6582]">{description}</p></div>
            </div>)}
          </div>
        </section>

        <section aria-labelledby="auditor-faq">
          <div className="mx-auto mb-7 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7C3AED]">Good to know</p>
            <h2 id="auditor-faq" className="mt-2 text-2xl font-bold tracking-tight text-[#1E1035] sm:text-3xl">Frequently asked questions</h2>
          </div>
          <div className="mx-auto max-w-3xl divide-y divide-[#EDE9FE] rounded-2xl border border-[#EDE9FE] bg-white px-5">
            {faqs.map(([question, answer]) => <details key={question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[#1E1035] marker:hidden">
                {question}<ChevronRight className="h-4 w-4 shrink-0 text-[#7C3AED] transition-transform group-open:rotate-90" />
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6D6582]">{answer}</p>
            </details>)}
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-[#DDD6FE] bg-[#F5F3FF] px-6 py-10 text-center sm:px-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DDD6FE] bg-white text-[#7C3AED]"><Zap className="h-5 w-5" /></div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#1E1035]">Ready to understand your website better?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#6D6582]">Run a free beta audit and get a focused view of technical issues and next steps.</p>
          <Link href="/apps/website-seo-auditor" className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]">
            Start your free audit <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
