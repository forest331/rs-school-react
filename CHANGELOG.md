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

## 2026-12-12 — Styling the Weather Dashboard UI

- **Did:** Reviewed the Tailwind styling across the search form, current-weather card, and saved-locations list. Verified Tailwind's Vite plugin and stylesheet import; `pnpm build`, `pnpm lint`, and `pnpm format` passed.
- **Options considered:** Retain the current responsive card/form layout and refine accessibility and sizing details; no styling approach change was needed.
- **Decision & justification:** Continue with Tailwind CSS v4, as previously selected, and refine the search input sizing and visible keyboard focus before considering the styling pass complete.
- **Concepts explained:** Flex sizing applies to direct flex children; removing an input outline should be paired with a visible focus treatment.
- **TODO:** Check the search form at narrow widths and add a clear keyboard-focus style; then continue with the reducer plan.

## 2026-12-12 — Defining reducer action payloads and duplicate handling

- **Did:** Chose the discriminated-union action payload shape and duplicate-add policy for the saved-locations reducer; no reducer code changed.
- **Options considered:** Put action-specific data directly beside `type` or group it under `payload`; ignore a repeated location id, replace the existing entry, or rely on the caller to prevent duplicate dispatches. Weighed dispatch readability, grouping related data, and reducer-level data integrity.
- **Decision & justification:** Use a consistent `{ type, payload }` shape because it makes dispatch calls uniform and groups related values such as `id` and `weather`. Ignore `ADD_LOCATION` when the id already exists because the reducer should protect state from duplicate clicks or UI bugs.
- **Concepts explained:** A discriminated union narrows the payload according to the action's literal `type`; returning the existing array for a duplicate is a valid no-op.
- **TODO:** Implement and test the typed actions and immutable reducer transitions.

## 2026-12-13 — Reviewing the saved-locations reducer

- **Did:** Reviewed the student's reducer and action union. `pnpm build` and `pnpm lint` passed. `pnpm test` passed, but the suite currently contains only the App smoke test, not reducer-specific tests.
- **Options considered:** Treat no-match fetch/remove operations as new arrays with unchanged contents or preserve the original array reference when the action has no effect. Also considered adding focused reducer tests for every action and key edge cases.
- **Decision & justification:** The reducer uses immutable updates, ignores duplicate `ADD_LOCATION`, clears errors on refetch/success, and preserves cached weather on failure. Keep the existing intended transitions; tighten no-op reference preservation if desired and add reducer tests before the reducer is considered fully verified.
- **Concepts explained:** `map`/`filter` avoid mutating the original array; returning the original array for a no-op also avoids unnecessary reference changes and rerenders.
- **TODO:** Add focused reducer tests; begin the Open-Meteo client plan, including how API temperature units map to the canonical `WeatherData.tempC`.

## 2026-12-13 — Choosing canonical Celsius API data

- **Did:** Selected the temperature-unit policy for the Open-Meteo client; no API code changed.
- **Options considered:** Request Celsius consistently and format for the selected display units, or request the selected API unit and normalize it back into the stored temperature format. Weighed a single canonical data shape against conversion work and display-unit switching.
- **Decision & justification:** Always request Celsius because `WeatherData` stores `tempC`, and `utils.ts` already converts it for display; this avoids extra conversions and lets the UI switch units without another API request.
- **Concepts explained:** Keep API/domain data in one canonical unit and perform display conversion at the presentation boundary.
- **TODO:** Choose the API client function boundary and request orchestration, then implement the Open-Meteo client with abort support and mocked tests.

## 2026-12-13 — Choosing Open-Meteo client boundaries

- **Did:** Selected separate geocoding and current-weather API functions; no API code changed.
- **Options considered:** Expose independent `geocodeCity` and `fetchCurrentWeather` functions, or combine city lookup and forecast into a `searchWeather` function while retaining a coordinate-based refetch function. Weighed separation of responsibilities, test isolation, and reuse for saved-location refetches.
- **Decision & justification:** Use separate functions because each can be mocked and tested independently, and separating them avoids duplicating geocoding logic for saved-location refetches.
- **Concepts explained:** City search first resolves coordinates; saved-location refetch can use stored coordinates directly for the weather request.
- **TODO:** Implement typed Open-Meteo response parsing, Celsius normalization, HTTP/no-result errors, `AbortSignal` support, and mocked tests.

## 2026-12-14 — Reviewing Open-Meteo API client

