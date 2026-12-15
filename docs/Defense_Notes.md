# Defense notes (5–7 minutes)

## Speaking plan
1. **Goal and link to the dissertation (45 s).** My dissertation builds multimodal ML methods for a digital child development profile. This assignment is the specialist-facing front end for that profile: child cases, data modalities, fused index per domain, pipeline status, follow-up flags. The model is outside the assignment: it is behind a port and replaced here by a synthetic stand-in; all data is pseudonymous and synthetic. Five independent features: auth/profile, dashboard, assessments, notifications, settings. The goal was modularity I can *prove*, not only draw.
2. **Architecture (90 s).** Show the diagram. Layers: app → features/infrastructure → shared → core. Each feature has model, api (port), ui (containers + presenters) and two entry points: `index.ts` for state, `ui.ts` for lazy pages. ESLint `no-restricted-imports` forbids feature-to-feature imports. I can show the lint error live.
3. **Dependency injection (60 s).** Features declare ports (`AssessmentsApi`), the mock backend implements them, `app/services.ts` wires them, and thunks receive them through `extraArgument`. Tests inject fakes. Swapping to a real REST API changes one file.
4. **Async state (90 s).** Status `idle|loading|succeeded|failed`; `StatusView` renders all states; stale data stays on failure; pessimistic updates with `pendingIds`. Demo: Settings → "Simulate server errors" → Child cases → error + Retry.
5. **Cross-feature communication (60 s).** Add or review a case: notification appears and dashboard numbers change. Neither module imports the other; `app/listeners.ts` reacts to events.
6. **Evaluation (60 s).** Compared with layer-based folders and a single store: locality of change, coupling, testability, code splitting. Also considered micro-frontends and Angular. Limitations: bell is not split into its own chunk, pessimistic updates, token in localStorage, thunks instead of RTK Query.

## Live demo order
Login (wrong password, then demo@childprofile.dev / demo123) → Dashboard → Child cases (add a case, move it along the pipeline, filter) → Dashboard again (profile and flagged numbers change) → Notifications → Settings (dark theme, simulate errors) → Retry → Sign out. Then `npm test` and `npm run lint`.

## Likely questions and short answers
- **Why Redux Toolkit and not Context?** Several slices with async flows, entity updates and cross-slice reactions; Context re-renders all consumers and has no middleware or devtools. Context is fine for a theme only.
- **Why not RTK Query?** Thunks show the mechanics (status, errors, pending ids) explicitly for the assignment; in production RTK Query would remove most fetching code.
- **How do features talk without imports?** Redux actions as events + listener middleware in the app layer.
- **What is a port/adapter?** Port: an interface owned by the feature. Adapter: an implementation in infrastructure. The feature depends on the abstraction (dependency inversion).
- **Container vs presenter?** Container knows the store; presenter gets props. Presenters are reusable and testable without Redux.
- **Why pessimistic updates?** Simple, predictable, no rollback logic; the UI shows which item is pending. Optimistic update is a possible improvement for status changes.
- **How do you prevent architecture erosion?** ESLint layer rules, strict TypeScript, tests; they run in CI-ready scripts.
- **How would you add a new feature?** Create `features/<name>` with model/api/ui, export `index.ts` and `ui.ts`, add the reducer in `rootReducer`, a lazy route in `router.tsx`, and a port adapter in infrastructure.
- **How does it scale to many teams?** Folder ownership per feature; at larger scale move to a feature manifest registry or micro-frontends.
- **Security?** Mock only. Real system: httpOnly cookies, refresh tokens, server-side authorization; the route guard is a UX convenience, not security.
- **Why is the main chunk 372 kB?** React, Redux Toolkit and the router; page chunks are tiny. The bell makes notifications UI part of the main chunk (known limitation).
- **What would you do differently?** Add RTK Query, optimistic updates, e2e tests (Playwright), a feature registry.

- **How is this related to your dissertation?** It is the interface layer of the digital profile: it consumes model outputs (fused indices, risk estimate) through a port, shows which modalities each case has, and keeps the specialist in the loop (status "Specialist reviewed"). The ML itself is the dissertation's research part.
- **Is the risk real?** No. The number comes from a deterministic mock in `infrastructure/mock/scoring.ts` and is labelled as demo data on the dashboard. A real deployment needs validated models, consent and privacy controls.
- **Why pseudonymous codes?** Child data is sensitive; the UI only handles codes and age in months, no names or contact data.
