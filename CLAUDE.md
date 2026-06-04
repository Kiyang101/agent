# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Anime Trivia — a Next.js 15 (App Router) quiz app. 100 questions across 10 anime are
served from PostgreSQL; each question is enriched with live cover art / synopsis pulled
from the Jikan (MyAnimeList) API.

## Commands

```bash
npm run dev          # dev server at http://localhost:3000
npm run build        # production build
npm run typecheck    # tsc --noEmit (strict mode; no test suite exists)
npm run lint         # next lint / eslint

# Database (Docker Postgres). First-run order matters:
npm run db:up        # start the postgres:15 container
npm run db:push      # sync schema.prisma -> DB (no migration files; uses db push)
npm run db:seed      # insert the 100 questions (tsx prisma/seed.ts)
npm run db:studio    # browse the DB
npm run db:down      # stop the container
```

The app will not work until `db:up → db:push → db:seed` have all run. There is no test
runner configured; `typecheck` is the closest thing to a verification gate.

`postinstall` runs `prisma generate`, so the Prisma client is regenerated on every
`npm install`. After editing `prisma/schema.prisma`, run `npx prisma generate` (or
reinstall) and `npm run db:push` to apply changes.

## Architecture

**Request flow for one quiz:** `QuizClient` (client component) → `GET /api/questions`
returns 10 randomly-shuffled questions → as the user advances, the client lazily fetches
`GET /api/anime/[malId]` per question → that route delegates to `getAnimeContext()` in
[lib/jikan.ts](lib/jikan.ts), which wraps Jikan. The question DB never stores anime
metadata; only the `mal_id` link. Everything visual about an anime is fetched at request
time and cached.

**Jikan rate-limit defense lives in exactly one place.** Jikan allows ~3 req/sec. The
only protection is `next: { revalidate: 3600 }` on the `fetch` inside `getAnimeContext()`,
which leans on Next.js's server fetch cache so each `mal_id` hits Jikan at most once per
hour. Because of this, `app/api/anime/[malId]/route.ts` must **not** be `force-dynamic` —
making it dynamic would disable the cache and risk rate-limit bans.

**`getAnimeContext()` never throws.** On any failure (network, non-200, rate limit,
missing data) it returns a well-formed `fallbackContext` ("Unknown Anime", null fields).
The client and `ContextCard` rely on this — they handle null fields, not exceptions.
Preserve this total-function contract when editing it.

**Randomization requires `force-dynamic`.** `app/api/questions/route.ts` is
`export const dynamic = "force-dynamic"` because the Fisher–Yates shuffle must run per
request; otherwise Next would statically cache one fixed ordering at build time.

**Shared types are the API↔client contract.** [lib/types.ts](lib/types.ts) defines
`QuizQuestion`, `AnimeContext`, `QuestionsResponse`. API route responses and client state
are typed against these — change a shape here and update both sides together.

**Prisma client is a hot-reload-safe singleton** ([lib/prisma.ts](lib/prisma.ts)): cached
on `globalThis` in non-production so HMR doesn't exhaust the connection pool. Always import
`{ prisma }` from this module; never `new PrismaClient()` elsewhere.

**Grading is client-side.** `/api/questions` ships `correctAnswerIndex` in the payload and
`QuizClient` checks answers locally. There is no server-side answer validation — fine for a
trivia toy, but relevant if you ever add anti-cheat or authoritative scoring.

**Score persistence is best-effort.** `ScoreSummary` POSTs the final score to
`/api/scores` exactly once (guarded by `postedRef`) and swallows failures — a flaky network
never blocks the results screen. `UserScore` rows are write-mostly; nothing in the UI reads
the top-10 `GET /api/scores` yet.

## Conventions

- Path alias `@/*` maps to the repo root (e.g. `@/lib/prisma`, `@/components/QuizClient`).
- Next.js 15: dynamic route `params` are async — they must be `await`ed (see the
  `[malId]` route).
- `DATABASE_URL` (in `.env`, mirrored by `.env.example`) must match the credentials in
  `docker-compose.yml` (`anime_user` / `anime_password` / `anime_db`).
