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

## Implemented V1

The first working audit flow is now connected:
- Live progress stream while the server crawls up to 10 same-origin pages.
- Per-page findings for titles, descriptions, canonical URLs, robots/noindex, headings, viewport, language, image alt text, text volume, HTTP status, and response time.
- robots.txt and XML sitemap checks.
- Best-effort Google PageSpeed Insights mobile Lighthouse score and lab signals.
- Severity-ranked recommendations, page-by-page results, and a client-generated downloadable PDF.
- Redirect analysis for checked links, including each HTTP hop, permanent/temporary redirect type, final destination, redirect chains, loop detection, and PDF reporting.
- Advanced sitemap analysis: discovers sitemap files from robots.txt and common paths, follows sitemap indexes, validates XML structure and loc entries, detects duplicate/cross-origin URLs and malformed lastmod values, and checks up to 40 sitemap URLs for HTTP errors and redirects. Results are included in the dashboard and PDF report.
- Free quota of 5 audits per IP per day; page responses are capped at 10 MB each and 50 MB total.

## Security and limits

- The server resolves each requested hostname and pins the HTTP request to a validated public IP; private/reserved IP ranges and unsafe redirects are rejected.
- The crawler stays on the submitted origin and has bounded redirects, per-page timeouts, page count, and byte budgets.
- Sitemap inspection is capped at 10 sitemap files, 5,000 URL entries and 40 live URL checks per audit. Cross-origin sitemap files and URL entries are reported rather than fetched.
- The endpoint checks the admin-managed feature configuration and persistent daily quota before crawling.
- Do not treat Lighthouse lab metrics as field Core Web Vitals or a Google ranking prediction.

## Not enabled in V1

Audit history, scheduled monitoring, extended crawl, competitor comparison, white-label reports, customer billing, and customer sign-in are future paid-tier work. Paid switches default OFF. User overrides are stored against email addresses and are enforced only when the API receives a valid Supabase Auth bearer token; customer sign-in is not currently exposed by the website.

## SEO score validation

The score calibration suite uses deterministic website archetypes rather than live third-party sites, so CI results do not fluctuate with uptime, bot protection, or rate limits. It covers small-business, blog, e-commerce, documentation, portfolio, and large-content-site profiles, plus scoring invariants:
- severity is applied per affected page, with the strongest duplicate finding retained for that page;
- URL fragments, www aliases, trailing slashes, and default ports do not inflate affected-page counts;
- mixed severities are independent of finding order;
- site-wide findings are counted once using their strongest severity;
- only confirmed broken links affect the separate capped link penalty;
- unavailable, unverified, and informational findings do not reduce the score;
- scores remain within 0–100 and worsen monotonically as confirmed issues are added.

## Complete functional testing

The functional suite runs as part of `bun run test:seo-auditor` and the production build. It verifies deterministic crawler rejection of loopback/private and unsafe URL inputs, HTTP status classification and error explanations, configured crawl/page/link/time/quota limits, PDF export wiring and its feature gate, admin global/individual switches, normalized user overrides, and free-versus-paid entitlement behavior. The suite is designed to run without contacting third-party websites or requiring production secrets; live Supabase quota persistence and authenticated admin UI interactions remain deployment-environment checks rather than simulated CI claims.

Run with `bun run test:seo-auditor`.
