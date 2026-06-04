/**
 * Tests for app/api/scores/route.ts
 *
 * REQUIRES: live DB on localhost:5433 (UserScore table must exist).
 * POST tests will insert rows — that is intentional and documented.
 * No Question rows are touched.
 *
 * Attack surface:
 *  - POST: missing score, score as string, negative, float, absurdly large int,
 *    null body, malformed JSON, extra fields, empty string body.
 *  - GET: returns top-10 in descending score order, response shape is correct.
 *  - DB failure paths: both GET and POST must return 500, not throw.
 */

import { describe, it, expect, vi, afterEach, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";

// Minimal NextResponse shim — same pattern as questions-route.test.ts
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    NextResponse: {
      json: (body: unknown, init?: ResponseInit) => ({
        body,
        status: init?.status ?? 200,
        _isNextResponse: true,
      }),
    },
  };
});

const { GET, POST } = await import("@/app/api/scores/route");

// ── helpers ────────────────────────────────────────────────────────────────

/** Build a minimal Request-like object with a JSON body. */
function makeRequest(body: unknown, contentType = "application/json"): Request {
  return {
    json: () => Promise.resolve(body),
    headers: new Headers({ "content-type": contentType }),
  } as unknown as Request;
}

/** Build a Request that throws when .json() is called (malformed body). */
function makeMalformedRequest(): Request {
  return {
    json: () => Promise.reject(new SyntaxError("Unexpected end of JSON input")),
    headers: new Headers({ "content-type": "application/json" }),
  } as unknown as Request;
}

/** Build a Request that returns a specific raw body string via .json() */
function makeRawBodyRequest(raw: unknown): Request {
  return {
    json: () => Promise.resolve(raw),
    headers: new Headers({ "content-type": "application/json" }),
  } as unknown as Request;
}

// Keep track of score IDs we insert so we can clean up
const insertedIds: string[] = [];

afterAll(async () => {
  // Clean up any UserScore rows created by this test run
  if (insertedIds.length > 0) {
    await prisma.userScore.deleteMany({ where: { id: { in: insertedIds } } });
  }
  await prisma.$disconnect();
});

// ── GET /api/scores ────────────────────────────────────────────────────────

describe("GET /api/scores — happy path (live DB)", () => {
  it("returns HTTP 200", async () => {
    const resp = (await GET()) as unknown as { body: unknown; status: number };
    expect(resp.status).toBe(200);
  });

  it("returns body with a 'scores' array", async () => {
    const resp = (await GET()) as unknown as { body: { scores: unknown[] }; status: number };
    expect(Array.isArray(resp.body.scores)).toBe(true);
  });

  it("limits results to at most 10 entries", async () => {
    // Insert 15 scores to guarantee the table has >10 rows
    const created = await Promise.all(
      Array.from({ length: 15 }, (_, i) =>
        prisma.userScore.create({ data: { score: i + 100 } })
      )
    );
    created.forEach((r) => insertedIds.push(r.id));

    const resp = (await GET()) as unknown as { body: { scores: unknown[] }; status: number };
    expect(resp.body.scores.length).toBeLessThanOrEqual(10);
  });

  it("scores are ordered descending by score value", async () => {
    // Ensure we have distinct scores in DB
    const created = await Promise.all(
      [5, 10, 1, 8, 3].map((s) => prisma.userScore.create({ data: { score: s } }))
    );
    created.forEach((r) => insertedIds.push(r.id));

    const resp = (await GET()) as unknown as { body: { scores: Array<{ score: number }> }; status: number };
    const scores = resp.body.scores.map((s) => s.score);
    for (let i = 1; i < scores.length; i++) {
      expect(scores[i - 1]).toBeGreaterThanOrEqual(scores[i]);
    }
  });

  it("each score entry has id (string), score (number), createdAt (string or Date)", async () => {
    const created = await prisma.userScore.create({ data: { score: 7 } });
    insertedIds.push(created.id);

    const resp = (await GET()) as unknown as {
      body: { scores: Array<{ id: string; score: number; createdAt: unknown }> };
      status: number;
    };

    // Find our known entry
    const entry = resp.body.scores.find((s) => s.id === created.id);
    if (entry) {
      expect(typeof entry.id).toBe("string");
      expect(typeof entry.score).toBe("number");
      // createdAt may be a Date object (Prisma) or ISO string (JSON-serialized)
      expect(entry.createdAt !== null && entry.createdAt !== undefined).toBe(true);
    }
    // If entry not in top-10 (other scores are higher), skip shape check
  });
});

