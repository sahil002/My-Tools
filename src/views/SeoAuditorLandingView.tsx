import { SEOHelmet } from '../components/SEOHelmet';
import { Link } from '../context/RouterContext';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Gauge,
  Globe2,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: FileSearch,
    title: 'Technical SEO checks',
    description: 'Review page titles, meta descriptions, headings, canonical tags, indexability, and crawl signals.',
  },
  {
    icon: Globe2,
    title: 'Website health overview',
    description: 'Check robots.txt, XML sitemap availability, response status, internal links, and page-level issues.',
  },
  {
    icon: Gauge,
    title: 'Mobile performance insights',
    description: 'Bring Google PageSpeed mobile lab metrics alongside technical findings for a clearer picture.',
  },
  {
    icon: Activity,
    title: 'Prioritized action plan',
    description: 'See critical, high, medium, and low-priority findings with practical recommendations for each issue.',
  },
];

const steps = [
  ['01', 'Enter a website', 'Add the public website URL you want to review.'],
  ['02', 'Run the audit', 'The auditor checks a bounded sample of pages and key technical signals.'],
  ['03', 'Work through the fixes', 'Review the health score, page-level findings, and recommended next steps.'],
];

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

      <section className="overflow-hidden border-b border-[#EDE9FE] bg-[#FAF9FE] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD6FE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#7C3AED]">
            <ShieldCheck className="h-4 w-4" />
            Free beta · No account required
          </div>
          <h1 className="mx-auto mt-5 max-w-4xl text-3xl font-extrabold tracking-tight text-[#1E1035] sm:text-4xl lg:text-5xl lg:leading-tight">
            Find the SEO issues holding your website back.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#6D6582] sm:text-base">
            Get a clear technical SEO and website health review. Check important pages, discover issues, and see what to fix first — all in one focused report.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/apps/website-seo-auditor"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#6D28D9]"
            >
              Start a free audit <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tools"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#DDD6FE] bg-white px-6 py-3 text-sm font-semibold text-[#1E1035] transition-colors hover:border-[#7C3AED] hover:text-[#7C3AED]"
            >
              Explore all tools
            </Link>
          </div>
          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#6D6582]">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Up to 10 pages per audit</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Prioritized recommendations</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Downloadable PDF report</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <section aria-labelledby="auditor-features">
          <div className="mx-auto mb-7 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7C3AED]">One clear report</p>
            <h2 id="auditor-features" className="mt-2 text-2xl font-bold tracking-tight text-[#1E1035] sm:text-3xl">Understand your website's SEO health</h2>
            <p className="mt-3 text-sm leading-6 text-[#6D6582]">Move beyond a single score with practical checks that help you understand what needs attention.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="rounded-2xl border border-[#EDE9FE] bg-white p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#1E1035]">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#6D6582]">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="auditor-how-it-works" className="rounded-3xl border border-[#EDE9FE] bg-white p-6 sm:p-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7C3AED]">Simple workflow</p>
            <h2 id="auditor-how-it-works" className="mt-2 text-2xl font-bold tracking-tight text-[#1E1035] sm:text-3xl">From website URL to actionable fixes</h2>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map(([number, title, description]) => (
              <div key={number} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-sm font-bold text-[#7C3AED]">{number}</span>
                <div>
                  <h3 className="font-bold text-[#1E1035]">{title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#6D6582]">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-[#DDD6FE] bg-[#F5F3FF] px-6 py-9 text-center sm:px-10">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#7C3AED]">
            <Zap className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#1E1035]">Ready to check your website?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#6D6582]">Start with a free technical audit and get a prioritized view of the issues worth fixing first.</p>
          <Link
            href="/apps/website-seo-auditor"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
          >
            Open Website SEO Auditor <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
