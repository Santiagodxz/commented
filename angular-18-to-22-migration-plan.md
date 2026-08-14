# Angular 18 → 22 Migration Plan

**Repository:** `Team-Centinela/angular_project`
**Author:** AI agent (opencode + `angular-22` skill), 2026-08-13
**Status:** PROPOSAL — awaiting team review (per `AGENTS.md` decision-compliance skill)
**Target version:** Angular 22.x (per `gistfile1.md` source-of-truth spec and `docs/architecture.md` § Migration plan)
**Current version:** Angular 18.2.0 (`frontend/package.json:17`)
**Working directory:** `frontend/`

> **Purpose of this document.** Catalog the Angular 18 patterns currently in the
> frontend, identify what must change to reach Angular 22, and lay out a phased
> incremental migration that respects the team's governance (`AGENTS.md`,
> `docs/git-workflow.md`, `docs/architecture.md`, `docs/security.md`) and the
> template-driven forms convention (`docs/TECH_REQUIREMENTS.md`).
>
> **Scope.** Frontend only. The `backend/` git subtree is unaffected.
>
> **How this was produced.** Full read of every `.ts` and `.html` file under
> `frontend/src/`, cross-referenced with the local `angular-22` skill
> (`.opencode/skills/angular-22/`) and live verification against
> `angular.dev`, the official v22 release announcement, and the InfoQ coverage
> of v22 (2026-06-03 stable, v22.1 on 2026-07-27). All claims about v22 behavior
> are sourced; treat the "Verified" tags below as the version these claims were
> verified against.

---

## 1. Executive summary

- **The codebase is mostly already modern.** 100% standalone components,
  100% `inject()` adoption, 0 `NgModule`s, 0 `*ngIf`/`*ngFor`/`*ngSwitch`,
  0 `@Input`/`@Output` decorators, 5 signal-based inputs/outputs, 32
  `signal()` declarations, 1 `effect()`, 8 lazy routes, functional
  `HttpInterceptorFn`, functional `CanActivateFn`, `bootstrapApplication`,
  `provideHttpClient(withInterceptors([...]))`. The sprint's prior work
  (see git log) has already done the bulk of the "Angular 17/18 modernization"
  that would normally gate this migration.
- **The actual gaps to Angular 22 are narrow.** Mostly: (a) version bumps,
  (b) one-time schematics migrations, (c) zoneless readiness, and
  (d) a few isolated pattern touches (BehaviorSubject → signal,
  `takeUntilDestroyed()` without `DestroyRef`, Karma test scaffolding).
- **Strategy:** four sequential `ng update` hops (`18 → 19 → 20 → 21 → 22`),
  commit + verify after each, then two optional post-v22 commits
  (zoneless, optional Signal Forms). Do **not** bundle the version bump with
  the adoption of new APIs.
- **Estimated effort:** 1–4 days for the four version hops (medium risk per
  `versions.dev`); an additional 1–2 days for the optional zoneless adoption
  and post-v22 cleanups. The template-driven forms convention means **no form
  rewrites** unless the team chooses to opt in.

### 1.1 Hard blockers (will fail `ng build`)

None. The current code already compiles and runs under Angular 22's
`provideHttpClient`-auto-provided, `bootstrapApplication` model.

### 1.2 Strongly recommended (forward-looking, but safe to ship as-is)

1. **`paramsInheritanceStrategy` now defaults to `'always'`.** No auto-
   migration. Manual review needed (`app.routes.ts`).
2. **Webpack-based builders are deprecated in v22** (the team is already on
   the esbuild `:application` builder — no action required, but document).
3. **HTTP `withFetch()` becomes a deprecated no-op.** Safe to leave, but
   clean up the call.
4. **TypeScript 6 required; Node 20 dropped.** Tooling bump needed.
5. **Karma is deprecated.** No specs exist; the cleanest path is to delete
   the `test` target.

### 1.3 Optional improvements (do after v22 lands)

- Zoneless (`provideZonelessChangeDetection`) — opt-in, in a separate PR.
- `BehaviorSubject<boolean>` → `signal<boolean>` in `AuthService`.
- `takeUntilDestroyed()` without `DestroyRef` → with explicit `DestroyRef`
  (or move call into constructor / `effect()`).
- Signal Forms — only if the team revisits the template-driven convention.
- `@Service()` decorator for the 5 root services.
- `httpResource()` / `resource()` for HTTP data fetching.
- `computed()` for `products.totalPages`.

---

## 2. Current state inventory (Angular 18 patterns)

All file references are relative to `frontend/src/app/`.

### 2.1 Versions of record (`frontend/package.json`)

| Package | Version | Line |
|---|---|---|
| `@angular/core` | `^18.2.0` | 17 |
| `@angular/common` | `^18.2.0` | 15 |
| `@angular/forms` | `^18.2.0` | 18 |
| `@angular/router` | `^18.2.0` | 21 |
| `@angular/animations` | `^18.2.0` | 14 |
| `@angular/platform-browser` | `^18.2.0` | 19 |
| `@angular/platform-browser-dynamic` | `^18.2.0` | 20 |
| `@angular/compiler` | `^18.2.0` | 16 |
| `@angular-devkit/build-angular` | `^18.2.21` | 28 |
| `@angular-eslint/*` | `^18.4.0` | 29–33 |
| `@angular/cli` | `^18.2.21` | 34 |
| `@angular/compiler-cli` | `^18.2.0` | 35 |
| `rxjs` | `~7.8.0` | 23 |
| `zone.js` | `~0.14.10` | 25 |
| `typescript` | `~5.5.2` | 46 |
| `eslint` | `^8.57.0` | 39 |
| `typescript-eslint` | `^7.18.0` | 47 |
| `karma*` / `jasmine-core` / `@types/jasmine` | present | 36, 40–45 |

### 2.2 Bootstrap & root wiring

- `frontend/src/main.ts` uses `bootstrapApplication(AppComponent, appConfig)`.
  ✅ Already the modern model.
