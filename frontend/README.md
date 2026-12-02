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

## Environment

Mapbox views require a public token exported before `npm run dev` or `npm run build`:

```bash
export NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your-public-token
```

The token is public by design, but it is not stored in this repository. Without it, route maps show Spanish feedback instead of crashing. The route detail view also uses Mapbox Directions to draw the road-following path through the stops in their saved order; if the request fails it falls back to the straight line.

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
- `src/components/providers/` — TanStack `QueryProvider`.
- `src/hooks/<domain>/` — custom query hooks; components call these instead of fetching.
- `src/styles/tokens.module.css` — Wawa design tokens; `src/app/globals.css` bridges them into Tailwind v4 with `@theme inline`.

Data comes from the backend through service classes and TanStack Query hooks. The dev server proxies same-origin `/api/*` requests to `http://127.0.0.1:3000/api/*`, avoiding CORS. Override with `NEXT_PUBLIC_API_BASE_URL` when needed.
