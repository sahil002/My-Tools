# ZIP-uploaded tools

This directory is reserved for tools that are authored as standalone ZIP packages and published through PRBSolver's existing upload/runtime workflow.

Keep this delivery type separate from first-party code modules in `tools/modular/`.

## What belongs here

- ZIP upload/runtime adapters.
- ZIP package manifest schemas and validation.
- Registry metadata for uploaded tools.
- Compatibility helpers for the existing Supabase Storage-backed tool delivery flow.
- Documentation and tests for the upload pipeline.

## What does not belong here

- Do not commit uploaded customer/admin ZIP archives or extracted runtime files to Git.
- Do not move the actual archive bytes from Supabase Storage into the repository.
- Do not place first-party SaaS business logic here.

## Runtime storage

Uploaded ZIP archives remain in the configured Supabase Storage bucket and their metadata remains in the existing database/registry. This folder represents the code and contracts that manage that workflow, not the archive storage itself.

When refactoring the current upload implementation, first trace all imports, database schemas, storage paths, admin actions, and public runtime routes. Preserve backward compatibility; do not move or rename live storage objects without a migration plan.

## Compatibility adapter

The stable adapter entry point is `index.ts`. It currently re-exports the existing ZIP validation, publish, list, status, delete, and storage-record functions from the legacy source locations. Admin upload and public tool rendering now consume this adapter.

This is a boundary-first migration: implementation files and Supabase Storage objects have not been moved. That is deliberate until all consumers, API routes, database dependencies, and existing uploaded tool records have been verified.
