# Backlog

## Modernization Migration

Status: In progress

The active migration plan lives in [MIGRATION.md](MIGRATION.md). Use that document as the source of truth for build tooling, package outputs, TypeScript 6 hardening, XSplit CEF regression coverage, and release validation.

The current modern-to-legacy coverage map lives in [MODERN_PARITY_AUDIT.md](MODERN_PARITY_AUDIT.md). Keep legacy Karma and functional tests until the audit shows equivalent modern coverage for the affected public APIs.

## Deferred Documentation Site Work

Status: Planned later

The legacy AngularJS docs app has been removed in favour of the static Astro/Starlight site. The current preference is Astro with Starlight, fed by future JSDoc or TSDoc annotations from `src/`, but the detailed docs-site plan should wait until the package and regression migration is close to complete.

Notes:

- The removed AngularJS docs templates were documentation-generation views for public APIs, not runtime components for XSplit regression inventory.
- The current custom-element fixtures remain useful as regression baselines during the docs-shell replacement, but they are not the final implementation target.

## Deferred Biome Conformance

Status: Planned later

Biome configuration is present so the project has an intended formatting and linting target, but broad conformance changes should wait until the TypeScript migration is further along. Treat Biome as a later cleanup and enforcement step rather than a gate for the current Bower, Vite, ESM, and CEF regression migration.
