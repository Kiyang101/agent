# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build
npm start        # Serve the production build
npm run lint     # next lint (no ESLint config is checked in yet — first run will prompt to create one)
npx tsc --noEmit # Type-check only (tsconfig sets noEmit)
```

There is no test framework configured — no test runner, no test files. Don't assume a `npm test` script works.

## Architecture

Single-feature app: an "Anime Explorer & Watchlist" dashboard. The entire UI is intentionally just a handful of files (it was generated in one pass from `prompt.md`, which is the authoritative spec — read it before making structural changes).

**Data flow (Server → Client):**
- `app/page.tsx` is an async **Server Component**. It fetches currently-airing anime from the Jikan API v4 (`https://api.jikan.moe/v4/seasons/now`), then passes the result down as a prop to the client component. It does no rendering of its own beyond `<AnimeExplorer animeList={...} />`.
- `components/AnimeExplorer.tsx` is the **Client Component** (`'use client'`) that owns *all* interactivity: search filtering, watchlist state, and layout. `AnimeCard` and `WatchlistSidebar` are sub-components defined in the same file. Inline SVG icon components live at the top of this file.
- `types/anime.ts` holds the strict Jikan v4 interfaces shared across the boundary.

**Server fetch contract (do not break these):**
- The fetch uses `next: { revalidate: 3600 }` (1-hour ISR). This is deliberate — Jikan rate-limits aggressively (429). Removing the cache will cause failures under any real traffic.
- On *any* failure (non-OK status, bad JSON, missing `data` array, thrown error) `page.tsx` returns `[]` rather than throwing. `AnimeExplorer` treats `animeList.length === 0` as the "Service Temporarily Unavailable" state. Preserve this graceful-degradation path — don't introduce error throws that crash the route.

**Hydration-safe localStorage pattern (do not "simplify"):**
The watchlist persists to `localStorage` under the key `anime-explorer-watchlist`. State is intentionally initialized to an empty array and `localStorage` is read only inside a `useEffect` gated by a `mounted` flag; before mount the component renders a placeholder grid. This avoids SSR/client hydration mismatches. Do not move the `localStorage` read into the `useState` initializer.

## Conventions

- **Zero runtime dependencies beyond core Next.js/React.** Icons are hand-written inline SVG components — do **not** add icon packages (e.g. `lucide-react`) or other UI libraries.
- **Tailwind CSS v4**, config-less: enabled via `@import "tailwindcss"` in `app/globals.css` and the `@tailwindcss/postcss` plugin. There is no `tailwind.config.js`. Note the v4 utility names already in use (`bg-linear-to-*` not `bg-gradient-to-*`, `aspect-2/3`) — match that syntax.
- **Strict TypeScript, no `any`.** Untrusted/external data is typed `unknown` and narrowed (see the fetch parsing in `page.tsx`); null API fields are guarded (`anime.score ?? "N/A"`).
- **Path alias:** `@/*` maps to the repo root (e.g. `@/components/AnimeExplorer`, `@/types/anime`).
