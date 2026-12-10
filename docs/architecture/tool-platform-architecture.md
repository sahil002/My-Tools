# PRBSolver Tool Platform Architecture

## Goal

Evolve the existing React + TypeScript + Vite + Vercel + Supabase application into a modular multi-tool and multi-SaaS platform without disrupting current routes, SEO/prerendering, uploaded tools, or production deployment.

## Product source boundaries

```text
tools/
  modular/       # First-party code-built tools and SaaS products
  zip-uploaded/  # ZIP upload adapters, schemas, manifests, runtime integration
```

The folder names are intentional and must remain distinct. A product must have exactly one primary delivery type. Shared platform services may support both, but product-specific implementation must not be mixed.

## Modular products

Each first-party product owns its source under `tools/modular/<product-id>/`. The module should be portable and contain its UI, domain logic, services, types, tests, assets, manifest, and setup documentation. It may consume stable shared platform contracts, but must not reach into another module's private implementation.

Use route-level dynamic imports. The main website shell should load only shared navigation/layout and the currently requested route. Do not statically import every SaaS application from the root application entry.

## ZIP-uploaded products

Keep the current ZIP-upload publishing workflow as a separate product type. Its adapter, validation, manifests, and runtime integration belong under `tools/zip-uploaded/`. Actual ZIP archive bytes remain in Supabase Storage, not Git. Existing uploaded-tool database records, storage paths, and public URLs must remain compatible until a separately reviewed migration is implemented.

## Shared platform

The website shell owns global navigation, layout, SEO metadata, category discovery, and route registration. Shared services own common contracts such as feature entitlements, plan definitions, usage metering, authentication integration, and shared UI primitives. Tool business logic remains inside each product module.

## Feature management model

The admin UI should expose separate Free and Paid management areas, with:
- Global feature availability (master enable/disable).
- Plan-level entitlement (Free/Paid).
- User-specific overrides, subject to authorization and audit logging.
- Server-side enforcement for every protected API/action; hiding a button is not authorization.
- Paid features default OFF until billing/entitlement infrastructure is ready.
- Existing promised free features remain free when later paid tiers launch.

A user override must not bypass a global emergency kill switch or server-side safety limits.

## Build, deployment, and portability

- Keep the existing repository and Vercel project initially; do not introduce a monorepo migration just for folder organization.
- Add each module incrementally and preserve existing app routes.
- Make each module build/test independently where practical.
- Use shared package contracts rather than cross-module relative imports.
- Keep environment variables and Supabase objects documented per module.
- Before extracting a module to another repository, verify it has no private imports from the website shell; then move the module folder, its namespaced backend functions/migrations, and its manifest together.
- The main app should integrate modules through a small registry/adapter.

## Safe migration sequence

1. Establish folder boundaries and documentation.
2. Inventory existing uploaded-tool code, storage bucket paths, database tables, and all imports.
3. Add a typed registry contract that supports both delivery types without changing existing behavior.
4. Convert route loading to lazy imports in a separate, tested change.
5. Extract the existing ZIP upload integration into its dedicated boundary without changing stored archive paths or public URLs.
6. Add the first modular product (Website SEO & Health Auditor) under `tools/modular/`.
7. Add Free/Paid feature entitlements with backend enforcement.
8. Validate production build, route rendering, sitemap, canonical URLs, and existing uploaded tools before merge.

## Non-goals for the initial foundation

- No production deployment.
- No change to current public URLs or SEO metadata.
- No deletion or renaming of existing source files until the full dependency graph is verified.
- No migration of uploaded ZIP files out of Supabase Storage.
- No paid billing activation.
- No assumption that the existing application can be safely moved to a monorepo without build/test evidence.

## Implemented foundation

The initial modular foundation now includes:
- Shared module contracts and an explicit allow-listed registry.
- A lazy-loaded `/apps/<module-id>` route, separate from uploaded ZIP tool rendering.
- A first development scaffold for `website-seo-auditor`.
- A ZIP compatibility adapter that delegates to the existing services without moving stored archives or changing Supabase paths.
- A module manifest validation command: `npm run validate:modules`.

The registry is intentionally explicit: a folder alone does not publish a module. A module must be registered and its status must permit access.

## Remaining before production SaaS launch

- Add persistent feature catalog, plan entitlements, user overrides, and audit-log tables in Supabase.
- Add authenticated server-side feature checks to every protected API/action; the shared helper alone is not an authorization boundary.
- Build the admin Free Features and Paid Features screens.
- Implement the SEO Auditor crawl engine, SSRF-safe URL fetch layer, quotas, progress reporting, PDF export, and tests.
- Add module-level test/build checks and verify Vercel preview behavior.

The development scaffold is private/noindex and is not included in the public sitemap.

## Feature controls and SEO Auditor V1

The admin console now has a **Free & Paid Features** section. It stores a normalized feature catalog, global kill switch, per-feature switches, email-keyed overrides, and a bounded recent-change log in the existing `site_settings` table. No production schema migration is required for this first version. Admin writes use the existing authenticated server route and service-only Supabase client.

The SEO Auditor V1 is operational as a modular product route. Its API uses DNS resolution and pinned public-IP requests, rejects private/reserved addresses and unsafe redirects, limits the crawl to 10 same-origin pages / 10 MB per page / 50 MB total, and uses the existing persistent rate-limit RPC for five audits per IP per day. Progress is streamed to the browser. PageSpeed Insights is best-effort and may not return metrics for every site. PDF reports are generated in the browser.

CI now checks TypeScript, module manifests, and entitlement policy tests. Paid feature switches default OFF and do not grant paid plan access without a verified entitlement. Billing and customer sign-in are not implemented; email overrides only apply to a valid Supabase Auth bearer identity.
