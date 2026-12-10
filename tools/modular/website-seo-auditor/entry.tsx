import React from 'react';
import { SEOHelmet } from '../../../src/components/SEOHelmet';

export default function WebsiteSeoAuditorModule() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SEOHelmet
        title="Website SEO & Health Auditor | PRBSolver"
        description="A new modular PRBSolver workspace for website SEO and technical health audits."
        canonicalPath="/apps/website-seo-auditor"
        noindex
      />
      <header className="rounded-2xl border border-[#EDE9FE] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#7C3AED]">PRBSolver modular app · Development</p>
        <h1 className="mt-2 text-2xl font-bold text-[#1E1035] sm:text-3xl">Website SEO &amp; Health Auditor</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6D6582]">
          The independent product module is connected to the PRBSolver platform. The audit engine and report workflow will be built here without mixing them into the main website shell.
        </p>
      </header>
      <section className="grid gap-4 sm:grid-cols-2">
        {[
          ['Technical SEO', 'Metadata, canonical tags, robots directives, headings, and indexability.'],
          ['Website health', 'Broken links, sitemap checks, crawl diagnostics, and mobile readiness.'],
          ['Prioritized fixes', 'Clear severity levels and actionable recommendations for each page.'],
          ['Audit reports', 'Live crawl progress and a professional downloadable report.'],
        ].map(([title, description]) => (
          <article key={title} className="rounded-2xl border border-[#EDE9FE] bg-white p-5">
            <h2 className="font-semibold text-[#1E1035]">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#6D6582]">{description}</p>
          </article>
        ))}
      </section>
      <p className="text-xs text-[#6D6582]">Development scaffold only — no website crawl is performed yet.</p>
    </div>
  );
}
