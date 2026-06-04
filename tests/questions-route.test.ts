/**
 * Tests for app/api/questions/route.ts
 *
 * REQUIRES: live DB on localhost:5433 (100 seeded questions).
 * Tests import the route handler directly — no HTTP server needed.
 *
 * Key properties under attack:
 *  - Exactly 10 questions returned
 *  - All fields present and typed per QuizQuestion (lib/types.ts)
 *  - correctAnswerIndex in [0, options.length)
 *  - options is a non-empty string[]
 *  - No duplicates within a single batch (by question id)
 *  - Shuffle actually varies across calls (not a fixed order)
 *  - 500 path: what happens if DB is unavailable (mocked)
 */

import { describe, it, expect, vi, afterEach } from "vitest";
import type { QuestionsResponse, QuizQuestion } from "@/lib/types";

// The route uses NextResponse — provide a minimal shim so the module loads
// outside a Next.js server context.
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    NextResponse: {
      json: (body: unknown, init?: ResponseInit) => ({
        body,
        status: init?.status ?? 200,
        // minimal duck-type for our test assertions
        _isNextResponse: true,
      }),
    },
  };
});

// Import the handler AFTER mocking next/server
const { GET } = await import("@/app/api/questions/route");

// ── helpers ────────────────────────────────────────────────────────────────

async function fetchQuestions(): Promise<{ body: QuestionsResponse; status: number }> {
  const resp = (await GET()) as unknown as { body: QuestionsResponse; status: number };
  return resp;
}

// ── happy path ─────────────────────────────────────────────────────────────

