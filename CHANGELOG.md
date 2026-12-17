# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Router choice

- **Did:** Chose stack direction for Task 2+; no feature code yet.
- **Options considered:** React Router vs TanStack Router; if RR — declarative vs data. Criteria: familiarity at work, how widely teammates understand it, fit with later client state (Zustand). Reading: `docs/router.md`, `docs/TASK.md` decision points.
- **Decision & justification:** React Router in declarative mode — used at work and more people know it; Zustand later for the same reason (familiar, lighter to maintain).
- **Concepts explained:** RR vs TanStack API surface; declarative vs data mode; library paths (RR/Zustand/TQ vs TanStack stack vs RTK).
- **TODO:** URL schema for page / search / selected character; then layout + routes.

## 2026-12-16 — URL schema

- **Did:** Locked URL shape for list + detail; no feature code yet.
- **Options considered:** path+query vs path segments vs all-query. Criteria: shareability, master-detail via Outlet, reset page on search, familiarity. Reading: `docs/router.md` (URL values, useParams, useSearchParams).
- **Decision & justification:** `/character/:id?page=&search=` (list without selection: `/?page=&search=`) — closer to resource-style URLs like on work projects.
- **Concepts explained:** SPA routes are not REST, but putting the resource id in the path is a common REST-like URL habit; page/search stay as query filters.
- **TODO:** Approve layout/routes slice (Outlet, About, 404, nav), then implement.

## 2026-12-16 — Layout, About, 404

- **Did:** Installed `react-router-dom`; declarative `BrowserRouter` + nested routes; `AppLayout` nav; `HomePage` catalog shell with detail `Outlet` and `page` default; About + 404; smoke route tests.
- **Options considered:** Layout tree with two-level Outlet vs flat pages. Criteria from prior URL/router decisions.
- **Decision & justification:** Nested layout as approved — list shell + child `character/:id`, About/404 as siblings under shared nav.
- **Concepts explained:** Pathless layout route; keep query on Close via `to={{ pathname, search }}`; never bypass router with raw `<a href>` for in-app nav.
- **TODO:** Style polish (separate commit); Feature 3+5 list + search; Feature 4 detail fetch.
- **Note:** Review cleanup — detail smoke link keeps current searchParams; DetailEmptyState inlined in `App.tsx`; no further CSS file split.

## 2026-12-16 — UI polish (Task 1-like) + CSS Modules

- **Did:** Shared design tokens (DM Sans, teal accent, soft gradient bg); sticky header; component styles via CSS Modules; global file kept for `:root` + reset only.
- **Options considered:** Global CSS (Task 1 style) vs CSS Modules vs global+BEM. Criteria: collisions, overrides, familiarity, deadline.
- **Decision & justification:** CSS Modules — usual work approach; avoids class collisions and accidental overrides. Look stays Task 1-like; style commit separate from layout feat.
- **Concepts explained:** Tokens/reset stay global; layout/UI classes scoped with `*.module.css`.
- **TODO:** Feature 3+5 list + search in URL; Feature 4 real detail fetch.

## 2026-12-16 — List + URL search/pagination

- **Did:** Character list fetch via `src/api/characters.ts` (`useCharacters` + AbortController); search submit writes `search` and resets `page=1`; pagination Previous/Next synced to URL; list links keep query for detail route; pure helpers + smoke tests with mocked fetch.
- **Options considered:** Search-on-type vs submit; where to put fetch (hook vs page). Criteria: URL as source of truth, stale-response safety, testability.
- **Decision & justification:** Search on submit (clear URL updates); fetch in `useCharacters` with abort + stale snapshot loading — same AbortController habit as Task 1. API module named `characters.ts` (resource-oriented; can refactor later if needed).
- **Concepts explained:** Derive loading from stale snapshot (avoid sync setState in effect); CSS Modules for catalog UI; keep `page` always in the query string.
- **TODO:** Feature 4 detail fetch + loading/close; expand Feature 8 tests.

## 2026-12-16 — Master-detail

