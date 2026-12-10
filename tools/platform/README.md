# PRBSolver Platform Contracts

This folder contains the small shared contracts used by first-party modules. It must not contain product-specific business logic.

## Boundaries
- `moduleTypes.ts`: stable module metadata and loader contracts.
- `moduleRegistry.ts`: the central allow-listed module registry.
- `ModuleRoute.tsx`: route-level lazy loading for modular products.
- `entitlements.ts`: pure entitlement evaluation rules shared by UI and server handlers.

## Adding a modular product
1. Create `tools/modular/<product-id>/`.
2. Add a manifest, README, and a default-exported React entry component.
3. Add one explicit loader to `moduleRegistry.ts`.
4. Add required feature keys to the module manifest.
5. Keep the product route under `/apps/<product-id>` until a public SEO route is deliberately approved.
6. Add server-side entitlement checks to every protected API before exposing paid capabilities.

## Security requirements
The entitlement helper is policy logic, not authentication. API handlers must authenticate the caller, load authoritative plan/override state from the database, call the policy, and deny by default when the entitlement source is unavailable. Never trust plan or override values supplied by the browser.

## ZIP uploads
ZIP upload implementation remains in the legacy service layer for compatibility. `tools/zip-uploaded/index.ts` is the stable adapter boundary; existing Supabase Storage object paths and database records are unchanged.