- **Did:** Reviewed `geocodeCity` and `fetchCurrentWeather`. `pnpm build` and `pnpm lint` passed; live requests to Open-Meteo confirmed the configured endpoint parameters and response fields. The current test suite passes, but there are no dedicated API-client tests.
- **Options considered:** Proceed to the persistence hook now or first add mocked client tests for success, no results, HTTP/network errors, invalid response data, and abort behavior.
- **Decision & justification:** The client implementation matches the selected API boundaries and Celsius data contract; proceed to `useLocalStorage` while keeping API-specific tests as follow-up work.
- **Concepts explained:** `AbortSignal` is passed to `fetch`; API JSON is parsed from `unknown` and narrowed before conversion to app types.
- **TODO:** Add focused mocked tests for the API client; plan `useLocalStorage` error behavior and generic state contract.

## 2026-12-14 — Choosing useLocalStorage error behavior

- **Did:** Chose how the reusable persistence hook should handle corrupt JSON and localStorage access failures; no hook code changed.
- **Options considered:** Throw errors or recover with the initial/current in-memory value while exposing the error to the caller. Weighed UI resilience, graceful degradation, and testability.
- **Decision & justification:** On invalid JSON, fall back to `initialValue` and return an error object to the caller so corrupt cache does not crash the app. On storage read/write failure, keep the current in-memory value and expose the error so the UI continues without persistence.
- **Concepts explained:** Generic `<T>` provides compile-time reuse but does not validate parsed JSON at runtime; parsing and storage access need explicit error handling.
- **TODO:** Implement and test a generic `useLocalStorage<T>` with an explicit `{ value, setValue, error }`-style contract; decide how corrupt storage is reconciled on the next write.

## 2026-12-14 — Finalizing useLocalStorage data recovery

- **Did:** Chose runtime JSON handling and recovery behavior for the generic persistence hook; no hook code changed.
- **Options considered:** Add a runtime validator for parsed `unknown` data or trust the generic type without runtime validation; automatically persist the fallback after corrupt JSON or wait for an intentional state update.
- **Decision & justification:** Keep the hook generic without a domain-specific validator and treat parsed JSON as `T` for simplicity and reuse. After parse failure, use and persist `initialValue` so the UI recovers instead of remaining stuck with corrupted storage.
- **Concepts explained:** A TypeScript cast does not validate persisted data at runtime; an automatic fallback write replaces the malformed saved value.
- **TODO:** Implement the lazy read, explicit error state, React-compatible setter, and effect-based persistence; test missing key, corrupt JSON recovery, and read/write failures.

## 2026-12-14 — Clearing recovered storage errors

- **Did:** Chose when to clear the error exposed by `useLocalStorage`; no hook code changed.
- **Options considered:** Keep a parse-recovery warning until the user changes state, or clear it once the fallback has been written successfully. Weighed user-facing clarity against retaining a record of the recovered error.
- **Decision & justification:** Clear the error after successful persistence of the fallback, because the stored value is repaired and showing an obsolete error would mislead the user.
- **Concepts explained:** Recovery errors should remain visible while unresolved and clear after the failing operation succeeds.
- **TODO:** Implement and test error lifecycle: retain read/write errors on failure, clear after successful repair/write.

## 2026-12-14 — Revising useLocalStorage persistence behavior

- **Did:** Updated the hook behavior decisions after removing its persistence effect; the student also added handling for `JSON.stringify` returning a non-string. No code changed by the assistant.
- **Options considered:** Automatically repair corrupt storage on mount or leave it unchanged until an explicit `setValue`; write `initialValue` for a missing key or avoid a default write; support dynamic keys or require a stable key for each hook instance.
- **Decision & justification:** Do not auto-repair on mount and do not write `initialValue` when the key is absent, to avoid unnecessary storage writes. Treat `key` as stable for the hook instance. Keep the error visible until a successful explicit write, which clears it.
- **Concepts explained:** The custom setter persists updates synchronously; it can keep the React value usable when storage writes fail.
- **TODO:** Add focused hook tests at the end if time permits; integrate persisted saved locations with the reducer in `App.tsx`.

## 2026-12-14 — Revising reducer and persistence composition

- **Did:** Reconsidered how saved-location updates should use the reducer and persistence hook; no `App.tsx` code changed.
- **Options considered:** Keep React `useReducer` as canonical state and mirror it through `useLocalStorage`, or use `useLocalStorage` as the sole state source and apply the pure reducer inside its functional setter.
- **Decision & justification:** Use `useLocalStorage` as the single state source and apply the pure reducer in its functional updater. This avoids mirrored state and synchronization complexity; the reducer logic remains pure, while the React `useReducer` hook is intentionally not used directly.
- **Concepts explained:** A pure reducer function can compute next state independently of which React state setter invokes it.
- **TODO:** In `App.tsx`, connect persisted saved locations to add/delete/refresh callbacks and verify reload behavior; keep city search on mock data until a separate step.

## 2026-12-14 — Scoping App persistence integration