- `frontend/src/app/app.config.ts:10` uses
  `provideZoneChangeDetection({ eventCoalescing: true })`.
  ⚠️ Must change if we adopt zoneless. Keep for now (matches v18 default).
- `frontend/src/app/app.config.ts:12` uses
  `provideHttpClient(withInterceptors([authInterceptor]))`.
  ✅ Functional interceptor — modern. **Verified** (`@angular/common/http`,
  v22 still supports this exact shape).
- `frontend/src/app/app.routes.ts`: 1 eager route (`''` → `HomeComponent`)
  + 8 `loadComponent()` lazy routes, 4 guarded by functional `authGuard`.
  ✅ Modern.

### 2.3 Components

| Pattern | Count | Locations |
|---|---|---|
| `standalone: true` | **15 / 15** | All components. ✅ |
| `templateUrl` + `styleUrl` (singular) | **15 / 15** | ✅ |
| `standalone: true` redundant (could be omitted as of v19) | 15 | Cosmetic. |
| `ChangeDetectionStrategy.OnPush` declared | **0** | n/a |
| `ChangeDetectionStrategy.Default/Eager` declared | **0** | All rely on default. |
| `@Input` / `@Output` decorators | **0** | ✅ |
| Signal-based `input()` / `output()` | **5** | `product-card.component.ts:13,14`; `loading.component.ts:10`; `search-bar.component.ts:12,13`. ✅ |
| `model()` (signal two-way binding) | **0** | Optional. |
| Constructor injection | **0** | ✅ |
| `inject()` calls | **17** (across services, guards, interceptor, pages, components). ✅ |
| `ngOnInit` (implements OnInit) | **5** | `favorites:36`; `products:60`; `product-detail:18`; `categories:31`; `profile:37`. Stylistic. |
| `ngOnDestroy` | **0** | ✅ |
| `effect()` | **1** | `home.component.ts:41` (search debounce, `allowSignalWrites: true`). ✅ |
| `computed()` | **0** | Optional. |
| `toSignal()` / `rxResource()` / `httpResource()` / `linkedSignal()` / `viewChild()` | **0** each | Optional. |

### 2.4 Templates

- **Built-in control flow only:** 30+ `@if`, 10 `@for` (with `track`), 3 `@empty`,
  0 `*ngIf`, 0 `*ngFor`, 0 `*ngSwitch`. ✅ Verified.
- **`@let`:** 0 uses (Angular 18 feature; could be used for `totalPages` derivation).
- **`ngClass` / `ngStyle`:** 0 uses (binding via `[class.X]` / `[style.X]` not used either;
  the team uses `[disabled]` and signal reads directly).
- **Pipes:** `currency` (4), `date` (1), `async` (3) — only `currency` and
  `async` are imported per-component. Minimal, modern.
- **Template refs:** `#loginForm="ngForm"` (1), `#registerForm="ngForm"` (1)
  in `login.component.html:4` and `register.component.html:4`.
- **Mixed style extensions:** 9 components use `*.scss`, 6 use `*.css`.
  Cosmetic; no Angular 22 blocker.

### 2.5 Forms

- **All form-bearing components use template-driven `FormsModule` + `ngModel`** —
  matches `docs/TECH_REQUIREMENTS.md` and the 2026-08-13 `architecture.md`
  decision log entry (template-driven is the documented convention).
- **`[(ngModel)]` / `[ngModel]` / `(ngModelChange)` occurrences:**
  - `[(ngModel)]` two-way: **17** across login (2), register (4), profile (3), products (6), search-bar (1 split form), home (1 split form), products (1 split form).
  - `[ngModel]` (split form): **3** across search-bar (1), home (1), products (1).
- **`(ngSubmit)`:** 3 occurrences (login, register, profile).
- **Reactive Forms:** 0 (`FormBuilder`, `FormGroup`, `FormControl`,
  `FormArray`, `ReactiveFormsModule` not used anywhere). ✅ Convention-respecting.
- **Signal Forms:** 0. Stable in v22 but not adopted; respects current
  convention.

### 2.6 HTTP / data layer

- 5 services, all return `Observable<T>` via `HttpClient.{get,post,patch,delete}`
  and `HttpParams` (1 use, in `product.service.ts:31`). ✅.
- RxJS operators in use: `tap` (2), `finalize` (1), `catchError` (1),
  `throwError` (1). Minimal — easy to convert to `httpResource()` later.
- `BehaviorSubject<boolean>` (1): `auth.service.ts:32` → `authenticatedSubject`,
  exposed as `isAuthenticated$` (line 34). Drained by `async` pipe in 3
  templates (`navbar.component.html:19`, `sidebar.component.html:7`,
  `product-detail.component.html:28`).
- `localStorage` keys: `'accessToken'`, `'authUser'`.

### 2.7 RxJS / subscription teardown

- **`takeUntilDestroyed()` occurrences: 18 total** in 9 files.
  - **2 / 18** pass `this.destroyRef` explicitly: `home.component.ts:58,73`.
  - **16 / 18** pass no argument — they rely on being in an injection
    context (constructor or field initializer). **All current call sites
    happen inside method bodies** (`submit()`, `loadProducts()`, etc.),
    which works under Zone.js today but **will throw `NG0203 — Assertion
    not in injection context` under zoneless**.
  - Per-file: `home:58,73`; `login:37`; `register:49`; `products:113,131,258,280`;
    `categories:51,100,114`; `favorites:52,69`; `profile:64,109`;
    `product-detail:41,60,73`.
- **Bare `.subscribe()`:** 1 — `navbar.component.ts:23`
  (`this.authService.logout().subscribe();`). Fire-and-forget; no error
  handling. Cosmetic.

### 2.8 Test infrastructure

- **`*.spec.ts` files in `frontend/src`: 0** (verified via glob).
- **`karma.conf.js`: 0** (verified).
- **`tsconfig.spec.json`: 0** (referenced in `angular.json:110` but missing
  on disk).
- **`angular.json` `test` target:** uses `@angular-devkit/build-angular:karma`
  (`angular.json:104`), polyfills `zone.js` + `zone.js/testing`
  (`angular.json:106-109`).
