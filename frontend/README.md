# Wawa B2B Frontend

Next.js 16 + React 19 UI for the Wawa B2B transport planning MVP.

## Commands

```bash
npm install
npm run dev        # development server
npm test           # Vitest + Testing Library
npm run typecheck  # TypeScript check
npm run lint       # ESLint
npm run build      # production build
```

## Routes

- `/` — operational overview
- `/drivers`, `/drivers/[id]`, `/drivers/new`
- `/vehicles`, `/vehicles/[id]`, `/vehicles/new`
- `/routes`, `/routes/[id]`, `/routes/new`, `/routes/add-stop`
- `/duties`, `/duties/[id]`, `/duties/new`

## Architecture

- `src/components/ui/` — reusable primitives, each with `.tsx`, `.module.css`, and `.test.tsx`.
- `src/components/composed/` — shell and cross-domain composed components.
- `src/components/domain/` — domain views grouped by driver, vehicle, route, duty and overview.
- `src/components/providers/` — in-memory `AppStateProvider` using React Context.
- `src/styles/tokens.module.css` — Wawa design tokens; `src/app/globals.css` bridges them into Tailwind v4 with `@theme inline`.

Data currently comes from typed fixtures in `src/lib/mock-data.ts`. No backend HTTP integration is wired yet.