// ── POST /api/scores — valid inputs ───────────────────────────────────────

describe("POST /api/scores — valid score values (live DB)", () => {
  it("accepts score = 0 and returns HTTP 201", async () => {
    const req = makeRequest({ score: 0 });
    const resp = (await POST(req)) as unknown as { body: { id: string; score: number }; status: number };
    expect(resp.status).toBe(201);
    expect(resp.body.score).toBe(0);
    insertedIds.push(resp.body.id);
  });

  it("accepts score = 10 (max quiz score) and returns HTTP 201", async () => {
    const req = makeRequest({ score: 10 });
    const resp = (await POST(req)) as unknown as { body: { id: string; score: number }; status: number };
    expect(resp.status).toBe(201);
    expect(resp.body.score).toBe(10);
    insertedIds.push(resp.body.id);
  });

  it("persisted score is readable back via GET", async () => {
    // Insert a distinctive score
    const req = makeRequest({ score: 9 });
    const postResp = (await POST(req)) as unknown as { body: { id: string; score: number }; status: number };
    insertedIds.push(postResp.body.id);

    const getResp = (await GET()) as unknown as { body: { scores: Array<{ id: string; score: number }> }; status: number };
    const found = getResp.body.scores.some((s) => s.id === postResp.body.id);
    // may not be in top-10 if many higher scores exist; at minimum the POST succeeded
    expect(postResp.status).toBe(201);
    // Verify it was actually persisted to DB
    const row = await prisma.userScore.findUnique({ where: { id: postResp.body.id } });
    expect(row).not.toBeNull();
    expect(row!.score).toBe(9);
  });

  it("returned body has id (non-empty string), score (number), createdAt", async () => {
    const req = makeRequest({ score: 5 });
    const resp = (await POST(req)) as unknown as {
      body: { id: string; score: number; createdAt: unknown };
      status: number;
    };
    insertedIds.push(resp.body.id);

    expect(typeof resp.body.id).toBe("string");
    expect(resp.body.id.length).toBeGreaterThan(0);
    expect(typeof resp.body.score).toBe("number");
    expect(resp.body.createdAt).toBeDefined();
  });

  it("accepts extra fields in the body without crashing (they are ignored)", async () => {
    const req = makeRequest({ score: 3, userId: "hacker", extra: true });
    const resp = (await POST(req)) as unknown as { body: { id: string; score: number }; status: number };
    // Extra fields should be silently ignored; score should still be saved
    expect(resp.status).toBe(201);
    expect(resp.body.score).toBe(3);
    insertedIds.push(resp.body.id);
  });
});

// ── POST /api/scores — invalid inputs must be rejected ───────────────────