- **Conclusion:** the test scaffolding is configured but no specs exist.
  Cleanest path: delete the `test` target entirely. **Karma is deprecated
  in v21+**; the v22 default for new projects is Vitest.

### 2.9 Models / utils / guards / interceptors

- 6 plain TS interfaces in `models/` (no decorators, by design).
- 2 utility files: `error.util.ts` (16 lines), `safe-return-url.util.ts`
  (5 lines). Both follow the 2026-08-13 `util.ts` suffix convention
  (ACCEPTED decision).
- 1 functional `CanActivateFn` guard (`guards/auth.guard.ts`).
- 1 functional `HttpInterceptorFn` interceptor
  (`interceptors/auth.interceptor.ts`).

---

## 3. Target state inventory (Angular 22)

### 3.1 Verified v22 facts (sources cited inline)

- **v22 stable release: 2026-06-03**, **v22.1: 2026-07-27.** Verified at
  `angular.dev/events/v22`, InfoQ (2026-08-10), and the local
  `.opencode/skills/angular-22/references/whats-new-in-v22.md`.
- **TypeScript 6 required, Node 22+ (Node 20 dropped, Node 26 supported).**
  Verified at `references/whats-new-in-v22.md` §10 and
  `versions.dev/modernize/angular/angular-18-to-angular-22`.
- **Standalone is the default; `standalone: true` is implicit since v19**
  (writing it is harmless but unnecessary).
  Source: `references/version-timeline.md`.
- **`OnPush` is the default change detection strategy for new components.**
  `Default` was renamed `Eager`. `ng update` preserves old behavior
  by auto-adding `ChangeDetectionStrategy.Eager` to existing components.
  Source: `references/whats-new-in-v22.md` §2.
- **`provideHttpClient()` no longer strictly required** — HTTP client is
  auto-provided in the root injector. `withFetch()` is now a deprecated
  no-op (Fetch is the default backend since v22).
- **`provideZonelessChangeDetection()` is stable** (was developer preview
  in v18, became default for new apps in v21). Existing apps keep Zone.js
  until they opt in.
- **Signal Forms stable** (`@angular/forms/signals`). Reactive and
  template-driven forms remain fully supported.
- **`resource()` / `rxResource()` / `httpResource()` stable** in v22.
  New `chain()` API for dependent resources; resource `id` for SSR caching.
- **`@Service()` decorator** (shorthand for `@Injectable({ providedIn: 'root' })`,
  requires `inject()`-style dependencies, no constructor injection).
- **`injectAsync()`** for lazy/code-split service DI with optional
  `prefetch: onIdle`.
- **`@angular/aria` stable** (12 headless accessible primitives,
  Signal-Forms-compatible).
- **`strictTemplates` enabled by default** for new v22 projects; `ng update`
  preserves old behavior for upgraded projects that didn't already opt in.
- **`paramsInheritanceStrategy` now defaults to `'always'`** — **no
  auto-migration**, manual review required.
- **`canMatch` guard signature gained a third `currentSnapshot` parameter**
  — auto-migrated by `ng update`. Not used by the team today.
- **Webpack-based builders deprecated** in v22 (`@angular-devkit/build-angular`
  webpack builders + `@ngtools/webpack`). Team already on `:application`
  esbuild — no action.
- **Vitest is the default test runner since v21.** Karma fully supported
  but legacy. No specs exist, so simply removing the `test` target is
  the cleanest path.
- **Template compiler gains:** spread/rest in object/array literals and
  function calls in templates, multi-case `@switch` (`@case ('x') @case ('y')`),
  `@default never` and `@default never(entity)` exhaustiveness checks,
  inline arrow functions in `(event)="..."` bindings, comments inside
  element tags, optional chaining semantics match TS (returns `undefined`
  not `null`; migration wraps in `$safeNavigationMigration()` during upgrade).
- **Compiler hard errors (now caught at compile time):** duplicate selectors
  `NG8023`, duplicate input/output/model names `NG1054`.
- **Host directive de-duplication:** automatic; template matches win over
  host-directive matches; duplicate input/output names across host directives
  throw.
- **`@defer (on idle(500ms))`:** idle trigger accepts a timeout.
- **HTTP interceptors are now auto-`untracked()` inside `effect()`** (v22.1)
  — fixes a class of effect re-runs due to signals read inside interceptors.
- **`linkedSignal` accepts a custom setter** (v22.1) — writes flow back
  to the source signal.
- **Toolchain:** TypeScript 6; Node 22+. Webpack builders deprecated.
  Chunk optimization (`NG_BUILD_OPTIMIZE_CHUNKS`) defaults on for prod.
- **Security (SSR):** SSRF/path-hijack hardening in `platform-server` —
  automatic.
- **AI/agent tooling:** Angular CLI MCP server (`devserver.start`/`stop`/`wait_for_build`)
  graduated to stable in v22.1; official **Angular Agent Skills**
  (`angular-developer`, `angular-new-app`) at `github.com/angular/skills`.
  Optional for this team.
- **Explicitly NOT available in v22.0/22.1 (do not hallucinate as shipped):**
  `@boundary` / `@error` template error boundaries (developer preview in
  Q3 2026); selectorless components (verify live before relying on).

### 3.2 Migration debt summary (Angular 18 → 22, code-only)

