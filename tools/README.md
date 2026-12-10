# Tools and SaaS modules

This directory is the product boundary for PRBSolver tools and SaaS applications.

## Two supported delivery types

- `modular/`: first-party applications built as independently organized code modules.
- `zip-uploaded/`: lightweight tools distributed through the existing ZIP upload/runtime system.

Do not mix the implementation of these two delivery types. Both may be registered in the central tool registry, but their loaders, build paths, storage, and runtime permissions remain distinct.

## Portability rules

1. A modular tool owns its UI, domain logic, service adapters, types, tests, and module documentation inside its own folder.
2. A module may depend on explicitly approved shared packages, but must not import another tool's private files.
3. Keep route registration and shared platform contracts thin; do not put product business logic in the website shell.
4. ZIP-uploaded tool archives are runtime assets and must not be committed here. The ZIP tool folder contains integration code, manifests, and documentation only; archive bytes stay in the configured Supabase Storage bucket.
5. Each module must document its route, required environment variables, database objects, storage needs, feature flags, and deployment requirements.
6. A module should be movable to another repository with minimal changes: keep external dependencies explicit and avoid hard-coded paths into the website shell.

## Suggested module layout

```text
tools/
  modular/
    <tool-or-saas-id>/
      README.md
      module.json
      components/
      pages/
      services/
      types/
      tests/
      assets/
  zip-uploaded/
    README.md
    manifests/
    adapters/
    runtime/
```
