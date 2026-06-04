---
name: project-anime-trivia
description: Architecture, constraints, and test setup for the Anime Trivia Next.js 15 app
metadata:
  type: project
---

Next.js 15 / Prisma 5 / PostgreSQL 15 anime trivia quiz app.

**Why:** Co-op project; QA testing session on branch `Fluk`.

**DB:** Docker container `agent-postgres-1` mapped to host port 5433 (NOT 5432 — Windows native PG18 collides). `DATABASE_URL` in `.env` already points at 5433. 100 seeded questions, `UserScore` table (write-mostly).

**Test framework:** Vitest 4.x added as devDependency. Config at `vitest.config.ts`. Script: `npm run test` = `vitest run`. Test files in `tests/` directory.

**Mocking pattern:** `next/server` is mocked with a minimal `NextResponse.json` shim so route handlers can be imported directly without a running Next server. Route handlers are tested by direct import, not HTTP.

**DB tests:** `questions-route.test.ts` and `scores-route.test.ts` hit the real live DB. `jikan.test.ts` and `anime-route.test.ts` mock `fetch` and `getAnimeContext` respectively — no network.

**Key constraints from CLAUDE.md:**
- Import `{ prisma }` from `lib/prisma.ts` only
- Anime route must NOT be `force-dynamic`
- `getAnimeContext()` is a total function — must never throw
- Do not wipe Question table; UserScore rows added by tests are acceptable

**How to apply:** When writing future tests, use the same NextResponse shim pattern. DB is accessible via direct Prisma import. Port 5433, not 5432.
