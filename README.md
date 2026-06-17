# Forketta

Small recipe recommender. Pick a cuisine, pick an ingredient, get a recipe, like or dislike it, find it in history later. Built against [TheMealDB](https://www.themealdb.com).

## Running it

Requires Node 18+ and npm.

```bash
npm install
npm run dev
```

Opens at http://localhost:5173. Other scripts:

```bash
npm run build       # production build
npm run typecheck   # tsc strict
npm test            # vitest run
npm run test:watch  # vitest in watch mode
```

### Mock mode

TheMealDB rate-limits and occasionally has flaky availability. To run against recorded fixtures instead of the live API:

```bash
VITE_USE_MOCKS=true npm run dev
```

## Stack

React 18 + TypeScript on Vite. Routing via `react-router-dom`. Data fetching via `@tanstack/react-query`. Form and history state via `zustand`. Schema validation via `zod` at the API boundary. Tests with `vitest` + Testing Library.

## Design notes

A few choices that shaped the rest of the code.

### Boundary validation in zod

Every TheMealDB response is parsed through a zod schema before it leaves `src/api`. The schemas also normalize the API's quirks: the empty-result `{ meals: null }` becomes `[]`, and the 20 numbered `strIngredient*` / `strMeasure*` fields collapse into a single `ingredients: { name, measure }[]` array. Components downstream see only the cleaned shape.
This is the kind of contract I like to set with public APIs. Not knowing if and when they will change, I prefer having errors at schema validation rather than downstream in a React component that consumes the data.

### URL as the source of form state

Selected area and ingredient live in a zustand store. The store hydrates from `window.location.search` at module load, and mirrors back to the URL on every change. Sharing a URL like `/result?area=Italian&ingredient=Chicken` rehydrates the form and re-runs the search. Browser back/forward, direct refresh, and pasted links all work.

This feature is where I had the most struggles. Initially the plan was to have the in-memory state as the only source of truth with a one-shot hydration on mount from URLSearchParams, but this approach was hiding a few bugs when using the browser back button.
I then tried a bidirectional sync between state and URL with a small utility hook (`useFormNavigate`) to preserve the form params in the URL while navigating through the app. This approach fixed the bugs I had previously and I'm happy with the resulting UX.
I still had a few issues with the React lifecycle. The Step 2 input local state captured the zustand store value at mount but the hydration runs in a `useEffect` which is running post-mount. So the input was stuck with whatever the store had at mount. I decided to derive the input state to handle this timing issue and it worked as expected.

### One filter query, not two

The original plan was to call `filter.php?a=Italian` and `filter.php?i=Chicken`, then intersect by `idMeal`. Reading the actual API responses showed that `filter.php?i=Chicken` already returns the area for each meal, so the area filter can run on the client from a single query. Half the network calls for the same answer.

### Selection logic is a pure function

`pickRecipe` lives in its own file with no React imports. The hook does the React wiring. That split makes the selection logic easily testable. There was a bad UX initially when the results were 2 or 3 and clicking on the "New Idea" button felt like it was doing nothing. To fix this I added an `exclude` predicate that filters the current recipe out of the selection pool.

### Dynamic search filters in memory

Step 2's autocomplete fetches the full ingredient list once and caches it (`staleTime: Infinity`) and filters client-side on every keystroke. No debouncing and no per-keystroke fetch, which felt snappier. The list is ~600 entries and in-memory `filter` is faster than the network and avoids rate limits during demo.

The combobox itself follows the WAI-ARIA combobox pattern: `role="combobox"` with `aria-controls`, `aria-expanded`, and `aria-activedescendant` on the input; `role="listbox"` and `role="option"` with `aria-selected` on the popup. Clicking an option uses `onMouseDown` with `preventDefault` so the input never blurs, which avoids the classic blur-vs-click race without resorting to a `setTimeout`.

