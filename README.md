# Child Development Profile: modular frontend architecture (React + TypeScript + Redux Toolkit)

Assignment 1: *Design and implementation of a modular frontend application architecture.*
A web front end for the dissertation topic *Development of Multimodal Machine Learning Methods for Constructing a Digital Child Development Profile*.
Five independent feature modules: **auth/profile, dashboard/analytics, assessments (child cases and pipeline), notifications, settings**, plus SVG data visualisation.
A specialist sees child cases, the data modalities each case contains (video, audio, questionnaire, motion sensors), the fused developmental index per domain (motor, language, social, cognitive), the pipeline status (data collected → model processing → specialist reviewed) and cases flagged for follow-up.

> **Data notice.** All data is synthetic: pseudonymous child codes and a deterministic stand-in for the model (`src/infrastructure/mock/scoring.ts`). It is not a trained model and has no clinical meaning. The real model would be connected by implementing the `AssessmentsApi` port.

## Install and run

Requirements: Node.js 20+ (tested on 22) and npm.

```bash
npm install
npm run dev          # http://localhost:5173
```

Repository: https://github.com/nurbibirahmanberdy-lab/child-profile-frontend

Demo account: `demo@childprofile.dev` / `demo123`

| Script | Purpose |
|---|---|
| `npm run dev` | development server |
| `npm run build` | type check + production build (code-split chunks) |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint, includes the **architecture layer rules** |
| `npm test` | Vitest unit and integration tests |

## Architecture at a glance

![Architecture](docs/architecture.png)

```
src/
  app/              composition root: router, store, services (DI), listeners, layout
  features/
    auth/ assessments/ dashboard/ notifications/ settings/
      model/        slice, thunks, selectors, types
      api/          port (interface) the feature needs from the backend
      ui/
        containers/ connect to the store (Container)
        presenters/ pure UI, props only (Presenter)
      index.ts      public state API        ui.ts   public UI API (lazy-loaded)
  infrastructure/mock/   adapters implementing the ports (in-memory backend)
  shared/           ui kit, SVG charts, typed hooks, AsyncStatus, StatusView
  core/             ApiError, StorageService
docs/               diagram, screenshots, technical report, defense notes
```

Rules (enforced by `eslint.config.js`, see `no-restricted-imports`):

1. `app` may use features through `@/features/<name>` and `@/features/<name>/ui` only.
2. Features never import other features, `app` or `infrastructure`.
3. `shared` and `core` know nothing about features.

Cross-feature behaviour (case created or reviewed → notification + dashboard refresh; settings → mock backend flag and persistence) lives only in `src/app/listeners.ts`.

## Key patterns

- **Feature-based structure** with a public API per feature (`index.ts`, `ui.ts`).
- **Container/Presenter** split: containers read the store, presenters are pure and easily tested.
- **Ports and adapters + dependency injection** through the thunk `extraArgument`; tests inject fakes.
- **Async state** modelled as `idle | loading | succeeded | failed`, rendered uniformly by `StatusView` (loading, error with Retry, empty, stale data kept on failed refresh).
- **Predictable updates**: pessimistic mutations with per-item `pendingIds`, entity adapters, memoised selectors.
- **Code splitting**: pages are `React.lazy` routes.

## Demo script (3 minutes)

1. Sign in with the demo account (try a wrong password to see the error state).
2. Dashboard: KPIs and three SVG charts load from the mock API.
3. Child cases: add a case (code, cohort, age, modalities), move a card along the pipeline, filter and search.
4. Return to Dashboard: numbers changed (profile, flagged cases); Notifications: events were recorded (cross-feature communication).
5. Settings: switch to dark theme; enable "Simulate server errors", reload Child cases and press Retry.
6. Sign out: user data is cleared, settings stay.

## Tests

18 tests: slice reducers and thunks with fake APIs (loading/success/error, pending ids, pessimistic update), auth flow, selectors memoisation, `StatusView`, and application wiring (listeners, logout reset, route guard) on the real mock backend.

## Documents

- `docs/Technical_Report.docx`: report (architecture, implementation, state management, evaluation).
- `docs/Defense_Notes.md`: speaking plan and likely questions.
