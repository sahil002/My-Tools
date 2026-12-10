# Website SEO & Health Auditor

Status: development scaffold. This is a first-party code-built module, not a ZIP-uploaded tool.

## Planned V1
- URL validation and safe crawl orchestration.
- Free audit with a capped number of pages.
- Metadata, canonical, robots, headings, links, sitemap, and technical checks.
- Page-by-page issue list with severity and actionable fixes.
- Live progress and a branded downloadable PDF report.

## Planned V2
- Expanded free checks and report comparisons.
- Crawl scheduling, history, and improved diagnostics.

## Planned V3
- Paid-only higher crawl limits, history, scheduled monitoring, and team workflows.
- Paid features remain disabled until billing and server-side entitlement enforcement are implemented.

## Module rules
- Keep UI, domain logic, API client, types, tests, and assets inside this directory.
- Do not import private files from another tool module.
- Shared platform imports must come only from `tools/platform` or documented shared website contracts.
- Do not expose a public SEO landing page or add this route to the sitemap until product UX and SEO content are ready.
