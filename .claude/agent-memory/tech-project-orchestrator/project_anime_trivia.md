---
name: project-anime-trivia
description: Core facts about the Anime Trivia Next.js 15 project — stack, verified commands, build status, architecture decisions made
metadata:
  type: project
---

Anime Trivia quiz app built from scratch on branch `Fluk`. Full build completed and verified 2026-06-04.

**Why:** Internship (สหกิจ) deliverable — complete production-ready Next.js 15 quiz app with PostgreSQL, Prisma, Jikan API, Tailwind.

**Stack:** Next.js 15 App Router + TypeScript strict, Tailwind CSS 3, Prisma 5 + PostgreSQL 15 (Docker), Jikan REST API v4.

**Verification status (2026-06-04):**
- `npm install` — PASS (prisma generate runs via postinstall)
- `npm run typecheck` (tsc --noEmit strict) — PASS, zero errors
- `npm run lint` (next lint) — PASS, zero warnings/errors

**Key architecture decisions locked in:**
- `app/api/questions/route.ts`: `force-dynamic`, Fisher-Yates shuffle, returns 10 random questions
- `app/api/anime/[malId]/route.ts`: NOT force-dynamic (preserves Next.js fetch cache for Jikan rate-limit defense); awaits async `params` (Next.js 15 requirement)
- `lib/jikan.ts`: total function — never throws; returns `fallbackContext` on any failure; `next: { revalidate: 3600 }`
- `lib/prisma.ts`: hot-reload-safe singleton on `globalThis`
- Grading: client-side in `QuizClient`, `correctAnswerIndex` sent in API response
- Score POST: best-effort once via `useRef` guard in `ScoreSummary`, failures swallowed

**Path alias:** `@/*` → repo root

**DB creds (must match docker-compose.yml):** anime_user / anime_password / anime_db

**How to apply:** When resuming or extending this project, trust these decisions as settled. Do not re-litigate force-dynamic, rate-limit strategy, or singleton pattern.