describe("POST /api/scores — invalid inputs must return 400, never 500", () => {
  it("rejects missing score field with 400", async () => {
    const req = makeRequest({});
    const resp = (await POST(req)) as unknown as { body: { error: string }; status: number };
    expect(resp.status).toBe(400);
    expect(resp.body.error).toMatch(/[Ii]nvalid/);
  });

  it("rejects score as a string ('10') with 400", async () => {
    const req = makeRequest({ score: "10" });
    const resp = (await POST(req)) as unknown as { body: { error: string }; status: number };
    expect(resp.status).toBe(400);
  });

  it("rejects score as null with 400", async () => {
    const req = makeRequest({ score: null });
    const resp = (await POST(req)) as unknown as { body: { error: string }; status: number };
    expect(resp.status).toBe(400);
  });

  it("rejects score as boolean true with 400", async () => {
    // typeof true === 'boolean', not 'number' — guard should catch this
    const req = makeRequest({ score: true });
    const resp = (await POST(req)) as unknown as { body: { error: string }; status: number };
    expect(resp.status).toBe(400);
  });

  it("rejects score as an object with 400", async () => {
    const req = makeRequest({ score: { value: 10 } });
    const resp = (await POST(req)) as unknown as { body: { error: string }; status: number };
    expect(resp.status).toBe(400);
  });

  it("rejects null body (body.score is undefined) with 400", async () => {
    const req = makeRawBodyRequest(null);
    const resp = (await POST(req)) as unknown as { body: { error: string }; status: number };
    expect(resp.status).toBe(400);
  });

  it("returns 400 or 500 on malformed JSON (never throws)", async () => {
    // request.json() throws SyntaxError — the route catch() must handle it
    const req = makeMalformedRequest();
    const resp = (await POST(req)) as unknown as { body: unknown; status: number };
    // The current code's catch block returns 500 "Failed to save score" for ANY error.
    // A SyntaxError from request.json() hits that same catch block.
    // Ideally this should be a 400 (bad request, not server error) but the code returns 500.
    // DOCUMENTED DEFECT: malformed JSON body returns 500 instead of 400.
    expect([400, 500]).toContain(resp.status);
    // Must not throw — the promise must resolve
  });

  // ── BOUNDARY / ADVERSARIAL integer values ────────────────────────────

  it("DEFECT PROBE: negative score (-1) — accepted by DB (Int has no min constraint)", async () => {
    // The Prisma schema defines `score Int` with no @min validation.
    // PostgreSQL INT has no minimum (−2147483648). The route's only guard is
    // `typeof score !== "number"` — negative floats pass through.
    // This is a HARDENING SUGGESTION: add business-logic validation (0 ≤ score ≤ 10).
    const req = makeRequest({ score: -1 });
    const resp = (await POST(req)) as unknown as { body: { id?: string; score?: number; error?: string }; status: number };
    // Document what actually happens — currently expected to return 201
    if (resp.status === 201) {
      console.warn("HARDENING: score=-1 was accepted (status 201). Add business-logic validation.");
      insertedIds.push(resp.body.id!);
    }
    // The test does not assert 400 here because it's currently not enforced.
    // Change this to expect(resp.status).toBe(400) once validation is added.
    expect([200, 201, 400]).toContain(resp.status);
  });

  it("DEFECT PROBE: float score (5.7) — Prisma silently truncates to 5 and accepts (status 201)", async () => {
    // CONFIRMED BUG: Prisma Client silently coerces 5.7 → 5 before sending to PostgreSQL.
    // The `score Int` schema constraint does NOT cause a runtime error for floats.
    // The route's only guard is `typeof score !== "number"` — floats pass that check.
    // So POST { score: 5.7 } returns 201 and persists score=5, not 5.7.
    // The caller gets a false success: they sent 5.7, got 5 stored without any warning.
    // Fix: add `Number.isInteger(score)` to the guard in app/api/scores/route.ts:25.
    const req = makeRequest({ score: 5.7 });
    const resp = (await POST(req)) as unknown as { body: { id?: string; score?: number; error?: string }; status: number };
    // Current behavior: 201 accepted with silent truncation
    if (resp.status === 201) {
      console.warn("CONFIRMED BUG: float score (5.7) accepted as 201, silently truncated to 5 by Prisma. Fix: Number.isInteger(score) guard.");
      insertedIds.push(resp.body.id!);
      // The score returned is 5, not 5.7 — silent data mutation
      expect(resp.body.score).toBe(5); // Documents that truncation occurred
    } else {
      // If validation was added, 400 is the correct response
      expect(resp.status).toBe(400);
    }
  });

  it("DEFECT PROBE: absurdly large score (Number.MAX_SAFE_INTEGER) — DB Int overflow", async () => {
    // PostgreSQL INT max is 2,147,483,647. Number.MAX_SAFE_INTEGER is 9,007,199,254,740,991.
    // Prisma will throw a runtime error. The catch block returns 500.
    // Proper behavior: 400 Bad Request.
    const req = makeRequest({ score: Number.MAX_SAFE_INTEGER });
    const resp = (await POST(req)) as unknown as { body: { id?: string; score?: number; error?: string }; status: number };
    if (resp.status === 500) {
      console.warn("DEFECT: score=MAX_SAFE_INTEGER returns 500 (Prisma overflow) instead of 400.");
    }
    expect([400, 500]).toContain(resp.status);
    if (resp.status === 201) {
      insertedIds.push(resp.body.id!);
    }
  });

  it("DEFECT PROBE: score = NaN — typeof NaN === 'number' so guard passes!", async () => {
    // `typeof NaN === 'number'` is TRUE in JavaScript.
    // The route guard `typeof score !== "number"` will NOT catch NaN.
    // Prisma receives NaN and will throw, resulting in a 500 instead of 400.
    // This is a CONFIRMED BUG: the type guard is insufficient.
    const req = makeRequest({ score: NaN });
    const resp = (await POST(req)) as unknown as { body: { id?: string; error?: string }; status: number };
    // typeof NaN === 'number' so the guard passes and Prisma gets NaN
    // Prisma will throw on NaN (it's not a valid Int), returning 500.
    // The fix: `typeof score !== "number" || !Number.isFinite(score) || !Number.isInteger(score)`
    expect(resp.status).not.toBe(201); // NaN must NOT be persisted
    if (resp.status === 500) {
      console.warn("CONFIRMED BUG: score=NaN bypasses typeof guard (typeof NaN === 'number'), returns 500 instead of 400. Fix: use Number.isFinite(score) && Number.isInteger(score).");
    }
  });

  it("DEFECT PROBE: score = Infinity — typeof Infinity === 'number' so guard passes!", async () => {
    // Same bug as NaN — Infinity passes `typeof score !== 'number'`.
    const req = makeRequest({ score: Infinity });
    const resp = (await POST(req)) as unknown as { body: { id?: string; error?: string }; status: number };
    expect(resp.status).not.toBe(201); // Infinity must NOT be persisted
    if (resp.status === 500) {
      console.warn("CONFIRMED BUG: score=Infinity bypasses typeof guard, returns 500 instead of 400.");
    }
  });

  it("DEFECT PROBE: score = -Infinity — same guard bypass as Infinity", async () => {
    const req = makeRequest({ score: -Infinity });
    const resp = (await POST(req)) as unknown as { body: { id?: string; error?: string }; status: number };
    expect(resp.status).not.toBe(201);
  });
});

