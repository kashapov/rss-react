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
