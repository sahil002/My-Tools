# First-party modular tools and SaaS

Place every tool/SaaS whose source code is developed directly in this repository under this directory.

Each product gets its own self-contained folder, for example:

```text
tools/modular/
  website-seo-auditor/
    README.md
    module.json
    components/
    pages/
    services/
    types/
    tests/
    assets/
  math-problem-solver/
    ...
```

## Module contract

Every module should include:

- A stable, URL-safe module ID.
- A `module.json` manifest describing name, version, route, category, entry point, and feature-flag keys.
- Product-owned UI, business logic, services, types, tests, and assets.
- Explicit dependencies on shared platform packages only.
- A README with setup, environment variables, Supabase migrations/tables, API endpoints, security boundaries, and export/move instructions.

## Isolation and portability

- Do not import private files from another module.
- Do not add product-specific logic to the main website shell.
- Register routes through the platform's central registry/adapter.
- Use dynamic imports for route-level code splitting so unopened tools do not inflate the initial website bundle.
- Keep backend functions and database migrations namespaced by module.
- Keep module configuration independent from global feature management.
- A module must be buildable/testable independently where practical.

The first module planned for this structure is `website-seo-auditor`. This folder is a structural foundation only; the product implementation will be added after the platform integration is designed and tested.

## Current modules

- `website-seo-auditor/`: first-party development scaffold; private/noindex; not yet an operational crawler.

Run `npm run validate:modules` to check module manifests, route conventions, and required entry files.
