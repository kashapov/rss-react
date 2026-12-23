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
