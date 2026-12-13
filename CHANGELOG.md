# Decision log — Weather Dashboard (Task 1)

## 2026-12-12 — App sketch: components & state

- **Did:** Agreed on component tree and where state lives before Feature 2 implementation.
- **Options considered:** Decomposition (SearchBar / WeatherCard / SavedLocations / ErrorBoundary); search+units in App vs SearchBar-only; `useState` vs `useReducer` for the saved-locations collection + per-item fetch lifecycle; Add button placement (WeatherCard vs SavedLocations vs App). Reading: `docs/hooks.md`, React Error Boundary docs, task Feature 4–6.
- **Decision & justification:** Components: `ErrorBoundary` wraps the app (with a Throw demo button inside children); `SearchBar` (controlled city + units + submit); `WeatherCard` (current search loading/error/data + **Add** calling `onAdd` → `dispatch(add)`); `SavedLocations` (list, remove, per-item refetch). Search/units and current-search result live in `App` via `useState` (or a small search hook) so the card and Add share one result; submit only updates trigger state — fetch runs in `useEffect` with cleanup. Saved list + per-item `idle → loading → success/error` uses **`useReducer`** — many related transitions stay predictable and are easier to unit-test than several `setState`s. Persist later via `useLocalStorage` with a single source of truth (reducer at runtime, sync out to storage).
- **Concepts explained:** Controlled inputs; lifting state; reducer for multi-step collection updates; `useEffect` as the place for search/refetch network work; Error Boundary placement.
- **TODO:** Feature 2 (layout + search + units); wire `useLocalStorage` when Feature 5; testing strategy still open.

## 2026-12-12 — Feature 2: layout, search, units

- **Did:** Added `SearchBar` + `UnitsSelector`, results-area `WeatherCard` placeholder, shared types (`Units`, `SubmittedSearch`, `SavedLocation`), App state for controlled city/units and last submitted search (no network yet). Layout CSS. App tests for controlled input + units + submit. After `/review`: one `submitted` object instead of two states; `WeatherCard` uses `div`/`article` (not nested `section`); `UnitsSelector` maps over unit options.
- **Options considered:** Decomposition already logged; review follow-ups — related submitted state as one object vs two `useState`s; WeatherCard element semantics; duplicated radios vs map.
- **Decision & justification:** Search/units state in `App`; submit stores `{ city, units }` for the results area — fetch deferred to Feature 3/6 via `useEffect`. Related submitted fields live in one state object so they update together.
- **Concepts explained:** Controlled inputs; lifting state; related state as one object; form `preventDefault` + submit button.
- **Skills used:** /review
- **TODO:** Feature 3+6 fetch/loading/error; Features 4–5, 7–8.

## 2026-12-12 — Feature 3+6: fetch via useEffect

- **Did:** Open-Meteo geocoding + forecast API module; custom `useWeatherSearch` hook — submit sets loading + `submitted`, `useEffect` fetches with AbortController cleanup; loading / human-readable error / success UI in `WeatherCard`; temps normalized to `tempC` and formatted for metric/imperial; Vitest mocks for success and not-found. After `/review`: loading UI only for `status === 'loading'`; validate forecast `temperature_2m` / `weather_code` are numbers before use.
- **Options considered:** Fetch in submit handler vs `useEffect` (task requires effects for search); sync `setState` at effect start vs set loading in the submit event (oxlint `set-state-in-effect`); keep logic in `App` vs extract `useWeatherSearch`.
- **Decision & justification:** Submit sets loading and trigger state; the effect owns the network work and cleanup so stale responses cannot update state after unmount or a newer search. Hook keeps `App` thin and lint-clean.
- **Concepts explained:** `useEffect` + AbortController; trigger state vs request lifecycle; setting request UI state from the event, not synchronously inside the effect; typed API errors without noisy console output.
- **Skills used:** /review
- **TODO:** Feature 4 saved list + reducer; Feature 5 `useLocalStorage`; Features 7–8.

## 2026-12-12 — Feature 4: saved locations + reducer

