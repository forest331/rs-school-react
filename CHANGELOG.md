# Decision log — Weather Dashboard (Task 1)

## 2026-12-07 — Choosing search-state ownership

- **Did:** Planned where the controlled search state will live; no application code changed.
- **Options considered:** Keep state in `SearchBar`, lift it to `Dashboard`/`App`, or place it in a custom hook. Weighed which components need the values, where submit/loading/result coordination belongs, and whether extraction is useful. Reading: `docs/hooks.md` → _Basic Hooks_ (`useState`) and _Custom Hooks_.
- **Decision & justification:** Keep it in `App`, because weather data and loading status are needed by `WeatherCard` and `SavedLocations`, while `SearchBar` initiates the request.
- **Concepts explained:** A child can initiate submission through a callback while state remains owned by a parent and is passed down as props.
- **TODO:** Sketch component boundaries; decide `useState` vs `useReducer` for saved locations and their per-item fetch lifecycle.

## 2026-12-07 — Choosing saved-location state management

- **Did:** Selected a state-management approach for the saved-locations collection; no application code changed.
- **Options considered:** `useState` or `useReducer` for collection updates and each item's fetch lifecycle. Weighed consistency of add/remove/refetch transitions, lifecycle modeling, and isolated tests. Reading: `docs/hooks.md` → _Basic Hooks_ (`useState`) and _Advanced Hooks_ (`useReducer`); `docs/TASK.md` → Feature 4.
- **Decision & justification:** Use `useReducer` because it makes each item's `idle → loading → success/error` transitions explicit and keeps update logic pure and testable.
- **Concepts explained:** A reducer centralizes state transitions; effects still perform the requests and dispatch lifecycle actions.
- **TODO:** Choose the action granularity and payloads, then define reducer behavior for updates to an individual location.

## 2026-12-07 — Choosing reducer action granularity

- **Did:** Selected explicit actions for collection operations and fetch lifecycle transitions; no application code changed.
- **Options considered:** Separate actions for add/remove/fetch-started/fetch-succeeded/fetch-failed, or add/remove plus a generic fetch-status update. Weighed transition clarity, payload validity, and reducer testability. Reading: `docs/hooks.md` → `useReducer`; `docs/TASK.md` → Features 4 and 6.
- **Decision & justification:** Use explicit actions because they make loading-to-success/error transitions transparent, are easy to test individually, and keep each reducer case focused on one operation.
- **Concepts explained:** Actions describe events; the reducer applies them synchronously and purely, while `useEffect` performs network requests.
- **TODO:** Define each action's payload and decide how cached weather behaves during a refetch failure.

## 2026-12-07 — Preserving cached weather on refetch failure

- **Did:** Chose the behavior for cached weather when a saved-location refetch fails; no application code changed.
- **Options considered:** Keep the last successful weather beside the error status, or clear weather and show only the error. Weighed usefulness of cached information against the risk of presenting stale data. Reading: `docs/TASK.md` → Features 4 and 6.
- **Decision & justification:** Preserve the last successful weather and show the error alongside it, so users retain useful data when refreshing fails; this is supported by the optional `weather` field coexisting with `error` and `status`.
- **Concepts explained:** A failed refresh does not necessarily invalidate the last successful response.
- **TODO:** Define action payload types and reducer transitions; coordinate effect cleanup for stale requests.