describe("GET /api/questions — happy path (live DB)", () => {
  it("returns HTTP 200", async () => {
    const { status } = await fetchQuestions();
    expect(status).toBe(200);
  });

  it("returns exactly 10 questions", async () => {
    const { body } = await fetchQuestions();
    expect(body.questions).toHaveLength(10);
  });

  it("each question has id as a non-empty string", async () => {
    const { body } = await fetchQuestions();
    for (const q of body.questions) {
      expect(typeof q.id).toBe("string");
      expect(q.id.length).toBeGreaterThan(0);
    }
  });

  it("each question has text as a non-empty string", async () => {
    const { body } = await fetchQuestions();
    for (const q of body.questions) {
      expect(typeof q.text).toBe("string");
      expect(q.text.length).toBeGreaterThan(0);
    }
  });

  it("each question has options as a non-empty string array", async () => {
    const { body } = await fetchQuestions();
    for (const q of body.questions) {
      expect(Array.isArray(q.options)).toBe(true);
      expect(q.options.length).toBeGreaterThan(0);
      for (const opt of q.options) {
        expect(typeof opt).toBe("string");
      }
    }
  });

  it("each question has correctAnswerIndex as an integer in [0, options.length)", async () => {
    const { body } = await fetchQuestions();
    for (const q of body.questions) {
      expect(typeof q.correctAnswerIndex).toBe("number");
      expect(Number.isInteger(q.correctAnswerIndex)).toBe(true);
      expect(q.correctAnswerIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctAnswerIndex).toBeLessThan(q.options.length);
    }
  });

  it("each question has mal_id as a positive integer", async () => {
    const { body } = await fetchQuestions();
    for (const q of body.questions) {
      expect(typeof q.mal_id).toBe("number");
      expect(Number.isInteger(q.mal_id)).toBe(true);
      expect(q.mal_id).toBeGreaterThan(0);
    }
  });

  it("no duplicate question ids within the same batch", async () => {
    const { body } = await fetchQuestions();
    const ids = body.questions.map((q) => q.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("response body keys match exactly the QuizQuestion contract (no extra/missing fields)", async () => {
    const REQUIRED_KEYS: (keyof QuizQuestion)[] = [
      "id",
      "text",
      "options",
      "correctAnswerIndex",
      "mal_id",
    ];
    const { body } = await fetchQuestions();
    for (const q of body.questions) {
      for (const key of REQUIRED_KEYS) {
        expect(q).toHaveProperty(key);
      }
      // No extra fields leaked from Prisma model
      const extraKeys = Object.keys(q).filter(
        (k) => !REQUIRED_KEYS.includes(k as keyof QuizQuestion)
      );
      expect(extraKeys).toHaveLength(0);
    }
  });
});

// ── shuffle correctness ────────────────────────────────────────────────────

describe("GET /api/questions — Fisher-Yates shuffle verification", () => {
  it("two consecutive calls return different orderings at least once in 5 tries", async () => {
    // Probability of same 10-from-100 in exact order: astronomically small.
    // 5 tries is deterministic enough.
    let foundDifferent = false;
    const { body: first } = await fetchQuestions();
    const firstIds = first.questions.map((q) => q.id).join(",");

    for (let i = 0; i < 5; i++) {
      const { body: next } = await fetchQuestions();
      const nextIds = next.questions.map((q) => q.id).join(",");
      if (nextIds !== firstIds) {
        foundDifferent = true;
        break;
      }
    }
    expect(foundDifferent).toBe(true);
  });

  it("two calls may return different question sets (sampling from 100)", async () => {
    // Verify that the pool of 100 is actually being sampled, not the same 10 hardcoded.
    const seen = new Set<string>();
    for (let i = 0; i < 5; i++) {
      const { body } = await fetchQuestions();
      body.questions.forEach((q) => seen.add(q.id));
    }
    // After 5 draws of 10, we should see more than 10 unique IDs if pool is 100
    expect(seen.size).toBeGreaterThan(10);
  });
});

// ── boundary / structure ───────────────────────────────────────────────────

describe("GET /api/questions — boundary conditions", () => {
  it("questions array is within the response envelope { questions: [...] }", async () => {
    const { body } = await fetchQuestions();
    expect(body).toHaveProperty("questions");
    expect(Array.isArray(body.questions)).toBe(true);
  });

  it("all options entries are non-empty strings (no blank option smuggled through)", async () => {
    // Run 3 batches to get broader coverage of the 100-question pool
    for (let batch = 0; batch < 3; batch++) {
      const { body } = await fetchQuestions();
      for (const q of body.questions) {
        for (const opt of q.options) {
          expect(opt.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("correctAnswerIndex always points to a string that is not empty", async () => {
    for (let batch = 0; batch < 3; batch++) {
      const { body } = await fetchQuestions();
      for (const q of body.questions) {
        const answer = q.options[q.correctAnswerIndex];
        expect(typeof answer).toBe("string");
        expect(answer.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

// ── security: correctAnswerIndex exposure ──────────────────────────────────

describe("GET /api/questions — security note (correctAnswerIndex is exposed)", () => {
  it("HARDENING: correctAnswerIndex is present in the response (answer is client-visible)", async () => {
    // This is documented behavior per CLAUDE.md: grading is client-side.
    // This test DOCUMENTS the security property — correctAnswerIndex IS in the payload.
    // If this ever fails, something changed the contract. If it becomes a concern,
    // the fix is server-side answer validation (see CLAUDE.md note on anti-cheat).
    const { body } = await fetchQuestions();
    for (const q of body.questions) {
      expect(q).toHaveProperty("correctAnswerIndex");
    }
  });
});

// ── failure mode: DB unavailable ───────────────────────────────────────────

describe("GET /api/questions — DB failure path", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns HTTP 500 JSON error when prisma.question.findMany throws", async () => {
    // Mock prisma at the module level
    const prismaModule = await import("@/lib/prisma");
    vi
      .spyOn(prismaModule.prisma.question, "findMany")
      .mockRejectedValueOnce(new Error("DB connection refused"));

    const resp = (await GET()) as unknown as { body: unknown; status: number };
    expect(resp.status).toBe(500);
    expect((resp.body as { error: string }).error).toMatch(/Failed to fetch questions/);
  });

  it("does not throw — always returns a NextResponse on DB failure", async () => {
    const prismaModule = await import("@/lib/prisma");
    vi
      .spyOn(prismaModule.prisma.question, "findMany")
      .mockRejectedValueOnce(new Error("Timeout"));

    await expect(GET()).resolves.toBeDefined();
  });
});