| # | Item | Files affected | Severity | Phase |
|---|---|---|---|---|
| 1 | `package.json` version bumps (Angular 18.2 → 22.x) | `package.json` lines 14–35, 39, 40–45, 46, 47 | **Required** | Phase 1 |
| 2 | `tsconfig.json` TypeScript bump (5.5 → 6.0) | `tsconfig.json` (only the version ref, not committed) | **Required** | Phase 1 |
| 3 | Bump `Dockerfile` `node:20-alpine` → `node:22-alpine` (Node 20 dropped) | `frontend/Dockerfile:1` | **Required** | Phase 1 |
| 4 | Update `angular-eslint` to 22.x compatible (8.x line) | `package.json` 29–33, 39, 47 | **Required** | Phase 1 |
| 5 | Verify `ng update` schematics: `provideZoneChangeDetection` and `provideRouter` auto-handled. `HttpClientModule` not present. `withFetch()` not called. | `app.config.ts:10-12` | **Required** (verification) | Phase 1 |
| 6 | `provideHttpClient(withInterceptors([...]))` — keep (functional interceptor is the v22 model). | `app.config.ts:12` | No action | — |
| 7 | `standalone: true` redundant (v19+ default) | 15 components | Optional cosmetic | Phase 4 |
| 8 | Change detection: add `ChangeDetectionStrategy.OnPush` to all 15 components **only** when adopting zoneless | 15 files | Conditional | Phase 2 (deferred) |
| 9 | `takeUntilDestroyed()` without `DestroyRef` — 16 call sites will fail under zoneless with `NG0203` | 8 files | Conditional on zoneless | Phase 2 |
| 10 | `BehaviorSubject<boolean>` → `signal<boolean>` | `auth.service.ts:32,34` | Optional | Phase 4 |
| 11 | Remove `async` pipe in 3 templates once `isAuthenticated$` is signalized | `navbar.component.html:19`, `sidebar.component.html:7`, `product-detail.component.html:28` | Conditional on #10 | Phase 4 |
| 12 | Delete `test` target (Karma deprecated; no specs) | `angular.json:103-123`; `package.json` lines 36, 40–45 | Recommended | Phase 1 |
| 13 | `paramsInheritanceStrategy` review (now defaults to `'always'`, no auto-migration) | `app.routes.ts` | **Required manual review** | Phase 1 |
| 14 | `withFetch()` — already not called; no action | `app.config.ts` | No action | — |
| 15 | `canMatch` 3rd `currentSnapshot` parameter — not used | n/a | No action | — |
| 16 | `model()` for two-way bindings currently using `[(ngModel)]` | 5 form-bearing components | Optional, defers to convention | Deferred |
| 17 | Signal Forms | All form components | Optional, defers to convention (`docs/TECH_REQUIREMENTS.md`) | Deferred |
| 18 | `httpResource()` / `resource()` for HTTP | 5 services | Optional | Deferred |
| 19 | `@Service()` for the 5 root services | `services/auth.service.ts`, `category.service.ts`, `product.service.ts`, `favorites.service.ts`, `user.service.ts` | Optional | Phase 4 |
| 20 | `injectAsync()` for code-split DI | n/a (no candidate yet) | Optional | Deferred |
| 21 | `linkedSignal()` | n/a (no candidate yet) | Optional | Deferred |
| 22 | `viewChild()` / `contentChild()` | n/a (no template refs beyond `ngForm`) | Not needed | — |
| 23 | `computed()` for `products.totalPages` | `products.component.ts:83` | Optional | Phase 4 |
| 24 | Normalize `.scss` vs `.css` | 6 components | Cosmetic | Phase 4 |
| 25 | Sidebar component is unused (not imported in `app.component.ts:9`); either wire it or delete | `sidebar.component.ts` + HTML | Cleanup | Phase 4 |
| 26 | Bare `.subscribe()` in navbar logout | `navbar.component.ts:23` | Optional | Phase 4 |
| 27 | `styles.scss:1` uses `@import` (Sass deprecation) — `@use` is the new syntax | `frontend/src/styles.scss:1` | Optional | Phase 4 |
| 28 | `product.ts:20` — `Category` import at the bottom of the file (non-standard) | `frontend/src/app/models/product.ts:20` | Cosmetic | Phase 4 |

---

## 4. Phased migration plan

> **Key rule (per `versions.dev` and confirmed by `angular.dev/update-guide`):**
> **never skip a major.** Angular CLI's `ng update` only moves within one
> major per run; jumping directly skips the schematics that the CLI would
> otherwise apply. Run four hops: `18 → 19 → 20 → 21 → 22`, committing and
> verifying after each.
>
> **Key rule (per `versions.dev` PR checklist):** Zoneless, Signal Forms,
> and the new control-flow / signal-input schematics should land in their
> own commits **separate from the version bumps**. This keeps each diff
> reviewable and each major revertable.
>
> **Decision-compliance (per `AGENTS.md`):** any change that sets precedent
> (e.g., adopting `httpResource`, `@Service`, switching to zoneless, changing
> the form convention) needs a `PROPOSED` row in `docs/architecture.md`
> Decisions log before code lands. The version bumps themselves don't set
> precedent — they're maintenance.

### Phase 1 — `ng update` hops 18 → 19 → 20 → 21 → 22

**Goal:** reach Angular 22 with no functional changes, only what the CLI
applies automatically. Per-hop commit + verify.

**Per-hop checklist:**

1. `git checkout -b chore/ng-update-XX` (one branch per hop).
2. `git status` — must be clean before starting.
3. `npm install` to ensure baseline lockfile consistency.
4. `npx ng update @angular/core@<next> @angular/cli@<next>` — accept
   prompts to run schematics.
5. After schematics apply: review `git diff` carefully. Per the
   `angular-22` skill and verified InfoQ/versions.dev guidance, expect
   `ng update` to auto-apply the following mechanical changes:
   - Add `changeDetection: ChangeDetectionStrategy.Eager` to components
     that didn't previously set a strategy (preserves the v18 default
     until the team opts in).
   - Add `strictTemplates: false` to `tsconfig.json` if not already on,
     to preserve old behavior for upgraded projects that weren't already
     strict-template-enabled. (Note: the team **is** already on
     `strictTemplates: true` per `tsconfig.json:31`, so this is a no-op.)
   - Remove `HttpClientModule` references (none present).
   - Remove `withFetch()` (not called).
   - Rewrite `DOCUMENT` imports from `@angular/common` to `@angular/core`
     (not used).
   - Auto-migrate `canMatch` 3rd param (not used).
