# Theme schema versioning

Resolves gap #9 from [05-architecture-gaps.md](05-architecture-gaps.md). Applies to `Theme` in `packages/contracts/src/theme.ts` and the `schemaVersion` column already anticipated on `THEME` in [06-data-model.md](06-data-model.md).

## 1. Why this needs a policy at all

Themes are **uploaded externally** ([00-assumptions.md §3.6](00-assumptions.md#36-themes)) — including, per that same requirement, community-authored ones. That makes the theme schema a de facto public file format the moment the first non-`astra-signal` theme is shared between two users, even though there's no formal "marketplace" planned. A schema change that isn't backward-compatible would silently break every theme package created before it.

## 2. Policy

- **`Theme.schemaVersion` (already in the ER diagram) is a required integer, starting at `1`.** The `Theme Rendering Engine` reads it before interpreting anything else in the package.
- **Additive changes (a new optional token) do not bump the version.** `themeColorTokensSchema`/`themeFontTokensSchema`/`themeSoundTokensSchema` in `packages/contracts/src/theme.ts` can grow new optional fields freely — Zod's `.optional()` fields already make old theme packages valid input to a newer schema without any migration step. This is the common case and should stay cheap.
- **Breaking changes (renaming/removing/changing the meaning of a token) bump `schemaVersion` and require a migration function**, `migrateThemeV{N}toV{N+1}`, registered in `packages/contracts/src/theme-migrations.ts` (not yet created — this is the concrete artifact this policy calls for). The rendering engine runs a theme through every applicable migration on load, so old packages keep working without the author re-uploading anything.
- **The rendering engine only ever needs to know the current schema version's shape.** Migrations translate everything up to current before the engine sees it — this keeps `Theme Rendering Engine` itself simple (per [c4/02-containers.md](c4/02-containers.md)'s requirement that it stay a thin consumer of the contract), pushing version-handling complexity into a small, isolated, well-tested translation layer instead.
- **A theme that fails to parse even after migration falls back to `astra-signal`** (the default theme, [00-assumptions.md §3.6](00-assumptions.md#36-themes)) rather than crashing the session — a broken or malicious theme package must never be able to take down a live game.

## 3. What this deliberately doesn't solve yet

A theme *sharing* mechanism (a public gallery, discoverability, moderation of uploaded content) is a product question, not a schema-versioning one — tracked separately in [14-appendix-notes.md §2](14-appendix-notes.md#2-content-moderation-for-user-generated-quizzesthemes).