- **Did:** `useCharacter` + detail pane fetch for `/character/:id`; loading/error/success UI; Close keeps list query; selected list item highlight; smoke test for detail beside list.
- **Options considered:** Reuse list payload vs dedicated detail request. Criteria: URL param as source of truth, loading while details load (Feature 4).
- **Decision & justification:** Dedicated `fetchCharacter` by id — matches shareable detail URL and required loading state; same abort/stale pattern as the list hook.
- **Concepts explained:** Nested Outlet already mounts detail; Close navigates to `/` with preserved search params.
- **TODO:** Expand Feature 8 (pagination behavior tests, coverage); E2E later.

## 2026-12-17 — Unit tests (Feature 8)

- **Did:** Behavior tests for pagination, search→page 1, open/close detail, empty/error paths; API unit tests; shared fetch stub; coverage ≥ thresholds (~97% statements).
- **Options considered:** What to assert (user-visible flows vs internals). Criteria: TASK Feature 8 — routing, pagination, detail; mock network; meet coverage bar.
- **Decision & justification:** RTL + userEvent on real routes with mocked fetch; pure API tests for 404/empty and errors — enough for the bar without testing implementation details.
- **Concepts explained:** Separate list vs detail URL in mocks (`/character?` vs `/character/:id`); coverage thresholds in `vite.config.ts`.
- **TODO:** E2E decision (step 14) then Playwright.

## 2026-12-16 — E2E strategy (deferred)

- **Did:** Nothing in code — scheduling only.
- **Options considered:** Decide E2E scope + Page Object vs inline now vs before Feature 9. Reading: Playwright intro; TASK.md decision points.
- **Decision & justification:** Deferred by student — revisit at Feature 9 (before writing Playwright specs); does not block earlier features.
- **Concepts explained:** Decision is required before E2E implementation, not before routing/layout slices.
- **TODO:** At Feature 9 — choose journeys + Page Object vs inline, then implement.

## 2026-12-17 — E2E strategy (decided)

- **Did:** Locked E2E approach before writing Playwright specs; no E2E code yet this step.
- **Options considered:** Inline specs vs Page Object. Scope: pagination, open/close detail, search, 404 (TASK Feature 9). Reading: Playwright intro + POM docs.
- **Decision & justification:** Page Object — edits in one place; specs read as user journeys; better as the project grows.
- **Concepts explained:** POM holds locators/actions; specs stay journey-focused; both styles satisfy the task.
- **TODO:** Implement Feature 9 with CatalogPage (and light helpers) under `e2e/`; replace example smoke.

## 2026-12-17 — Playwright E2E (Feature 9)

- **Did:** Page Objects (`CatalogPage`, `NotFoundPage`); journeys for pagination, search, open/close detail, 404; removed example smoke; `page.route` API fixture for stable headless runs against `build && preview`.
- **Options considered:** Live API vs mocked routes in E2E. Criteria: TASK journeys, flake resistance, still testing real SPA routing/UI.
- **Decision & justification:** POM as decided; mock API in Playwright routes so CI/local E2E are not blocked by external "Failed to fetch".
- **Concepts explained:** E2E hits the built app; POM keeps specs as journeys; route mocking isolates network without changing production code.
- **TODO:** Deploy + SPA fallback; PR into `routing`.

## 2026-12-17 — Deploy readiness (Pages /routing/)

- **Did:** `BrowserRouter` `basename` from `import.meta.env.BASE_URL` so deep links work under course Pages (`…/routing/`). Documented that SPA fallback `404.html` is produced by the course `pages.yml` on `main` when the `routing_*` CI push succeeds (copies module `index.html` → site `404.html`).
- **Options considered:** Custom deploy workflow vs official course Pages. Criteria: Task 1 experience, SPA reload/deep links, live URL for PR.
- **Decision & justification:** Stick to course Pages workflow on push of `routing_kashapov`; app-side basename is the required SPA fix for nested URLs.
- **Concepts explained:** Vite `--base` (set by CI) ↔ React Router `basename`; GH Pages custom 404 serves the SPA for unknown paths.
- **TODO:** Commit → push branch → wait for CI + Pages; add live link on PR.
