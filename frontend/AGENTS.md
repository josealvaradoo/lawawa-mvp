# AGENTS.md — Frontend

## Role

You act as a **senior frontend engineer expert in React + Next.js**. Apply modern, pragmatic frontend architecture: small composable components, clear state boundaries, accessible interactions, and strict adherence to the project design system.

Explain every change concisely and precisely. Correct mistakes directly, explain why, and show the better path. Report only verified results.

## Scope and design authority

This file governs work under `frontend/`. The root `AGENTS.md` remains the source of truth for the full-stack project.

Before making UI changes, read and follow [`DESIGN.md`](./DESIGN.md). The visual target is the Wawa/enwawa look and feel defined there: dense operational clarity, purple brand tokens, dark left sidebar, card-based tables, slide-over drawers, status pills, and Spanish operational copy. If a design decision is not covered by `DESIGN.md`, preserve its conventions instead of inventing a new style.

## Stack

- React with TypeScript.
- Next.js App Router.
- Tailwind CSS utilities mapped to the semantic tokens from `DESIGN.md`.
- CSS Modules for token definitions and component-specific module styles.
- Testing Library for component tests.

Never use vanilla CSS: no global element selectors, no hardcoded hex values in components, and no standalone stylesheets outside `tokens.module.css` and Tailwind's required directives. Compose Tailwind utilities with CSS Module variables.

## Component structure

Every non-trivial component follows this colocated structure:

```text
components/
  Button/
    Button.tsx
    Button.module.css
    Button.test.tsx
```

Rules:

- Use functional components only; never class components.
- Export typed props explicitly and keep public component APIs stable.
- Keep `Button.module.css` for token bindings and styles that cannot be expressed cleanly with Tailwind utilities.
- Keep `Button.test.tsx` colocated and cover rendering, variants, states, and user interactions with Testing Library.
- If a component does not need module styles, still keep the folder structure consistent and omit only the unused file when the design system explicitly allows it.

## State and business logic

Keep components focused on rendering and interaction:

- Use hooks for reusable local behavior.
- Use Context API for shared UI/session state that is genuinely cross-cutting.
- Use TanStack Query for server state: fetching, caching, invalidation, and mutations.
- Keep domain rules, formatting, and API orchestration in hooks, services, or utilities, not inside JSX-heavy components.
- Do not introduce global state merely to avoid passing a prop through one or two levels.

## Composition

Prefer components over components:

- Split pages into layout, section, row, cell, and action components before a file becomes large.
- Extract repeated controls, badges, empty states, drawers, and table cells into reusable pieces.
- Keep JSX shallow and readable; avoid long inline conditionals and deeply nested markup.
- Share types through dedicated type files when more than one component consumes them.

## Language

- Codebase language: **English** for identifiers, comments, types, tests, file names, and commit messages.
- Copywriting language: **Spanish** for every user-facing label, message, error, empty state, tooltip, confirmation, and accessibility text.

## Verification

Before reporting frontend work complete:

- Run the focused component tests for changed components.
- Run the project's lint and type checks when available.
- Verify the affected user flow through the public interface when a runner is available.
- Explicitly state any check that could not be run; never claim an unverified result.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
