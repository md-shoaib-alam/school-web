# Frontend project structure

Next.js pages and URL dispatchers stay in `src/app`. Follow the dispatcher import to `src/features/<domain>/<role>/<screen>/index.tsx`. A screen owns its panels, dialogs and local tests. Use the domain's `hooks` and `lib` directories for logic shared across its screens. The `shared` role holds screens used by several roles, such as profile and login.

Keep common navigation, UI primitives and providers in `src/components`. Cross-feature hooks, API clients and state stay in `src/hooks`, `src/lib` and `src/store`. Use `@/features/...` across domains and relative imports within a screen.

## Fee management

Start in [the admin fees screen](../src/features/fees/admin/fees/index.tsx) to trace how a tab loads. Follow its imports into [the fees folder](../src/features/fees/admin/fees/) for the UI and [use-fees.ts](../src/features/fees/hooks/use-fees.ts) for queries and mutations.

| Folder under admin/fees | What belongs here |
| --- | --- |
| `structures/` | Fee categories, setup, concessions and assignments |
| `payment/` | Payment entry, charge selection and payment summaries |
| `receipts/` | Receipt lookup, templates and rendering tests |
| `transport/` | Routes, vehicles and student assignments |
| `operations/cash/`, `operations/refunds/` | Daily cash reconciliation and two-administrator refund review |
| `operations/` | Payment settings, reminders, transport billing and bus sharing |

[SchoolOperations.tsx](../src/features/fees/admin/fees/operations/SchoolOperations.tsx) coordinates the panels. Edit an individual panel for a change specific to that workflow. Keep form and ride helpers next to their panels. The [family billing screen](../src/features/fees/parent/fees/FamilyBilling.tsx) owns the parent experience.

## Adding a feature

For a library module, use the existing role screen pattern under `src/features/library/`. Group catalogue and loan components under `admin/library/` as the screen grows. Put shared query and mutation logic in `src/features/library/hooks/use-library.ts`. Keep navigation in the screen entry and load substantial independent tabs there. Move a component into shared UI when multiple screens need the same behavior.

Run `bun run typecheck`, `bun run lint`, `bun run test`, and `bun run build` from the frontend root. Run `bun run test:browser` for payment, school operations and AI flows in Chrome. The browser fixtures live in [e2e](../e2e/).