- **Did:** Chose the next implementation slice for `App.tsx`; no application code changed.
- **Options considered:** Integrate persisted saved locations and their controls first, or also connect city search to the Open-Meteo API in the same step. Weighed isolating reducer/storage debugging from request/effect behavior.
- **Decision & justification:** First connect persisted saved locations and test add/delete/refresh plus reload behavior; keep search on mock data and integrate search API separately.
- **Concepts explained:** Smaller vertical slices make it easier to isolate persistence/reducer issues from asynchronous search effects.
- **TODO:** Clarify how the Refresh action will work in this slice, then implement the App integration.

## 2026-12-14 — Finalizing App persistence slice

- **Did:** Selected temporary refresh behavior and saved-location id generation for the `App.tsx` integration; no application code changed.
- **Options considered:** Keep refresh reducer-only for this slice or connect `fetchCurrentWeather` through an effect; generate unique ids or derive ids from rounded coordinates. Weighed a narrow persistence/reducer check against full refetch behavior, and duplicate prevention against location identity.
- **Decision & justification:** Keep Refresh as a temporary callback that dispatches `FETCH_STARTED` only; implement the real coordinate fetch and effect cleanup in a later step so persistence/reducer can be checked independently. Derive ids from coordinates rounded to four decimal places so the same coordinates deduplicate while same-named places at different coordinates remain distinct.
- **Concepts explained:** A deterministic id allows the reducer's existing duplicate-id guard to prevent repeat additions.
- **TODO:** Implement `App.tsx` integration; note the temporary refresh will remain in loading until real refetch handling is added.

## 2026-12-14 — Extracting useSavedLocations

- **Did:** Chose to extract the saved-location storage/reducer/actions into a custom hook; no code changed.
- **Options considered:** Extract the stateful collection logic into `useSavedLocations`, move a large UI section into a presentational component, or split both logic and view. Weighed domain cohesion, isolated hook testing, and extra abstraction.
- **Decision & justification:** Use `useSavedLocations` for storage, reducer updates, add/delete/refresh actions, and saved-state lookup because this is a cohesive domain independent of the search form. Keep `query` and `units` in `App`; the student expects to test the hook independently with `renderHook`.
- **Concepts explained:** A custom hook can expose state and domain callbacks while leaving rendering to the component.
- **TODO:** Define hook inputs/return contract and extract the saved-location logic from `App`.

## 2026-12-15 — Planning search and saved-location effects

- **Did:** Selected effect boundaries and stale-result presentation for connecting real search and saved-location refetch; no code changed.
- **Options considered:** Keep search fetch lifecycle in `App` or extract it to `useWeatherSearch`; keep saved-location refetch in `App` or isolate it in an internal hook; retain the old weather card during a new request or clear it on submit.
- **Decision & justification:** Extract search lifecycle into `useWeatherSearch` to keep `App` readable and within the function-length lint limit. Isolate per-location refetch effects in a separate hook so each id's request/controller lifecycle can be managed independently. Clear the previous search result on submit so the prior city's weather is not confused with the new search.
- **Concepts explained:** Each effect should own an `AbortController`, abort stale/unmounted work, and ignore abort errors; search uses a submitted query/units snapshot, while refetch uses saved coordinates.
- **TODO:** Decide how persisted locations left in `loading` should be handled on app startup; then implement and test the hooks with mocked requests.

## 2026-12-15 — Resuming persisted refetches

- **Did:** Chose startup behavior for saved locations persisted with `status: loading`; no code changed.
- **Options considered:** Automatically resume a weather request for each persisted loading location, or reset those statuses and wait for an explicit user refresh. Weighed recovery after reload against unexpected network activity.
- **Decision & justification:** Automatically resume refetch for persisted loading entries. Process each location independently with at most one active request per city, cancel work when a location is deleted, and do not add a request queue.
- **Concepts explained:** Persisted lifecycle state can be used to resume interrupted work; per-id in-flight tracking prevents duplicate requests.
- **TODO:** Implement refetch-controller tracking and ensure effect dependency changes do not abort/restart other locations' active requests.

## 2026-12-15 — Finalizing effect dependencies and cleanup

- **Did:** Confirmed the AbortController lifecycle and chose stable setter/dispatch dependencies; no implementation code changed.
- **Options considered:** Memoize `useLocalStorage.setValue` and the saved-location `dispatch`, or leave them unstable and rely on the per-id controller map to avoid duplicate requests. Weighed avoiding unnecessary effect scans against the additional memoization.
- **Decision & justification:** Memoize only `setValue` with `[key]` and `dispatch` with `[setLocations]`; leave the domain callbacks as ordinary functions because they are not effect dependencies.
- **Concepts explained:** Stable dependencies prevent unnecessary effect reruns; per-id controller tracking still guards one active request per location.
- **TODO:** The locations effect reconciles removed ids by aborting/deleting their controllers; a separate unmount effect aborts all and clears the map. Delete controllers in `finally`, guard dispatch with `signal.aborted`, ignore `AbortError`, and do not set search loading for blank trimmed input. Implement search first, then refetch, and test under StrictMode.