- **Did:** Pure `savedLocationsReducer` (add/remove/refetch lifecycle); `useSavedLocations` with per-item refetch via `useEffect` + AbortController map; `SavedLocations` / `SavedLocationItem`; Add on `WeatherCard`; `fetchWeatherSnapshot` for coordinate refetch; reducer unit tests + App add/remove test. After `/review`: ignore aborted successes in `.then` (search + saved refetch); keep cached temp visible while refreshing; single empty state in `WeatherCard`.
- **Options considered:** State tool already decided (`useReducer`); refetch in click handler vs `useEffect` (task Feature 6).
- **Decision & justification:** `refetch_requested` sets `loading`; an effect watches loading items and fetches by coordinates so cleanup/abort stay consistent with search fetches.
- **Concepts explained:** Pure reducers; in-flight request tracking with a ref; deriving “already saved” from coordinates.
- **Skills used:** /review
- **TODO:** Feature 5 `useLocalStorage`; Features 7–8.

## 2026-12-12 — Feature 5: useLocalStorage persistence

- **Did:** Custom `useLocalStorage` (read initial once + `persist` writer); wire into `useSavedLocations` with reducer as runtime source of truth; normalize stored payloads (drop corrupt rows, clear in-flight `loading` on reload); unit tests for storage/normalize + App remount restore test. After `/review`: reserved error slot (no layout jump); validate `weather` shape; skip `persist` when LS JSON is unchanged.
- **Options considered:** Second `useState` inside storage vs reducer-as-source + persist effect; write-only persist avoids `setState` in effects.
- **Decision & justification:** Reducer stays the source of truth; `useLocalStorage` hydrates once and persists after each locations change so reload keeps the saved list without duplicating app state.
- **Concepts explained:** Custom hooks; lazy `useReducer` init; sanitizing persisted data before hydrate.
- **Skills used:** /review
- **TODO:** Feature 7 Error Boundary; Feature 8 broader coverage / testing strategy.

## 2026-12-13 — Feature 7: Error Boundary

- **Did:** Class `ErrorBoundary` with fallback UI + `console.error` in `componentDidCatch`; `ThrowErrorButton` demo trigger inside the boundary; Try again reset; styles; unit tests for catch / log / recover. After `/review`: drop redundant `declare state`; move Throw into a bottom `<details>`; keep the page title outside the boundary.
- **Options considered:** Where the boundary sits (title outside vs wrap all of `main`); Throw button placement (top vs bottom `<details>`); how to declare class `state`.
- **Decision & justification:** Boundary wraps the interactive dashboard so a thrown render error shows fallback instead of a blank page, while the title stays visible; demo trigger lives in a collapsed details block at the bottom so it does not dominate the UI.
- **Concepts explained:** Class-only Error Boundaries; `getDerivedStateFromError` vs `componentDidCatch`; throwing during render to demo the boundary.
- **Skills used:** /review
- **TODO:** Feature 8 coverage thresholds + remaining behavior tests.

## 2026-12-13 — Feature 8: tests & coverage

- **Did:** Confirmed Vitest thresholds (statements/lines ≥80%, branches/functions ≥50%); added API unit tests, temperature util tests, saved-location Refresh flow, imperial search display; network stays mocked via Vitest `fetch` stubs.
- **Options considered:** What to cover with RTL vs pure unit tests; Vitest mocks vs MSW for the network.
- **Decision & justification:** Keep user-visible flows in RTL (search/save/refresh/persist/error boundary) and pure logic in unit tests (reducer, `useLocalStorage`, Open-Meteo helpers, temperature) with Vitest `fetch` mocks — stable, no real network, matches how the app is graded.
- **Concepts explained:** Coverage thresholds vs meaningful tests; mocking at the `fetch` boundary.
- **TODO:** Deploy + PR into `functional-components`.

## 2026-12-13 — Deploy: GitHub Pages

- **Did:** Chose GitHub Pages for hosting; set Vite production `base` to `/rss-react/task-1-weather/`; workflow publishes into `gh-pages` under that folder with `keep_files` so later tasks can sit beside it; root `pages/index.html` lists deployed tasks.
- **Options considered:** GitHub Pages vs Vercel vs Netlify; URL naming — module branch name vs product topic vs `task-N` vs hybrid `task-N-topic`. Criteria: one repo for Tasks 1–8, stable links across tasks, readable PR URLs, no conflict with course rules (deploy + link only).
- **Decision & justification:** GitHub Pages — keep everything in one place with the repository. Hybrid paths (`task-1-weather`, then `task-2-routing`, …) plus an index at `/rss-react/` so each task keeps its own URL.
- **Concepts explained:** Vite `base` for project Pages subpaths; multi-folder `gh-pages` publish that does not wipe earlier tasks.
- **TODO:** Pages source = branch `gh-pages`; push branch; open PR into `functional-components` with live link.