6. **Manual checks per hop:**
   - Run `npm run lint` — fix any new lint errors.
   - Run `npm run build` — production build must succeed.
   - Manual smoke: `npm start`, log in, browse `/products`,
     `/categories`, `/favorites`, `/profile`, `/products/:id`.
   - `git commit -m "chore(deps): ng update to Angular <N>"`
     using Conventional Commits per `docs/git-workflow.md`.
   - Open PR per `docs/git-workflow.md` (squash into `develop`).

**Per-hop specifics:**

- **18 → 19 (5 steps).** Node 18.19+/20.11+/22, TS 5.5–5.8. Standalone
  becomes default; no `standalone: true` migration is run by the CLI
  (writing it remains valid). `linkedSignal`/`resource` arrive (experimental).
  *Verify:* build + lint + smoke.
- **19 → 20 (7 steps).** Node 20.19+/22.12+/24, TS 5.8. `DOCUMENT` token
  move (none used). Stricter host binding expressions (compiler errors
  instead of silent fail). `*ngIf`/`*ngFor`/`*ngSwitch` officially
  deprecated — none used. Zoneless developer preview (`--zoneless`).
  *Verify:* build + lint + smoke.
- **20 → 21 (7 steps).** Node 20.19+/22.12+/24, TS 5.9. New projects
  default to zoneless (existing app stays on Zone until opted in). Vitest
  becomes default test runner. APIs deprecated since v19 are removed
  (none used by us). Signal Forms experimental.
  *Verify:* build + lint + smoke.
- **21 → 22 (6 steps).** **TS 6 required, Node 22+ (Node 20 dropped).**
  OnPush default for new components; CLI auto-adds `Eager` to existing
  components to preserve behavior. `paramsInheritanceStrategy` now
  defaults to `'always'` — **no auto-migration**. Signal Forms and
  resource APIs stable. Angular Aria stable.
  *Verify:* build + lint + smoke.

**`paramsInheritanceStrategy` manual review (during 21 → 22 hop):**

