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

## 2026-12-10 — Starting with UI and typed mock data

- **Did:** Changed the work sequence to build the UI with fake data before implementing application logic; no application code changed.
- **Options considered:** Begin with UI structure and fixtures, or start with state/fetch logic and build UI around it. For mock placement, considered shared fixtures, demo data near the screen, or local test mocks. Weighed visual clarity, JSX cleanliness, shared typing, and reuse.
- **Decision & justification:** Start with the UI because seeing the visual structure makes it easier to work on the logic afterward. Keep mocks in one shared typed fixtures file so JSX stays clean and mocks use the same `SavedLocation` types as real data.
- **Concepts explained:** A typed fixture matching the eventual data contract lets presentational components be developed independently of the network layer.
- **TODO:** Sketch component props and decide which UI states to include in the first mock-driven pass.

## 2026-12-10 — Separating search result from saved location

- **Did:** Chose a separate `SearchResult` data shape for the current search result; no application code changed.
- **Options considered:** Model the current result with a separate type or temporarily represent it as a `SavedLocation` with `status: success`. Weighed whether it has an `id` before saving, whether it needs saved-item lifecycle/actions, and what data the result card needs.
- **Decision & justification:** Use a separate `SearchResult`, because the result has no `id` until saved and does not need saved-location lifecycle/actions; keeping the entities distinct avoids unnecessary props in `WeatherCard`.
- **Concepts explained:** Different UI concepts can have distinct types even when they share some fields; saved data still follows the required `SavedLocation` shape.
- **TODO:** Sketch props for `SearchBar`, `WeatherCard`, `SavedLocations`, and `SavedLocationItem`; choose fixture cases for loading/error/empty states.
  св

## 2026-12-10 — Assigning UI state responsibilities

- **Did:** Clarified component contracts for successful search results and loading/error presentation; no application code changed.
- **Options considered:** Pass units separately to `WeatherCard` or derive them from `result`; render search loading/error in the card or in `App`; determine saved-item states from separate props or `location.status`.
- **Decision & justification:** `WeatherCard` uses `result.units` and only renders a successful result; `App` owns search loading/error UI; `SavedLocationItem` renders loading/error from `location.status`.
- **Concepts explained:** Keeping state presentation with the component that owns the state avoids duplicating props and responsibilities.
- **TODO:** Choose which concrete examples and status cases to include in `src/mocks.ts`.

## 2026-12-10 — Completing typed UI fixtures

- **Did:** Reviewed the student's `src/mocks.ts`; confirmed the search result and saved-location fixtures match the shared types and cover the required UI states.
- **Options considered:** Fixtures limited to successful data or fixtures spanning idle/loading/success/error for saved locations and search status. Weighed whether the UI could be styled for each state before the real fetch logic exists.
- **Decision & justification:** Include each state so the UI can be styled and checked for loading indicators and errors before implementing real requests.
- **Concepts explained:** Typed fixtures let the UI consume the same data contracts used by the eventual application state.
- **TODO:** Begin laying out the components using these fixtures.

## 2026-12-10 — Wiring SearchBar into App

- **Did:** Verified that `SearchBar` is rendered by `App` with controlled `query` and `units` props and callback handlers; `handleSearch` remains a temporary placeholder.
- **Options considered:** Keep search state in `SearchBar` or own it in `App` and pass values and handlers down. Weighed which component coordinates search behavior and which parts of the UI need the state. Reading: `docs/hooks.md` → _Basic Hooks_ (`useState`).
- **Decision & justification:** Keep the controlled search state in `App` so it can coordinate the search and pass the current values to `SearchBar`.
- **Concepts explained:** A controlled child component displays parent-owned state and reports user changes through callbacks.
- **TODO:** Replace the placeholder submit handler with the planned search behavior when implementing fetching.

## 2026-12-11 — Building WeatherCard

- **Did:** Implemented `WeatherCard` for a successful search result and wired it into `App` with mock data. Verified with `pnpm build` and `pnpm lint`.
- **Options considered:** Round the displayed temperature to a whole number or show decimal precision; display weather codes numerically or as descriptions; leave the save button active or disable it when saved.
- **Decision & justification:** Use whole-number temperatures because they are quicker and easier to read; show descriptions so users do not need to look up numeric codes; disable the button after saving to give clear feedback.
- **Concepts explained:** Convert the stored Celsius temperature for imperial display; use a fallback description for unmapped weather codes.
- **TODO:** Plan and implement the next UI component.

## 2026-12-11 — Planning SavedLocationItem

- **Did:** Planned the `SavedLocationItem` presentation and selected refresh-button behavior; no component code changed.
- **Options considered:** Disable refresh while an item is loading or allow repeated refresh actions and handle duplicate/in-flight requests in the parent. Weighed straightforward duplicate prevention against allowing another action during a request. Reading: `docs/TASK.md` → Features 4 and 6; `docs/hooks.md` → `useEffect` cleanup.
- **Decision & justification:** Disable refresh while `location.status === 'loading'` because it is the simplest way to prevent duplicate requests.
- **Concepts explained:** The item presents lifecycle state and invokes callbacks; request work and collection updates remain outside it.
- **TODO:** Implement `SavedLocationItem`, then review the component and run targeted checks.

## 2026-12-11 — Reviewing SavedLocationItem and extracting WeatherDetails

- **Did:** Reviewed `SavedLocationItem`, `WeatherCard`, and the shared weather utilities. TypeScript build, lint, and tests passed. The current `App.tsx` does not mount `SavedLocationItem`, so its visual integration there remains to be checked.
- **Options considered:** Keep repeated weather presentation in each parent, extract a component receiving preformatted strings, or extract one receiving `WeatherData` and `Units` and applying shared formatting. Weighed visual consistency, prop simplicity, and whether the duplication already justified extraction.
- **Decision & justification:** Extract `WeatherDetails` with `weather` and `units` props; use the existing utility functions inside it. This keeps weather presentation consistent, gives parents a simple contract without formatting knowledge, and addresses duplication already present in two components.
- **Concepts explained:** A shared presentational component can own both the rendering and the formatting needed to keep repeated UI consistent.
- **TODO:** Implement `WeatherDetails`, use it in both weather cards, and mount `SavedLocationItem` in `App` for visual checking.

## 2026-12-12 — Choosing Tailwind CSS v4

- **Did:** Student installed and connected Tailwind CSS v4 to the project; no code or configuration changes made by the assistant.
- **Options considered:** Regular CSS, CSS Modules, or Tailwind CSS. Considered the learning opportunity, popularity of the tool, readability, and project styling needs.
- **Decision & justification:** Use Tailwind CSS v4 because the student wants to learn it and considers it a widely used styling tool.
- **Concepts explained:** None.
- **TODO:** Apply Tailwind utilities to the UI and check responsive layouts.
