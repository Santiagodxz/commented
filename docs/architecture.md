# Architecture

Source of truth for stack, conventions, and forward-looking decisions.

## Stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Frontend | Angular 22 | |
| Backend | NestJS | Git subtree from `carlosdcastano/gestion-de-productos` |
| Database | PostgreSQL via Supabase | Connection in `backend/.env` |
| Auth | JWT (Bearer) | Tokens in `localStorage`; interceptor in `frontend/src/app/interceptors/auth.interceptor.ts` |
| Orchestration | Docker + docker-compose | Two services: `frontend`, `backend` |
| Styling | SCSS + Bootstrap | Per `docs/TECH_REQUIREMENTS.md` |

Reference: `README.md` for the high-level diagrams, `docs/TECH_REQUIREMENTS.md` for the spec.

## File structure

```
src/app/
├── pages/                  # Route page components
├── components/             # Reusable components
│   ├── layout/             # navbar, sidebar, footer
│   └── ui/                 # product-card, loading, search-bar
├── services/              # API services (HTTP only here)
├── guards/                # Route guards
├── interceptors/          # HTTP interceptors
├── utils/                 # Shared helpers (kebab-case + `.util.ts` suffix — see Decisions log)
├── models/                # TypeScript interfaces
└── app.routes.ts
```

Per `docs/TECH_REQUIREMENTS.md`. The team is currently converging on this; small deviations are OK as long as the contract holds.

## Conventions

### Angular

- **Standalone components**, no `NgModule` except `app.config.ts`.
- **DI:** prefer `inject()` over constructor injection.
- **Services:** `providedIn: 'root'`, no need to register in providers.
- **Forms:** template-driven (`[(ngModel)]` + `FormsModule`). Do not introduce reactive forms.
- **Control flow:** `@if` / `@for` (with `track`) / `@switch`. No `*ngIf` / `*ngFor`.
- **Naming:** pages under `pages/<name>/<name>.page.{ts,html,css}`. Routed components use `.page.ts` suffix.
- **DTOs:** separate from `models/*.ts` files. Use `models/<name>.dto.ts` to avoid editing the team's shared models.
- **I/O:** use `input()` / `output()` (signal-based, Angular 17.1+/18) for **new** component I/O. Existing `@Input` / `@Output` decorator-based components are grandfathered; convert them opportunistically (typically when the component is touched for other reasons). Parents read the same `[input]` / `(output)` property bindings — signal-based I/O is API-compatible from the consumer's perspective.

### HTTP

- All backend calls live in services. No `HttpClient` calls from components.
- The auth interceptor (`auth.interceptor.ts`) attaches `Authorization: Bearer <token>` automatically. Do not write headers manually.
- Handle status codes per `docs/TECH_REQUIREMENTS.md` §Error handling.

### Linting

- **Frontend:** ESLint 8.x via `@angular-eslint` (configured in this PR). `npm run lint` runs `ng lint`.
- **Backend:** ESLint 9.x via `typescript-eslint` (already configured). `npm run lint` runs `eslint .`.
- Lint rules are present-tense, not aspirational. If a rule is wrong, propose a change via the decision-compliance skill, don't disable it locally.

### Backend

- `backend/` is a git subtree. Local edits are expected for Supabase compat and Docker orchestration, but **do not refactor or "modernize" files you are not actively working on.**
- See `docs/git-workflow.md` §"Working with backend subtree" for the pull workflow.

## Migration complete — Angular 18 → 22

> **Status: Completed** on 2026-08-14.

The migration from Angular 18.2.0 to Angular 22 was completed in branch `chore/angular-22-migration`.

**What changed:**
- `@angular/core`, `@angular/cli`, `@angular/compiler-cli`, and all `@angular/*` packages bumped to `^22.0.0`
- `typescript` bumped from `~5.5.2` to `~6.0.0`
- `zone.js` removed (Angular 22 is zoneless by default)
- `provideZoneChangeDetection` removed from `app.config.ts`
- `polyfills` emptied in `angular.json` (build and test)
- Dockerfiles bumped from `node:20-alpine` to `node:22-alpine`
- `@angular-eslint` kept at `^18.4.0` (compatible with Angular 22 and ESLint 8)

## Decisions log

| Date | Decision | Where recorded |
|------|----------|----------------|
| 2026-08-11 | Angular 22 is the target; we ship at 18.2.0 as a transitional state, migrate after current PRs close | this file, "Migration plan" |
| 2026-08-11 | Governance docs live in `docs/` (root), not `.opencode/docs/` — see issue #48 comment thread | `AGENTS.md` governance hierarchy |
| 2026-08-11 | Topic docs (not ADR-style) for governance in this sprint | `AGENTS.md` governance hierarchy |
| 2026-08-11 | **PROPOSED** — awaiting team review: when a CI lint gate surfaces pre-existing issues in untouched `backend/` subtree code, surgical fixes (≤1 line per file: type annotations, `void` prefixes, targeted `eslint-disable` with justification) are permitted so the new gate can turn green. This is consistent with `docs/git-workflow.md` §"Working with backend subtree" — minimal diffs to keep subtree pulls clean are already allowed, and CI-lint compliance is in the same category. Non-surgical refactors of unrelated backend files remain forbidden. | This file, this row |
| 2026-08-12 | **ACCEPTED** — Migration was accepted and Architecture is sound, ARCHITECTURE.md may change after new Angular 22 skill is added later, but currently it's accepted to work on current sprint. Explicit acceptance recorded by SrLampi1001 (incident-response reviewer per `docs/git-workflow.md` §"Review process") on PR #73 review thread. | This file, this row |
| 2026-08-13 | **PROPOSED** — awaiting team review: utility files in `frontend/src/app/utils/` use kebab-case with a `.util.ts` suffix (e.g. `safe-return-url.util.ts`), aligning with the role-suffix convention already used by `*.component.ts`, `*.service.ts`, `*.guard.ts`, `*.interceptor.ts`, `*.page.ts`. Models stay suffix-less (`models/product.ts`). Rename of `safe-return-url.ts` → `safe-return-url.util.ts` applied in this PR; team to ratify. | This file, this row |
| 2026-08-13 | **ACCEPTED** — use kebab-case with `util.ts` suffix (e.g. `sage-return-url.utils.ts`), `*.page.ts`. Models stay suffix-less. | PR #101 [Follow-up comment](https://github.com/Team-Centinela/angular_project/pull/101#issuecomment-5280600285)|
| 2026-08-14 | **ACCEPTED** — Angular 18 → 22 migration completed. zone.js removed, TypeScript bumped to 6.x, Dockerfiles updated to node:22-alpine. | This file, "Migration complete" |

## Pending follow-ups

- Angular 18 → 22 migration (see above).
- ESLint rules for production (`@angular-eslint` is configured with defaults; tighten if needed).
- Light CHANGELOG once the migration lands.