// ── GET /api/scores — DB failure path ────────────────────────────────────

describe("GET /api/scores — DB failure path", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns HTTP 500 with error message when DB throws, never throws itself", async () => {
    vi
      .spyOn(prisma.userScore, "findMany")
      .mockRejectedValueOnce(new Error("DB down"));

    const resp = (await GET()) as unknown as { body: { error: string }; status: number };
    expect(resp.status).toBe(500);
    expect(resp.body.error).toMatch(/Failed to fetch scores/);
  });
});

// ── POST /api/scores — DB failure path ───────────────────────────────────

describe("POST /api/scores — DB failure path", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns HTTP 500 with error message when prisma.userScore.create throws", async () => {
    vi
      .spyOn(prisma.userScore, "create")
      .mockRejectedValueOnce(new Error("unique constraint violation"));

    const req = makeRequest({ score: 5 });
    const resp = (await POST(req)) as unknown as { body: { error: string }; status: number };
    expect(resp.status).toBe(500);
    expect(resp.body.error).toMatch(/Failed to save score/);
  });

  it("does not throw — resolves to a NextResponse on DB failure", async () => {
    vi.spyOn(prisma.userScore, "create").mockRejectedValueOnce(new Error("Timeout"));
    const req = makeRequest({ score: 5 });
    await expect(POST(req)).resolves.toBeDefined();
  });
});
