---
name: bugs-anime-trivia
description: Confirmed bugs and hardening gaps found in anime-trivia app during QA session (2026-06-04)
metadata:
  type: project
---

Bugs found during test session on branch `Fluk`. Tests at `tests/` are the live proof.

## CONFIRMED BUGS (tests fail against current code)

### BUG-1: `getAnimeContext()` passes non-string `data.title` through unguarded — SEVERITY: LOW-MEDIUM
- **File:** `lib/jikan.ts:35`
- **Trigger:** Jikan returns `data.title` as a non-string truthy value (object, number, array).
- **Root cause:** `data.title ?? "Unknown Anime"` uses `??` which only guards `null`/`undefined`. A truthy non-string like `{ nested: "foo" }` passes through and becomes the `title` field.
- **Observed:** `typeof ctx.title === 'object'` instead of `'string'`. The `AnimeContext` contract is violated; downstream JSON serialization produces `"[object Object]"` as the title string.
- **Test:** `jikan.test.ts` — "shape is valid AnimeContext for: deeply nested garbage" and "DEFECT PROBE: data.title is a non-string"
- **Fix:** `typeof data.title === 'string' ? data.title : "Unknown Anime"` (same for imageUrl and synopsis)

### BUG-2: `POST /api/scores` accepts `score = NaN` (typeof guard is insufficient) — SEVERITY: MEDIUM
- **File:** `app/api/scores/route.ts:25`
- **Trigger:** `POST { "score": NaN }` — but note JSON.parse drops NaN to `undefined` in standard JSON, so in practice over HTTP this doesn't occur. However the JS route handler can receive NaN via direct module import in tests or if the body is constructed in JS.
- **Root cause:** `typeof NaN === "number"` is `true` in JavaScript. The guard `typeof score !== "number"` does NOT catch NaN.
- **Observed:** Prisma rejects NaN with a `PrismaClientValidationError`, the catch block returns 500. Correct behavior: 400.
- **Fix:** Replace guard with `typeof score !== "number" || !Number.isFinite(score) || !Number.isInteger(score)`

### BUG-3: `POST /api/scores` silently truncates float scores — SEVERITY: MEDIUM
- **File:** `app/api/scores/route.ts:25` + Prisma behavior
- **Trigger:** `POST { "score": 5.7 }` — `typeof 5.7 === 'number'` passes the guard; Prisma coerces to `Int` silently, stores 5.
- **Observed:** Returns HTTP 201 with `score: 5`. Caller sent 5.7, stored 5 — silent data mutation with no error.
- **Fix:** Add `Number.isInteger(score)` to the guard.

### BUG-4 (same root cause as BUG-2): `Infinity` / `-Infinity` bypass guard → 500 — SEVERITY: LOW
- Same pattern: `typeof Infinity === 'number'`. Prisma rejects, catch returns 500 instead of 400.

## HARDENING SUGGESTIONS (not confirmed bugs, but real gaps)

### HARDEN-1: No positive-integer guard on `malId` in the anime route
- `app/api/anime/[malId]/route.ts:9` uses `parseInt()` which passes negative values (-1 → valid parse). No `id > 0` check. Jikan /anime/-1 returns 404, getAnimeContext returns fallback — functionally harmless but semantically wrong.
- **Fix:** `if (isNaN(id) || id <= 0)` return 400.

### HARDEN-2: `parseInt` is lenient on the anime route — "1.5" and "1e5" parse to integers
- `parseInt("1.5", 10)` → 1 (not NaN). These pass the isNaN guard silently.
- **Fix:** Use `Number(malId)` or `/^\d+$/.test(malId)` for strict integer-string matching.

### HARDEN-3: No business-logic bounds on score (0–10)
- `POST { "score": -5 }` returns 201 and persists score=-5. No constraint at DB or route level.
- **Fix:** Add `score < 0 || score > 10` guard for a 10-question quiz.

### HARDEN-4: Malformed JSON body in POST /api/scores returns 500 instead of 400
- `request.json()` throws `SyntaxError` when body is not valid JSON. This is caught by the generic catch and returned as 500 "Failed to save score". Correct HTTP status: 400.
- **Fix:** Separate try/catch around `request.json()` and return 400 on SyntaxError.

### HARDEN-5: `correctAnswerIndex` is exposed in the questions payload (documented, not a bug)
- Grading is client-side per CLAUDE.md. Any user can read the correct answers from the API response. Acceptable for a trivia toy; would need server-side answer validation for anti-cheat.

**How to apply:** Use this list when prioritizing fixes. BUG-1, BUG-3 are the most surprising because they involve silent data corruption or contract violation, not just wrong status codes.
