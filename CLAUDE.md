@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Next.js dev server on http://localhost:3000 (Turbopack)
npm run build    # Production build
npm run start    # Run the production build
npm run lint     # ESLint (eslint-config-next)
npx tsc --noEmit # Type-check without emitting
```

Add shadcn components: `npx shadcn@latest add <component>` — they land in `components/ui/`.

There is no test runner configured.

## Architecture

This is a Next.js 16 (App Router, Turbopack) + React 19 + Tailwind v4 + shadcn/ui project — a collection of in-browser developer utilities. All transformations run client-side; there is no backend.

### Adding a new tool

The tool catalog has three coordinated pieces. To add a tool you must touch all three:

1. **`lib/tools.ts`** — single source of truth. Append an entry (`slug`, `name`, `description`, `command`, `category`). The homepage (`app/page.tsx`) and dynamic route both read from here. Categories are defined in the same file; add a new one if the tool doesn't fit JSON.
2. **`components/tools/<tool>.tsx`** — the tool's client component (`"use client"`). Use the shared `EditorPanel` (`components/tools/editor-panel.tsx`) for inputs/outputs and `CopyButton` for clipboard actions to keep visual consistency.
3. **`app/tools/[slug]/page.tsx`** — add a `{slug === "..." && <Component />}` branch. This is a server component that wraps the client tool in `ToolShell` (`components/tools/tool-shell.tsx`), which renders the breadcrumb, title, and command badge from the registry entry. `generateStaticParams` and `generateMetadata` are driven off the registry, so no edits there.

Pure logic (JSON parsing, key extraction, skeleton building, byte counting) lives in `lib/json-utils.ts` so it stays testable independent of React. Tool components should call into it rather than re-implementing.

### Theme

Dark-first, terminal-inspired. The `dark` class is hard-coded on `<html>` in `app/layout.tsx` (no light mode toggle — flipping it would require designing a light palette in `globals.css`). The palette is custom (not the shadcn default zinc) — emerald primary on deep slate, defined as OKLCH CSS variables in `app/globals.css`. Body has a fixed radial-gradient background.

Tailwind v4 is configured **via CSS only** (`@import "tailwindcss"` + `@theme inline { ... }` in `globals.css`) — there is no `tailwind.config.ts`. Theme tokens and `--font-*` / `--color-*` variables come from that block.

shadcn is on the `base-nova` style with the **radix** component library base (see `components.json`). Imports use `@/` alias → repo root.

### Conventions

- Geist Sans is the default; **Geist Mono is used heavily** for chrome (labels, breadcrumbs, command badges, status hints) to lean into the terminal aesthetic. New tool UIs should follow that — mono for meta, sans for body copy.
- Tool components return JSX directly (no top-level wrapper) — the `ToolShell` in the dynamic route provides the outer frame.
- Errors from `tryParseJson` carry `line`/`column` extracted from the V8 message; surface them in the UI rather than the raw message when possible.
- `EditorPanel` accepts a `tone` prop (`default | success | error`) — wire it up so the border color reflects parse state.