## 2026-12-15 — Integrating effect-driven city search

- **Did:** Reviewed `useWeatherSearch` and its `App.tsx` integration. TypeScript build, lint, formatting, and the current test command pass.
- **Options considered:** Rely only on effect cleanup/abort for stale requests, or also guard state updates with the current attempt id.
- **Decision & justification:** The hook now uses both abort/cancel guards and an attempt id check, so a response from an earlier search cannot replace the latest result. Blank queries are ignored, and submitting clears the old result.
- **Concepts explained:** A request-generation id protects against stale completions even before an old effect's cleanup has run.
- **TODO:** Add dedicated mocked tests for search success, failures, blank input, and out-of-order responses; continue with `useRefetchSavedLocations`.

## 2026-12-15 — Confirming per-location cancellation contract

- **Did:** Finalized cancellation ownership and stale-dispatch guards for saved-location refetch; no implementation code changed.
- **Options considered:** Let the refetch hook own the controller registry and expose `cancel(id)`, or make `useSavedLocations` manage controllers directly. Weighed cancellation ownership, separation of concerns, and the deterministic coordinate-derived id reuse case.
- **Decision & justification:** `useRefetchSavedLocations` owns its controller map and returns stable `cancel(id)`; `useSavedLocations.removeLocation` calls it before dispatching removal. This keeps AbortController details inside the refetch hook and closes the delete/re-add same-id race.
- **Concepts explained:** Before success/failure dispatch, require both a non-aborted signal and that the map still contains the same controller; ignore errors whose `name` is `AbortError`. In `finally`, delete only if the map still points to that controller.
- **TODO:** Implement the hook with per-id request deduplication, removed-id reconciliation, unmount cleanup, and StrictMode behavior; test deletion and same-id re-add races.

## 2026-12-16 — Implementing saved-location refetch

- **Did:** Reviewed `useRefetchSavedLocations` and its integration through `useSavedLocations`; TypeScript build, lint, formatting, and the current test command pass.
- **Options considered:** Use a per-id AbortController registry with one request per loading location, or allow effects to restart requests on every state change; cancel removed requests through reconciliation and the explicit `cancel(id)` callback.
- **Decision & justification:** Use per-id controller tracking, current-controller and aborted-signal guards, and `finally` cleanup. `removeLocation` cancels before reducer removal, protecting the deterministic-id delete/re-add case. Persisted loading entries resume requests; no queue is used.
- **Concepts explained:** Controller identity prevents an older request from dispatching or cleaning up a newer request for the same location.
- **TODO:** Add focused tests for startup resume, parallel locations, duplicate prevention, success/failure, removal cancellation, and StrictMode; proceed to Error Boundary design.

## 2026-12-16 — Designing the Error Boundary

- **Did:** Chose the Error Boundary placement, fallback content, logging, and recovery controls; no component code changed.
- **Options considered:** Wrap the whole dashboard or only the results region; show a generic fallback or technical error details; reset the boundary or reload the page.
- **Decision & justification:** Wrap the results region (`WeatherCard`, search error display, and `SavedLocations`), leaving heading and `SearchBar` available so the user can search again. Show a human-readable generic fallback; log `error` and `errorInfo` in `componentDidCatch` for DevTools without exposing internals in the UI. Provide “Try again” to reset the boundary and remount children, plus page reload as a fallback for persistent errors.
- **Concepts explained:** Error Boundaries catch descendant render/lifecycle errors, not event-handler or asynchronous request errors; the test trigger must cause a descendant to throw during render.
- **TODO:** Implement the class boundary and descendant test trigger, then test fallback, logging, reset, and reload behavior.

## 2026-12-16 — Implementing the Error Boundary

- **Did:** Reviewed `ErrorBoundary`, `ErrorTrigger`, and their placement in `App`. TypeScript build, lint, formatting, and the current test command pass.
- **Options considered:** Keep the test trigger inside the boundary's results subtree so it demonstrates descendant render failure, or place it outside and trigger an event-handler exception. For recovery, reset the boundary state or reload the page.
- **Decision & justification:** The trigger is inside the boundary and causes a render-time throw; the boundary logs the error and info, offers reset/remount and page reload, and leaves heading/search outside its subtree.
- **Concepts explained:** The trigger's state update causes a child render exception, which the boundary can catch; an exception thrown directly from the click handler would not be caught.
- **TODO:** Add focused tests for fallback and recovery. The fallback says “Try refreshing the data” although its primary action resets/remounts the boundary; consider making that wording match the action.
