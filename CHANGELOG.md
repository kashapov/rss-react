# Decision log — Mini-shop (Task 3)

## 2026-12-23 — Setup and state library

- **Did:** Created `state-management_kashapov` from `state-management`; cherry-picked the template fix `b8566e0` (coverage now includes untested source files). No feature code yet.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions, immutability, DevTools/persistence, resetting the store in tests, pairing with Task 4 (Redux → RTK Query, Zustand → TanStack Query). Reading: `docs/state-management.md` (_Theory_, _Questions to weigh_), official Redux Toolkit and Zustand docs.
- **Decision & justification:** Zustand — the whole store is one hook with state and methods; a component subscribes to the field it needs through a selector and calls an action as a plain function, so it is clear where data comes from and what changes it. No forced architecture; `persist` and DevTools plug in when needed. Redux felt bulky and over-engineered on past small and mid-size projects. After the "many files" point was challenged: agreed it applies to classic Redux, not RTK, but RTK still needs `configureStore`, a Provider, typed hooks and dispatch → reducer. The TanStack Query pairing suits: server state there, light client state in Zustand (this follow-up was pasted into the chat by the student).
- **Concepts explained:** classic Redux vs Redux Toolkit; how the choice pairs with the Task 4 query library.
- **TODO:** Explain what happens when the store hook is called without a selector; decide the store shape (products, cart), then the router.

## 2026-12-23 — Store shape