The team currently has the default behavior, which changes from
`'emptyOnly'` to `'always'` in v22. The team has **no nested route params
that rely on the old `emptyOnly` semantics** — every route is either
top-level (`'products/:id'` is the only param route and it's not nested)
or it doesn't read params. Confirm by reading `app.routes.ts` and
auditing each `loadComponent` for `ActivatedRoute.paramMap` reads:
- `product-detail.component.ts:19` reads `route.snapshot.paramMap.get('id')`
  for the route's own `:id` segment. Not parent-inheritance-dependent.
- No other component reads route params.

→ **No code change needed.** Document this in the PR description for the
21 → 22 hop so reviewers don't have to redo the audit.

**Test-target cleanup (in the 21 → 22 hop, in the same commit):**

Since the team has zero specs and no `karma.conf.js`, drop the test target
outright:

- Delete `frontend/angular.json` lines 103–123 (the entire `test:` block).
- Delete from `frontend/package.json`:
  - `@types/jasmine` (line 36)
  - `jasmine-core` (line 40)
  - `karma`, `karma-chrome-launcher`, `karma-coverage`, `karma-jasmine`,
    `karma-jasmine-html-reporter` (lines 41–45)
- `npm install` to update `package-lock.json`.

If the team wants to keep `ng test` working in the future, switch the
builder to `@angular/build:test` and adopt Vitest in a separate, dedicated
PR (out of scope for the version bump).

### Phase 2 — Zoneless opt-in (separate PR)

> **Status:** PROPOSED — awaiting team review per decision-compliance skill.
> Add a `PROPOSED` row to `docs/architecture.md` Decisions log before
> this PR opens.

**Goal:** remove Zone.js dependency, simplify change detection,
improve Core Web Vitals.

**Steps:**

1. **PR title:** `chore(perf): adopt zoneless change detection (Angular 22)`.
2. **Branch:** `chore/zoneless-angular-22`.
3. **Changes:**
   - `app.config.ts:10` — replace
     `provideZoneChangeDetection({ eventCoalescing: true })` with
     `provideZonelessChangeDetection()`.
   - `angular.json:45-47` — remove `zone.js` from `polyfills`.
   - `angular.json:106-109` — already removed in Phase 1 (test target
     deleted). If not, also remove from test polyfills.
   - `package.json:25` — `npm uninstall zone.js`. Remove the dep.
   - Add `changeDetection: ChangeDetectionStrategy.OnPush` to all 15
     components (mechanical; per `angular-22` skill §"OnPush" — new code
     needs neither `Default` nor `OnPush` written out, but the team is
     migrating existing components so adding `OnPush` explicitly is the
     safe, reviewable move).
4. **Critical fix — `takeUntilDestroyed()` with explicit `DestroyRef`:**
   Every call site in 8 files (16 call sites — see §2.7) currently
   relies on being in an injection context (which is the case under
   Zone.js but will throw `NG0203` under zoneless).
   - Add `private readonly destroyRef = inject(DestroyRef);` to each
     affected component.
   - Change every `takeUntilDestroyed()` (no args) to
     `takeUntilDestroyed(this.destroyRef)`.
5. **Audit reactive forms:** the team uses **template-driven forms**
   (`ngModel`), not Reactive Forms. Per `angular.dev/guide/zoneless`,
   the reactive-forms warning doesn't apply — `ngModel` updates already
   notify via `AsyncPipe`-like mechanisms through the forms module.
   Confirm by running `npm start` and exercising login/register/profile.
6. **Verify:**
   - `npm run build` — production build green.
   - `npm start` + manual smoke (login, register, products CRUD,
     favorites toggle, profile password change, search debounce,
     category filter).
   - No console errors; no missed change-detection (e.g., a button
     that doesn't toggle its loading state).
   - Confirm production bundle is smaller (zone.js was ~30 kB gzip).

**Risk:** medium. The two failure modes are (a) `NG0203` from
`takeUntilDestroyed()` calls outside injection context — addressed
mechanically above; and (b) a third-party lib that relies on Zone.js
patching. This team's deps (`@angular/common`, `@angular/router`,
`@angular/forms`, `bootstrap`, `rxjs`) are all signal/Zone-aware.

**Rollback:** revert the PR. The intermediate state is git-revertable
because no other changes are bundled in.

### Phase 3 — Cleanup & quality (separate small PRs)

> **Optional.** Land after Phase 2 is stable in production.

- **Auth signal migration.** Convert `BehaviorSubject<boolean>` in
  `auth.service.ts:32,34` to `signal<boolean>` (or `linkedSignal()` if
  writes need to flow back to localStorage). Update 3 templates
  (`navbar.component.html:19`, `sidebar.component.html:7`,
  `product-detail.component.html:28`) to drop the `async` pipe and
  read the signal directly.
- **Bare `.subscribe()` cleanup** in `navbar.component.ts:23`.
  Wrap in error handler or use `firstValueFrom`.
- **Drop redundant `standalone: true`** in all 15 components (it's
  implicit since v19). Pure cosmetic; lets the linter enforce the
  modern shape.
- **`computed()` for `products.totalPages`**
  (`products.component.ts:83`) — replace manual `signal(0)` mutation
  in `loadProducts` with `computed(() => Math.ceil(this.total() / this.pageSize()))`.
- **Style extension normalization** — pick one of `.scss` or `.css`
  for all 15 components; align `styles.scss:1` to `@use` syntax
  (Sass deprecation).
- **Sidebar cleanup** — wire it into `app.component.html` or delete it.
- **`product.ts:20` import placement** — move `import { Category }`
  to the top of the file.

### Phase 4 — Optional adoption of new APIs (separate PRs each, with `docs/architecture.md` decision records)

Each of these sets precedent and therefore requires a `PROPOSED` decision
record before code lands (per `AGENTS.md` decision-compliance skill):

1. **`@Service()` for the 5 root services** — replaces
   `@Injectable({ providedIn: 'root' })`. All 5 services already use
   `inject()` so the migration is mechanical. Records in
   `docs/architecture.md` Decisions log.
2. **`httpResource()` for data fetching** — replaces the
   `Observable<T>`-returning services with signal-backed resources.
   Largest behavioral change: components stop calling `.subscribe()`
   and just read `resource.value()`, `.isLoading()`, `.error()`. Saves
   ~14 subscribe/takeUntilDestroyed patterns across 5 pages. Records in
   `docs/architecture.md` Decisions log. **Verify against
   `references/whats-new-in-v22.md` §1.3** — `chain()` and resource
   `id` are new in v22.
3. **Signal Forms opt-in** — only if the team revisits the
   template-driven convention (`docs/TECH_REQUIREMENTS.md` §Forms).
   Would require updating `docs/TECH_REQUIREMENTS.md` and the
   corresponding row in `docs/architecture.md` Decisions log.
4. **`model()` for two-way bindings** in the 5 form-bearing components
   that currently use `[(ngModel)]`. **Verify against
   `references/whats-new-in-v22.md`** — `model()` is stable since v19,
   fully compatible with template-driven forms via `[ngModel]` /
   `(ngModelChange)`. Adoption is independent of Signal Forms.
5. **`injectAsync()`** for code-split service DI. No candidate in
   current code; defer until a feature justifies it.
6. **`@angular/aria` adoption** — consider for the `search-bar` and
   `product-card` components (combobox / listbox patterns). Stable
   in v22.

---

## 5. Verification matrix (every phase)

| Check | Command / action | Pass criterion |
|---|---|---|
| Lint clean | `npm run lint` | 0 errors, 0 new warnings |
| Build clean (production) | `npm run build` | Exits 0; no `NG` errors; bundle size within `angular.json` budgets (initial 1MB warn / 500kB warn; anyComponentStyle 4kB error / 2kB warn) |
| Build clean (development) | `npm run build -- --configuration development` | Exits 0 |
| Smoke test (login + 4 protected routes) | `npm start`, log in via `/login`, browse `/products`, `/categories`, `/favorites`, `/profile` | No console errors; route guards work; HTTP interceptor attaches JWT; logout clears session |
| Search debounce | Type in home search bar | 300 ms debounce fires once; loading signal flips; results render |
| Category filter | Pick a category in home | Same as above with category signal |
| Product CRUD | Create / edit / delete from `/products` | Optimistic UI updates; backend persists on success; errors surface via `errorMsg` signal |
| Favorites toggle | Click heart on `/products/:id` or product card | Toggles; persists; `async` pipe (or signal) reflects state |
| Profile password change | Change password from `/profile` | Validates; on success shows confirmation; on error surfaces message |
| Auth interceptor 401 | Manually expire JWT in localStorage and call a protected API | Clears session, redirects to `/login` with `returnUrl` query param |

---

## 6. Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| `ng update` skips a major; loses schematics | Low (we control the per-hop commands) | High (hidden incompatibilities) | Per-hop branch + commit; never skip |
| Third-party lib not yet Angular 22 compatible | Low (only `bootstrap` is third-party; `@angular-eslint/*` has a 22.x line) | Medium | Check `npm ls @angular/core` after each hop; pin to compatible versions |
| Zoneless breaks a CD path (Phase 2) | Medium | Medium | Phase 2 is its own PR; mechanical `takeUntilDestroyed(this.destroyRef)` sweep addresses the most common failure (`NG0203`); manual smoke matrix covers the rest |
| Template-driven `ngModel` doesn't notify CD under zoneless (Phase 2) | Low | Medium | Per `angular.dev/guide/zoneless`, ngModel integrates with CD notifications. If a regression appears, fall back to a manual `markForCheck()` in the affected handler; consider converting to `model()` (Phase 4 #4) |
| `paramsInheritanceStrategy` change introduces a hidden read of a parent param we don't know about | Low | Low | Audit confirms only `product-detail.component.ts` reads params, and only its own `:id` segment |
| Webpack-based build is on a deprecated path | None (already on `:application`) | n/a | None |
| Karma scaffolding trips CI or devs | Medium (annoyance) | Low | Delete the test target in Phase 1 |
| `app.config.ts:10` `provideZoneChangeDetection` becomes a warning/error after a hop | Low | Low | It's still exported in v22; auto-migration leaves it alone unless zoneless is adopted |
| TypeScript 6 strictness surfaces hidden `any` or unused vars | Medium | Low | `tsconfig.json` is already strict; fix any surfaced errors per-hop |

---

## 7. Toolchain bump matrix

| Hop | Node | TypeScript | RxJS | zone.js | `@angular-eslint` | ESLint | typescript-eslint | Notes |
|---|---|---|---|---|---|---|---|---|
| 18 → 19 | 18.19+/20.11+/22 | 5.5–5.8 | ≤ 7.8 | 0.14.x | 18.x | 8.x | 7.x | — |
| 19 → 20 | 20.19+/22.12+/24 | 5.8 | ≤ 7.8 | 0.14.x | 19.x | 8.x | 7.x/8.x | — |
| 20 → 21 | 20.19+/22.12+/24 | 5.9 | ≤ 7.8 | 0.14.x → optional drop | 20.x | 8.x | 8.x | Vitest becomes default |
| 21 → 22 | **22+** (20 dropped) | **6.0** (5.9 dropped) | ≤ 22-compat | optional drop | 22.x | 9.x | 8.x | TypeScript 6 jump |

Source: `versions.dev/modernize/angular/angular-18-to-angular-22`,
`.opencode/skills/angular-22/references/whats-new-in-v22.md` §10.

**CI action:** bump the CI node version to `node:22-alpine` in the same
PR as the `frontend/Dockerfile:1` change. `frontend/Dockerfile:1` currently
reads `FROM node:20-alpine` — must become `node:22-alpine` to satisfy
v22's requirement.

---

## 8. References

### Local (this repo)

- `AGENTS.md` — governance hierarchy, hard rules, decision-compliance skill
- `docs/architecture.md` — stack, conventions, decisions log
- `docs/git-workflow.md` — branches, commits, PRs, merge strategy
- `docs/security.md` — secrets, env files, scanning
- `docs/TECH_REQUIREMENTS.md` — what pages/components/services must exist;
  template-driven forms convention
- `frontend/package.json` — version of record
- `frontend/angular.json` — builders, polyfills, test target
- `frontend/tsconfig.json` — strict templates already on
- `frontend/Dockerfile` — Node 20-alpine (must become 22-alpine)
- `.opencode/skills/angular-22/` — local skill, references verified

### Verified live (cited inline above)

- `https://angular.dev/events/v22` — v22 release event page
- `https://angular.dev/update-guide` — official update guide (interactive)
- `https://angular.dev/guide/zoneless` — zoneless requirements,
  `takeUntilDestroyed` context rules, reactive forms caveats
- `https://angular.dev/api/core/provideZonelessChangeDetection` — provider
  API
- `https://blog.angular.dev/announcing-angular-v22-c52bb83a4664` —
  official v22 announcement (snippet via DuckDuckGo; direct fetch 403)
- `https://www.infoq.com/news/2026/08/angular-v22-released/` — InfoQ
  v22 coverage (2026-08-10); details on Signal Forms, Resource, Aria,
  OnPush default, TypeScript 6, Node 22+
- `https://blog.codewithahsan.dev/whats-new-angular-v22/` — practical
  v22 tour (verified API examples for OnPush-default, Signal Forms,
  `httpResource`, templates, `@Service`, Aria)
- `https://www.wasimshaikh.com/tools/angular-upgrade-planner/18-to-22` —
  per-hop checklist (Node/TS requirements, breaking changes, deprecations)
- `https://versions.dev/modernize/angular/angular-18-to-angular-22` —
  the "upgrade one major at a time" rule, AI-assisted workflow prompt,
  PR review checklist, rollback strategy

---

## 9. Decision-compliance record (PROPOSED)

Per `AGENTS.md` and the `decision-compliance` skill at
`.opencode/skills/decision-compliance/SKILL.md`, any change in this plan
that sets precedent requires a `PROPOSED` row in the relevant topic doc's
Decisions log **before** the PR opens. The version bumps themselves
(Phase 1) do not set precedent — they are maintenance. Items below DO set
precedent and need records:

| # | Item | Doc to amend | Status |
|---|---|---|---|
| 1 | Zoneless opt-in (Phase 2) | `docs/architecture.md` Decisions log | PROPOSED — open in this PR |
| 2 | Drop Karma test target (Phase 1) | `docs/architecture.md` Decisions log (or `docs/TECH_REQUIREMENTS.md` if testing is mandated) | PROPOSED — confirm no spec mandate first |
| 3 | `@Service()` adoption (Phase 4 #1) | `docs/architecture.md` Decisions log | PROPOSED — defer until Phase 4 |
| 4 | `httpResource()` adoption (Phase 4 #2) | `docs/architecture.md` Decisions log | PROPOSED — defer until Phase 4 |
| 5 | Signal Forms opt-in (Phase 4 #3) | `docs/TECH_REQUIREMENTS.md` §Forms **and** `docs/architecture.md` Decisions log | PROPOSED — would contradict the 2026-08-13 ACCEPTED template-driven decision; would need to supersede it |
| 6 | `model()` for two-way bindings (Phase 4 #4) | `docs/architecture.md` Decisions log | PROPOSED — defer until Phase 4 |
| 7 | Drop redundant `standalone: true` (Phase 3) | none (cosmetic) | Not precedent-setting |
| 8 | Auth `BehaviorSubject` → signal (Phase 3) | none (internal refactor) | Not precedent-setting |
| 9 | `computed()` for `totalPages` (Phase 3) | none (internal refactor) | Not precedent-setting |
| 10 | Sidebar wire-up vs delete (Phase 3) | none (cleanup) | Not precedent-setting |

**Until the team explicitly accepts each `PROPOSED` row, it stays
`PROPOSED`. Do not mark a record `ACCEPTED` without explicit user/team
approval (per `AGENTS.md` §"Hard rules").**

---

## 10. Timeline suggestion (one-week sprint, 5 frontend devs)

This is a rough sketch for sprint planning; the actual calendar is up to
the team. The version bumps can in principle be split across the team by
hop, but a single integrator per hop is recommended to keep the diff
focused and reviewable.

| Day | Work | Owner | PR |
|---|---|---|---|
| Day 1 AM | 18 → 19 hop (per-hop checklist) | Integrator A | `chore/deps-angular-19` |
| Day 1 PM | 19 → 20 hop | Integrator A | `chore/deps-angular-20` |
| Day 2 AM | 20 → 21 hop + Karma drop | Integrator A | `chore/deps-angular-21-drop-karma` |
| Day 2 PM | 21 → 22 hop + Node 22 + TS 6 + Dockerfile bump | Integrator A | `chore/deps-angular-22` |
| Day 3 | Optional zoneless PR (Phase 2) | Integrator B | `chore/zoneless-angular-22` |
| Day 4 | Cleanup PR (Phase 3) | Integrator C | `chore/post-v22-cleanups` |
| Day 5 | Reserve / buffer / Phase 4 prep | n/a | n/a |

The four version hops + Karma drop + Dockerfile + CI together are
**~3 PRs**. Zoneless is **+1 PR**. Phase 3 cleanup is **+1 PR**. Total:
**~5 PRs** to fully land Angular 22 + zoneless + cleanup.

---

## 11. Open questions for the team

1. **Zoneless in this sprint or next?** Affects whether Phase 2 lands
   now or in a follow-up sprint.
2. **Drop Karma or migrate to Vitest?** No specs exist either way. Vitest
   is the v22 default; the team may want to keep `ng test` working for
   future spec work. Decision: drop for now (less code), revisit when
   specs are actually needed.
3. **Sidebar: wire up or delete?** It's currently dead code
   (`app.component.ts:9` doesn't import it).
4. **Style extension convention?** `.scss` (current majority) or `.css`?
   Pick one for new components going forward.
5. **Signal Forms — out of scope for this migration, or revisit the
   template-driven convention decision?** Per `docs/TECH_REQUIREMENTS.md`
   and the 2026-08-13 ACCEPTED decision log entry, **template-driven is
   the convention**. Any change to that requires a new `PROPOSED` decision
   that supersedes the prior one.
6. **`@Service()` vs `@Injectable({ providedIn: 'root' })`** — keep the
   current decorator or adopt `@Service()`? Pure stylistic for now; can
   wait.

---

## 12. Appendix: per-file change list (mechanical, Phase 1 + 2)

The following diffs are mechanical and don't set precedent. They should
land in Phase 1 (version bumps) and Phase 2 (zoneless).

### Phase 1 (per hop, via `ng update`)

- `frontend/package.json` — version bumps (handled by `ng update`).
- `frontend/tsconfig.json` — `strictTemplates` already true; no change.
- `frontend/Dockerfile` — bump `node:20-alpine` → `node:22-alpine` (line 1)
  in the 21 → 22 hop commit.
- `.github/workflows/*.yml` (if any reference Node version) — align with
  `node:22-alpine`.
- `frontend/angular.json` — delete `test:` block (lines 103–123) in
  the 21 → 22 hop.
- `frontend/package.json` — delete Karma/Jasmine deps (lines 36, 40–45)
  in the same commit.

### Phase 2 (zoneless, separate PR)

- `frontend/src/app/app.config.ts:10` —
  `provideZoneChangeDetection({ eventCoalescing: true })` →
  `provideZonelessChangeDetection()`.
- `frontend/angular.json:45-47` — remove `zone.js` from polyfills.
- `frontend/package.json:25` — `npm uninstall zone.js`.
- **15 components** — add `changeDetection: ChangeDetectionStrategy.OnPush`
  to each `@Component({...})` block. (The team can also opt to drop
  `standalone: true` at the same time, since both are now implicit — but
  that's an orthogonal cleanup, keep it separate.)
- **8 files / 16 call sites** — add `private readonly destroyRef = inject(DestroyRef);`
  to each component that calls `takeUntilDestroyed()` without an arg,
  then change each `takeUntilDestroyed()` → `takeUntilDestroyed(this.destroyRef)`:
  - `frontend/src/app/pages/login/login.component.ts:37`
  - `frontend/src/app/pages/register/register.component.ts:49`
  - `frontend/src/app/pages/products/products.component.ts:113, 131, 258, 280`
  - `frontend/src/app/pages/categories/categories.component.ts:51, 100, 114`
  - `frontend/src/app/pages/favorites/favorites.component.ts:52, 69`
  - `frontend/src/app/pages/profile/profile.component.ts:64, 109`
  - `frontend/src/app/pages/product-detail/product-detail.component.ts:41, 60, 73`
  - (`home.component.ts` already passes `this.destroyRef`; no change.)

### Phase 3 (cleanup, separate small PR)

- `frontend/src/app/services/auth.service.ts:32, 34` — `BehaviorSubject<boolean>` → `signal<boolean>` (or `linkedSignal()` if writes should
  persist back to localStorage). Update 3 templates to drop `async` pipe:
  `navbar.component.html:19`, `sidebar.component.html:7`, `product-detail.component.html:28`.
- `frontend/src/app/components/layout/navbar/navbar.component.ts:23` —
  replace bare `.subscribe()` with `firstValueFrom()` + error handler.
- `frontend/src/app/pages/products/products.component.ts:83` — `signal(0)` →
  `computed(() => Math.ceil(this.total() / this.pageSize()))`.
- 15 components — drop redundant `standalone: true` (cosmetic).
- 6 components — align `.css` / `.scss` extension choice.
- `frontend/src/app/components/layout/sidebar/` — wire into
  `app.component.html` or delete.
- `frontend/src/app/models/product.ts:20` — move `import` to top.
- `frontend/src/styles.scss:1` — `@import` → `@use`.

---

*End of plan. Total: 12 sections, 4 phases, ~5 PRs, ~1–4 days for the
version hops + 1–2 days for zoneless + cleanup. Template-driven forms
are preserved; all changes that would contradict a written constraint
are flagged `PROPOSED` for the team's decision-compliance process.*
