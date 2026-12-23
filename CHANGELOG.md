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