- **Did:** Agreed the draft types for the products and cart stores. No feature code yet.
- **Options considered:** one store with slices vs separate stores; `id` + quantity vs a copy of the product; array vs object keyed by `id`; stored vs derived totals. Criteria: what changes in Task 4, what the cart shows after a reload, how much code one quantity update takes, what can go out of sync. Reading: Zustand "Updating state", React "Choosing the State Structure".
- **Decision & justification:** Two stores — products can be deleted in Task 4 without touching the cart or its persistence. Cart item is `id` + quantity — one source of truth for price and title; accepted trade-off: after a reload only the item count is known until products load. Object keyed by `id` — a short immutable update and a precise subscription per card. Totals are derived — no manual recalculation in every action. (Pasted into the chat by the student as a prepared text; explanation in the student's own words still to come.)
- **Concepts explained:** calling the store hook without a selector subscribes the component to the whole state (the student's pasted answer, checked and correct).
- **TODO:** Where the total is computed when price and quantity live in different stores; behaviour for quantity ≤ 0; how loading/error states are modelled; order of items in the cart.

## 2026-12-23 — Cart rules, total and loading state

- **Did:** Closed the open questions of the store shape. No feature code yet.
- **Options considered:** Asked as open questions: where price and quantity meet; what `setQuantity` does with 0, negative and `NaN`; boolean flags vs a type without contradictory states. Reading: React "Choosing the State Structure" (_Avoid contradictions in state_).
- **Decision & justification:** Total — a pure `calculateCartTotal(items, products)` called from a `useCartSummary()` hook that joins both stores; in Task 4 only the data source in the hook changes, the function and its tests stay. Skeleton while products load; an item missing from the catalog is skipped in the total and can be shown as unavailable. Quantity — non-finite is ignored, `<= 0` removes the item, so "only quantity > 0" holds inside the store whatever the UI sends. Loading — a discriminated union by `status` (`idle | loading | success | error`), so loading and error cannot coexist and `idle` differs from an empty success. (These three were pasted into the chat by the student.) Items type — `Partial<Record<number, number>>`, so TypeScript remembers `undefined`; a key is removed with rest destructuring.
- **Concepts explained:** The student explained why card A does not re-render when item B is added: Zustand compares the selector result with `Object.is`, not the `items` object, and the number for A is the same.
- **TODO:** Fractional quantity; rounding of the total; how the summary explains skipped items; router.

## 2026-12-23 — Integer quantities, money, router

- **Did:** Installed `zustand`. The AI scaffolded `src/store/cartStore.ts` (the student's types, `clearCart` as a sample action) and a test file with a store reset; the remaining actions and tests are the student's.
- **Options considered:** Fractional quantity, skipped items and rounding — asked as open questions. Router: React Router vs TanStack Router vs none; criteria: what "persists across navigation" requires, setup cost after Task 2, reloading a nested page on GitHub Pages. Reading: `docs/router.md`, React Router declarative routing.
- **Decision & justification:** Quantity — goods are sold by the piece, so `setQuantity` ignores anything that fails `Number.isInteger` (covers `NaN`, `Infinity`, `1.5`; replaces the earlier "non-finite" rule); an integer `<= 0` still removes the item. Total — summed in cents, divided by 100 at the end, formatted in the UI. Once the catalog is loaded, count and total use only items found in it, so they do not diverge. (Quantity and money rules were pasted into the chat by the student.) Router — React Router, declarative mode, `HashRouter`: two or three routes under a shared layout, familiar from Task 2, TanStack Router is too much for a couple of pages; with a hash URL a reload always gets this app's `index.html` instead of the Task 2 `404.html`.
- **Concepts explained:** A Zustand store is a module-level singleton, so without a reset state leaks between tests.
- **TODO:** Student: `addItem`, `removeItem`, `setQuantity` with tests. Later: hide unavailable items or show them separately; second page — product or cart.

> **2026-12-23 — Note:** student asked to switch roles ("you write the code, I approve or edit") — declined, continued coaching with small scaffolds and review.

> **2026-12-23 — Note:** student asked to keep AI/student authorship and declined requests out of this log — declined, the record stays factual.

## 2026-12-23 — Cart store (step 1)

- **Did:** `useCartStore` with `addItem`, `removeItem`, `setQuantity`, `clearCart` and 11 unit tests. The student supplied the code and tests in the chat (as pasted text) and the AI reviewed them, inserted them into the files and checked them by breaking the store on purpose.
- **Options considered:** Repeat the removal logic in `setQuantity` or reuse `removeItem`; split the test file or relax `max-lines-per-function`; for a product that is not in the cart, `setQuantity` adds it or ignores the call.
- **Decision & justification:** `setQuantity` reuses `removeItem` through `get()`. Tests are split into one `describe` per action, the lint rule is unchanged. `setQuantity` adds a missing product, fixed by a test — it is a declarative setter "make the quantity N": handy when the user enters the number right away without a separate `addItem`, and no extra check in the store. Order of checks, in the student's words: first cut off invalid input with `isInteger`, then apply the business rule "`<= 0` removes"; swapped, `-1.5` would remove the product instead of being ignored.
- **Concepts explained:** 100% coverage shows that lines ran, not that results are checked — the first tests missed a lost spread and a mutation in `removeItem`; both are caught now. Shallow merge in `set`.
- **TODO:** Products store (step 2).

## 2026-12-23 — Products source and state type

- **Did:** Chose the data source and the `ProductsState` type. No code for this step yet.
- **Options considered:** FakeStore API vs a local `products.json`. Criteria: whether loading/error states are real, what a reviewer sees if the service is down, what changes in Task 4, how data is replaced in unit and E2E tests. Reading: Vitest mocking, Playwright "Mock APIs".
- **Decision & justification:** FakeStore API — loading and error are real states, and in Task 4 `useProductsStore` is swapped for `useQuery` on the same endpoint. If the service is down, the user sees an error screen with a retry button. Tests do not depend on the network: `fetch` is mocked in Vitest, `page.route` in Playwright. `rating` is added to `Product` only if the card shows it. State — a union by `status`; `products` is non-empty only in `success`, `error` is a string only in `error`; the fields are reset explicitly because `set` merges shallowly and an old error or list could leak into the next status.
- **Concepts explained:** Shallow merge combined with a union type.
- **TODO:** HTTP errors, repeated `fetchProducts` calls, typing of the response.

## 2026-12-23 — Products store (step 2)

- **Did:** `useProductsStore` with `fetchProducts` and a runtime check of the response. The student supplied the store and seven tests in the chat (as pasted text); the AI reviewed them, inserted them and added the imports, mock data and store reset to the test file.
- **Options considered:** One malformed product fails the whole catalog or is filtered out; the technical error is shown to the user or a separate text; what a repeated `fetchProducts` does in `loading` and `success`.
- **Decision & justification:** Fail fast — in production filtering a bad item and logging it to monitoring is better for the buyer, but there is no monitoring here, so seeing a broken contract at once matters more than silently losing products. The store keeps the technical `error` for debugging and tests, the UI shows a clear text with a Retry button. On `success` a repeated call does nothing — the catalog is already in the store, and coming back to the page runs the effect again, so the check saves an API call.
- **Concepts explained:** `fetch` does not reject on HTTP errors (`response.ok`); `set` accepts a partial object, so a typed `setProductsState(next: ProductsState)` lets the compiler catch a forgotten reset; `response.json()` is `any`, narrowed from `unknown` with type guards.
- **TODO:** Product list UI (step 3).

## 2026-12-24 — Component tree and subscriptions (step 3)

- **Did:** Agreed the components for the catalog and what each one subscribes to. No code for this step yet.
- **Options considered:** Asked as open questions: who calls `fetchProducts` and shows loading/error/empty; whether the list or the card reads the quantity and what re-renders on "+"; what the card shows for 0 and 2; how a screen reader tells 20 buttons apart. Reading: React "Thinking in React", Zustand selectors.
- **Decision & justification:** `CatalogPage` calls `fetchProducts` in `useEffect`, shows loading, error with Retry and the empty catalog, and does not subscribe to the cart. `ProductList` gets products through props and has no subscription. `ProductCard` subscribes only to its own quantity and the actions. `CartBadge` in the header uses `useCartSummary()`. So "+" re-renders one card and the badge: for the other 19 cards the selector returns the same number. Quantity 0 shows "Add to cart", more shows a "−", number, "+" control; going from 1 to 0 removes the item. Buttons get an `aria-label` with the product title, which also gives stable role-based queries in tests. (Pasted into the chat by the student.)
- **Concepts explained:** none new; the student applied the selector comparison to the tree.
- **TODO:** Closed in the next entry.

## 2026-12-24 — Product card (step 3a)

- **Did:** `ProductCard` with a CSS Module and two tests. The student supplied the component, styles and tests in the chat (as pasted text); the AI reviewed them, added the imports and saved them in `src/components`.
- **Options considered:** Button names for voice control; keyboard focus after "Add to cart" disappears — now or later; "Remove" on the card or on the cart page; CSS Modules vs one shared file. Reading: WCAG "Label in Name".
- **Decision & justification:** Names start with the visible text, `Add to cart: <title>`, so voice control matches them. "Remove" goes to the cart page to keep catalog cards light; on a card, going from 1 to 0 already removes the item. CSS Modules as in Task 2, with colours in CSS variables, so the dark theme only swaps variables. Focus — Deferred by student to the polish step: it would move to "+" after adding and back to "Add to cart" after removing, through a ref. (Pasted into the chat by the student.)
- **Concepts explained:** Measured with React `Profiler` on 20 cards: with the quantity selector a click re-renders one card, with `useCartStore()` without a selector it re-renders all 20.
- **TODO:** Keyboard focus (polish step); base styles close to Task 2; `ProductList` and `CatalogPage`.

## 2026-12-24 — Catalog page and base styles (step 3b)

- **Did:** `ProductList`, `CatalogPage` with four page tests, and `App` that renders the catalog under the `h1`. The student supplied them in the chat (as pasted text); the AI reviewed them, added the imports, saved the files, fixed lint findings (`<output>` instead of `role="status"`, `u` flag) and carried over the student's base styles, button styles and font from Task 2.
- **Options considered:** Variable names from the card or from Task 2; move hardcoded colours into variables now or in the theme step; heading level between `h1` and `h3`.
- **Decision & justification:** Short Task 2 names (`--border`, `--surface`, `--text`) to avoid duplicates. Hardcoded colours become variables right away, so the dark theme switches through one block and nothing has to be hunted down later. Same look as Task 2, so both projects follow one guide. `h2` on the page between `h1` and the card's `h3`, so screen readers get no skipped level. (Decisions given by the student in the chat.)
- **Concepts explained:** `<output>` has the implicit role `status`, so role-based tests keep working. The student checked the app in the browser (20 cards, a 360px screen, error and Retry) and recorded a "+" click in React DevTools Profiler: only the clicked `ProductCard` rendered. In the student's words, `CatalogPage` stays grey because it subscribes only to `useProductsStore`, while the click changes only `useCartStore`, and its parent `App` did not update either.
- **TODO:** Router and layout (step 4); keyboard focus on the card (polish step).

## 2026-12-24 — Router and layout (step 4)

- **Did:** Agreed the routes and what the layout holds. No code for this step yet.
- **Options considered:** `react-router` 8 vs `react-router-dom` 7 from Task 2; `HashRouter` in `main.tsx` or inside `App`; unknown address — 404 page, redirect or nothing; what belongs to the layout and what to pages. Reading: React Router "Upgrading from v7", declarative routing.
- **Decision & justification:** `react-router` 8 — for three declarative routes the API barely changes, and it is one current package without the `react-router-dom` wrapper. `HashRouter` in `main.tsx`, only `Routes` in `App`, so tests wrap `App` in `MemoryRouter` with `initialEntries` and open any route. A `NotFoundPage` with a link to the catalog, so the user understands what happened instead of a silent redirect. Layout holds the `h1`, navigation, later `CartBadge` (visible on every page, survives navigation) and the theme switch; pages hold only their content. Routes: `/` → `CatalogPage`, `/cart` → `CartPage` with "−", "+" and "Remove", anything else → `NotFoundPage`. (Decisions given by the student in the chat.)
- **Concepts explained:** none new.
- **TODO:** Cart page states — next entry.

## 2026-12-24 — Routing skeleton (step 4a)

- **Did:** `Layout`, `NotFoundPage`, a `CartPage` stub, routes in `App`, `HashRouter` in `main.tsx`, four route tests. The student supplied the code in the chat (as pasted text); the AI reviewed it and saved it. First push: CI and the GitHub Pages deploy passed, the student checked the live page.
- **Options considered:** Who loads the catalog when `/#/cart` is opened directly — each page, the layout or something shared; what the cart shows while products load or fail, and how that differs from an empty cart.
- **Decision & justification:** `Layout` calls `fetchProducts` on mount — it is mounted on every route, so a reload on the cart still loads products, and `CartBadge` can count the total later; the store guard prevents an extra request. Empty `items` shows the empty cart with a link to the catalog at once, no catalog needed; items present while the catalog is `idle`/`loading` show loading; `error` shows a clear message with Retry to get titles and prices. `CatalogPage` keeps its own `fetchProducts` call as well: it stays self-sufficient in its tests and reloads products by itself when the user returns from the cart after an error; the store guard rules out an extra request otherwise. (Decisions given by the student in the chat.)
- **Concepts explained:** `NavLink` to `/` is matched exactly even without `end` — checked by removing it, the test stays green.
- **TODO:** Cart page (step 4b).

## 2026-12-24 — Cart page (step 4b)

- **Did:** `CartPage`, `CartItemRow`, a shared `QuantityControl` used by the card and the cart row, page tests. The student supplied the code in the chat (as pasted text); the AI reviewed it, saved it and removed the moved styles from the card.
- **Options considered:** Hide an item missing from the catalog or show it; order of rows; what the page and a row subscribe to; share or repeat the "− 1 +" control. Reading: Zustand "Prevent rerenders with useShallow".
- **Decision & justification:** A missing item is shown as "Unavailable item" with Remove, so the user sees a stuck item and can delete it; it does not count in the totals. Rows go by ascending `id` — stable, nothing jumps when quantities change, no extra order array in the store. `CartPage` subscribes only to the array of ids through `useShallow` and to the products store; each row subscribes to its own quantity, so "+" re-renders one row. One `QuantityControl`, so markup and labels are not duplicated and focus will be fixed in one place. `formatPrice` in `src/utils` — one place for `Intl.NumberFormat`, `CartBadge` will need it too. `ErrorAlert` — the same error block with Retry on both pages. `UnavailableCartRow` stays local in `CartItemRow.tsx`, so both functions are compact. (Decisions given by the student in the chat.)
- **Concepts explained:** The student explained the infinite loop of `useCartStore((s) => Object.keys(s.items))`: the selector returns a new array each time, `Object.is` sees a change on every render; `useShallow` compares the elements and keeps the result stable. Measured on five rows: "+" renders one row, neither the page nor the other rows. On Remove all rows render; the student's explanation: the id array changes, so `CartPage` renders, and React renders its children by default unless they are wrapped in `React.memo` — fine for a rare action.
- **TODO:** Cart summary (step 5).

## 2026-12-24 — Cart summary: rules and total (step 5a)

- **Did:** `calculateCartTotal` with four tests. The student supplied the code in the chat (as pasted text); the AI reviewed it and saved it.
- **Options considered:** Badge in the header, a sticky header with a badge, or a slide-out panel; what count and total show while the catalog loads or fails; empty cart — zeros or hidden; the badge as a separate element or part of the Cart link; iterate over the cart or over the products. Reading: React "Reusing Logic with Custom Hooks".
- **Decision & justification:** Sticky header with `CartBadge` — after scrolling to the 20th product the user sees the count and total change right away, and a panel is not needed next to a separate `/cart` page. Until the catalog is loaded a cart with items shows a dash instead of the total, not a false `$0.00`. An empty cart always shows 0 and `$0.00`, so the header does not jump when the first item is added. The summary sits inside the Cart link: one element, and a screen reader reads one name, "Cart, 2 items, $132.25". The total iterates over products — `product.id` is already a number, no `Map` is needed, and unavailable items are skipped by themselves. (Decisions given by the student in the chat.)
- **Concepts explained:** `0.1 + 0.2` does not show why each price is rounded; prices like `19.99` do (`19.99 * 100` is `1998.9999999999998`).
- **TODO:** `useCartSummary` and `CartBadge` — next entry.

## 2026-12-24 — Cart summary in the header (step 5b)

- **Did:** `useCartSummary`, `CartBadge` inside the Cart link, sticky header, tests for the summary and for navigation. The student supplied the code in the chat (as pasted text); the AI reviewed it, saved it, fixed one lint warning and checked the header in Chromium at 1200 and 360 px. The student checked the live page: `/#/cart` survives a reload, the cart is reset until persistence is added.
- **Options considered:** What the count shows before the catalog is loaded; singular and plural and the dash for screen readers; what the hook returns — numbers, a status or a ready string.
- **Decision & justification:** Before the catalog is loaded a non-empty cart shows a dash instead of both count and total: it is not known yet which items are available, and a raw count could go down later. The visual part is hidden from screen readers, which get text instead: "1 item", "2 items", "loading summary", "summary unavailable". The hook returns `itemCount`, `total` and `summaryStatus`, not a string, so it does not depend on markup; it subscribes to stable store fields and calculates after the selectors. It is called inside `CartBadge`, so `Layout` does not re-render on cart changes. (Decisions given by the student in the chat.)
- **Concepts explained:** The student explained why `Math.round` and not `Math.floor`: 19.99 is stored slightly below the exact value, so `19.99 * 100` is 1998.9999999999998, `floor` loses a cent per piece and `round` gives 1999.
- **TODO:** A test for the empty cart while the catalog is loading; cart persistence (step 6).

## 2026-12-25 — Cart persistence (step 6)

- **Did:** `cartStore` is wrapped in `persist` with `partialize`, `version: 1` and a `merge` that validates the saved items through `parsePersistedItems`. Three persistence tests, plus a `CartBadge` test for an empty cart while the catalog is loading. (Code and tests given by the student in the chat, saved by the AI.)
- **Options considered:** Zustand `persist` middleware, `store.subscribe`, or a custom hook with `useEffect`. Criteria: where the logic lives, whether the cart is restored before the first render, how it is tested and reset. Also: what is saved, damaged data, the key name on a domain shared by all tasks, format changes. Reading: Zustand `persist`, "Persisting store data".
- **Decision & justification:** `persist` — the logic stays in `cartStore`, and with synchronous `localStorage` the state is restored when the store is created, so an empty cart does not flash as it would with `useEffect`. Only `items` are saved through `partialize`; actions cannot be serialized anyway. Damaged data never crashes the app or shows an error, the user gets a working cart: `merge` replaces a non-object `items` with `{}` and keeps only entries with a valid numeric id and a positive integer quantity. Key `rss-react:state-management:cart` — repository and task prefix, so it does not clash with other tasks on `kashapov.github.io`. `version: 1` is fixed now; `migrate` is left for Task 4, because there is no older format to convert yet. In tests the store is reset first and `localStorage` is cleared after it, because `setState` writes to `localStorage` again. (Decisions given by the student in the chat.)
- **Concepts explained:** Checked on the installed version: `persist` ignores broken JSON by itself; `merge` can receive `null` or `undefined`; `items: null` and `-5` pass through without a custom `merge`; a version mismatch without `migrate` drops the old data with a console error. Checked in Chromium: the cart survives a reload on the catalog and on the cart page, and damaged data gives a working page.
- **Follow-up:** The first damaged-data test started from an empty cart, so the `null` parts passed even without the checks. It now starts from `{ 7: 7 }` and also covers `items` as an array. Explained by the student: with broken JSON `persist` never reaches `merge`, so the state in memory stays (on a page load it is `{}`), while `state: null` is valid JSON, so `merge` runs and `parsePersistedItems(null)` returns `{}`.
- **TODO:** `migrate` in Task 4 if the format changes.

## 2026-12-25 — Theme via Context (step 7)

- **Did:** Chose what the theme context holds, the initial theme, where it is saved and how the hook behaves outside the provider. Added `ThemeProvider` and `useTheme`, a `ThemeToggle` button in the header, dark colours and a light backing for product photos, with eight tests. (Code and tests given by the student in the chat, saved by the AI; three lint warnings fixed by the AI: `dataset` instead of `setAttribute`/`removeAttribute`, an empty mock function.)
- **Options considered:** Context value: `theme` + `toggleTheme`, `theme` + `setTheme`, or two contexts. Initial theme: always light, `prefers-color-scheme`, or saved with a system fallback. Saving: none or `localStorage`. Hook outside the provider: default value or an error. Criteria: who reads what and what re-renders, what a new user sees, how it is tested, damaged values, the shared domain. Reading: `docs/context-api.md` → Theory.
- **Decision & justification:** `theme` + `toggleTheme` in one context — the theme changes rarely and the main consumer (the header button) reads both, so two contexts are not needed; it can be extended to `setTheme` for a `system` option later. Initial theme: saved, otherwise `prefers-color-scheme`, otherwise light — a new user sees the system theme, a returning user sees their own choice. Saved in `localStorage` under `rss-react:state-management:theme`; any value except `light` and `dark` is ignored; reading, saving and setting `data-theme` on `<html>` live in `ThemeProvider`. The hook throws outside the provider — a forgotten provider shows up at once in development and tests. The theme is saved only in `toggleTheme` — an effect would save the system theme on the first visit as if the user had chosen it. A system theme change is picked up after a reload, without a `matchMedia` subscription — a listener and extra mocks are not worth it for a rare case. A short flash is accepted when the saved theme differs from the system one, in both directions — it is the price of setting `data-theme` only in `useEffect`; when they match there is no flash. Each colour is set once in `:root` with `light-dark()`, and `data-theme` switches `color-scheme` — one source of truth, so the two themes cannot drift apart (this replaced the first idea with a separate `@media` block). `ThemeProvider` is inside `App` around `Routes`, so tests that render `App` get it without extra wrappers. The button name is the action ("Switch to dark theme"), so a screen reader user knows what a click does. `getInitialTheme` is passed to `useState` as a function, so storage and `matchMedia` are read once. (Decisions given by the student in the chat.)
- **Concepts explained:** Explained by the student: React compares the context value with `Object.is`, so a new object on every provider render re-renders all consumers; `useCallback` for `toggleTheme` and `useMemo` for the value prevent this. Checked: jsdom in this project has no `window.matchMedia`. Also explained by the student: product cards do not re-render on a theme change, because `App` does not re-render and `children` stays the same reference. Measured: one click renders `ThemeToggle` once more, `Layout` and the 20 cards zero times. Checked in Chromium on the build: all system/saved combinations, reload, cart page, no horizontal overflow at 360 and 320 px, text contrast at least 4.5:1 in both themes.
- **Follow-up:** `ThemeToggle` had no base `.button` class, so it showed the default browser border and no shared focus ring; fixed, with a fixed size so the menu does not move when the icon changes. A test in `App.test.tsx` checks the button inside the header and fails if it is removed or moved out.
- **TODO:** The rationale for Context vs store (step 8).

## 2026-12-25 — Context vs store rationale (step 8)

- **Did:** Added the section "State Management: Context vs Zustand" to `README.md`. (Text given by the student in the chat, the AI added only the markdown.)
- **Options considered:** `README.md` or `CHANGELOG.md`. Criteria: where a reviewer finds the text faster. Questions for the text: how often each value changes, how many components read it, what re-renders, why `useMemo` does not help, what else the store gives. Reading: `docs/context-api.md`, `docs/state-management.md`.
- **Decision & justification:** `README.md` — a reviewer sees it at once on the repository page, while in a long `CHANGELOG.md` the rationale is easy to lose. Theme is in Context because it changes rarely, has one reader, and a simple UI preference does not need an external state library; the cart is in the store because it changes on every click and many components read it.
- **Concepts explained:** Measured with 20 cards: one click on "+" re-renders 1 card and `CartBadge` with Zustand, and all 20 cards with a memoized context value.
