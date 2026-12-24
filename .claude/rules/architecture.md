# Modular architecture

Follow [Modularizing React Applications with Established UI Patterns](https://martinfowler.com/articles/modularizing-react-apps.html): React is only the view. Keep view, state, domain logic and data access in separate modules.

| Layer | Where | Holds | Must not hold |
| --- | --- | --- | --- |
| Route | `src/routes/` | Route config, guards, pending component | UI or logic |
| View | `src/pages/<feature>/index.tsx`, `components/` | JSX, props, trivial UI state such as open/closed | Queries, service calls, data mapping, business conditions |
| Controller | `src/pages/<feature>/controllers/use<Name>Controller.ts` | State, queries, mutations, navigation, event handlers | JSX, calculations that don't need React |
| Domain | `src/pages/<feature>/core/` | Pure functions, view types, constants, business rules | React, antd, axios, service calls |
| Data | `src/services/` | API calls through `apiCall`, unwrapping the response | React, imports from `src/pages/` |

Dependencies point down only: route → view → controller → domain and data.

- **Views render what they are given.** Split a component when it does more than one thing. Prefer child components that depend only on props.
- **No logic leaks in JSX.** Put a check such as `score >= 80` or a data mapping behind a named function in `core/`.
- **No shotgun surgery.** When the same `if` or `switch` on a type appears in several files, replace it with one config map or strategy object in `core/`.
- **Features stay separate.** Don't import from another feature's folder. Move shared UI to `src/components/`, shared types (including API responses) to `src/types/`, and shared helpers to `src/utils/`.
- **Query keys** come from `QUERY_KEY` in `src/constants/`.
- **Test by layer.** Unit test `core/` functions without rendering; test views through what the user sees.
- **Stay proportional.** A small, cohesive component can stay in one file. Don't create empty layers or use classes where a function is enough.

Some older code breaks these rules: services importing types from `pages/*/core`, queries inside page components, auth controllers in `core/`, and imports between features. Don't copy those patterns. Fix them only in code the task already changes, not as a side refactor.
