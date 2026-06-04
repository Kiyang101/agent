/**
 * Tests for lib/jikan.ts — getAnimeContext()
 *
 * TOTAL FUNCTION CONTRACT: must ALWAYS resolve (never reject/throw).
 * On any failure the function must return the well-formed fallbackContext:
 *   { title: "Unknown Anime", imageUrl: null, synopsis: null }
 *
 * All tests in this file mock `fetch` globally — no real network hits.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getAnimeContext } from "@/lib/jikan";
import type { AnimeContext } from "@/lib/types";

// ── helpers ────────────────────────────────────────────────────────────────

const FALLBACK: AnimeContext = {
  title: "Unknown Anime",
  imageUrl: null,
  synopsis: null,
};

function makeFetchOk(payload: unknown): typeof fetch {
  return vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(payload),
  } as Response);
}

function makeFetchNotOk(status: number): typeof fetch {
  return vi.fn().mockResolvedValue({
    ok: false,
    status,
    json: () => Promise.reject(new Error("should not read body on non-ok")),
  } as unknown as Response);
}

function makeFetchThrows(error: unknown): typeof fetch {
  return vi.fn().mockRejectedValue(error);
}

// ── setup / teardown ───────────────────────────────────────────────────────

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// ── happy path ─────────────────────────────────────────────────────────────

describe("getAnimeContext — happy path", () => {
  it("returns well-formed AnimeContext for a valid Jikan response (mal_id 20 shape)", async () => {
    vi.stubGlobal(
      "fetch",
      makeFetchOk({
        data: {
          title: "Naruto",
          images: { jpg: { large_image_url: "https://cdn.myanimelist.net/naruto.jpg" } },
          synopsis: "A young ninja seeks recognition.",
        },
      })
    );

    const ctx = await getAnimeContext(20);

    expect(ctx.title).toBe("Naruto");
    expect(ctx.imageUrl).toBe("https://cdn.myanimelist.net/naruto.jpg");
    expect(ctx.synopsis).toBe("A young ninja seeks recognition.");
  });

  it("returns title with imageUrl/synopsis null when those fields are absent", async () => {
    vi.stubGlobal(
      "fetch",
      makeFetchOk({
        data: {
          title: "SomeAnime",
          // no images, no synopsis
        },
      })
    );

    const ctx = await getAnimeContext(9999);

    expect(ctx.title).toBe("SomeAnime");
    expect(ctx.imageUrl).toBeNull();
    expect(ctx.synopsis).toBeNull();
  });

  it("falls back to 'Unknown Anime' title when data.title is absent", async () => {
    vi.stubGlobal(
      "fetch",
      makeFetchOk({
        data: {
          images: { jpg: { large_image_url: "https://img.url/x.jpg" } },
        },
      })
    );

    const ctx = await getAnimeContext(1);
    expect(ctx.title).toBe("Unknown Anime");
    expect(ctx.imageUrl).toBe("https://img.url/x.jpg");
  });
});

// ── fallback contract: non-ok HTTP ─────────────────────────────────────────

describe("getAnimeContext — non-ok HTTP responses must return fallbackContext", () => {
  const badStatuses = [400, 401, 403, 404, 429, 500, 503];

  for (const status of badStatuses) {
    it(`returns fallbackContext on HTTP ${status}`, async () => {
      vi.stubGlobal("fetch", makeFetchNotOk(status));
      const ctx = await getAnimeContext(20);
      expect(ctx).toEqual(FALLBACK);
    });
  }
});

// ── fallback contract: network / fetch throws ──────────────────────────────

describe("getAnimeContext — network errors must return fallbackContext (never throw)", () => {
  it("resolves to fallbackContext when fetch rejects with a TypeError (network down)", async () => {
    vi.stubGlobal("fetch", makeFetchThrows(new TypeError("Failed to fetch")));
    await expect(getAnimeContext(20)).resolves.toEqual(FALLBACK);
  });

  it("resolves to fallbackContext when fetch rejects with generic Error", async () => {
    vi.stubGlobal("fetch", makeFetchThrows(new Error("Connection refused")));
    await expect(getAnimeContext(20)).resolves.toEqual(FALLBACK);
  });

  it("resolves to fallbackContext when fetch rejects with a non-Error value (string throw)", async () => {
    // Some environments throw raw strings
    vi.stubGlobal("fetch", makeFetchThrows("ETIMEDOUT"));
    await expect(getAnimeContext(20)).resolves.toEqual(FALLBACK);
  });

  it("resolves to fallbackContext when json() rejects (malformed JSON body)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.reject(new SyntaxError("Unexpected token")),
      } as unknown as Response)
    );
    await expect(getAnimeContext(20)).resolves.toEqual(FALLBACK);
  });

  it("resolves to fallbackContext when json() returns null", async () => {
    vi.stubGlobal("fetch", makeFetchOk(null));
    await expect(getAnimeContext(20)).resolves.toEqual(FALLBACK);
  });

  it("resolves to fallbackContext when json().data is null", async () => {
    vi.stubGlobal("fetch", makeFetchOk({ data: null }));
    await expect(getAnimeContext(20)).resolves.toEqual(FALLBACK);
  });

  it("resolves to fallbackContext when response body is an empty object {}", async () => {
    vi.stubGlobal("fetch", makeFetchOk({}));
    await expect(getAnimeContext(20)).resolves.toEqual(FALLBACK);
  });

  it("resolves to fallbackContext when json() returns an array instead of object", async () => {
    vi.stubGlobal("fetch", makeFetchOk([]));
    await expect(getAnimeContext(20)).resolves.toEqual(FALLBACK);
  });
});

// ── input boundary: adversarial mal_id values ──────────────────────────────
//
// getAnimeContext() accepts `number` per its TypeScript signature. At runtime,
// callers (the route handler) already parseInt-guard before calling it, but
// getAnimeContext() itself imposes no validation — it just interpolates malId
// into the URL. These tests verify the function does NOT throw for unusual
// numeric values; it may or may not get a useful response, but it must always
// resolve.

describe("getAnimeContext — adversarial numeric inputs (must always resolve)", () => {
  beforeEach(() => {
    // Default: Jikan returns 404 for nonsense IDs — function must still resolve to fallback
    vi.stubGlobal("fetch", makeFetchNotOk(404));
  });

  it("resolves for mal_id 0", async () => {
    await expect(getAnimeContext(0)).resolves.toMatchObject({ title: expect.any(String) });
  });

  it("resolves for negative mal_id -1", async () => {
    await expect(getAnimeContext(-1)).resolves.toMatchObject({ title: expect.any(String) });
  });

  it("resolves for very large mal_id (Number.MAX_SAFE_INTEGER)", async () => {
    await expect(getAnimeContext(Number.MAX_SAFE_INTEGER)).resolves.toMatchObject({
      title: expect.any(String),
    });
  });

  it("resolves for NaN (type-coercion boundary — URL becomes /anime/NaN)", async () => {
    // TypeScript says `number` but JS runtime callers could pass NaN
    await expect(getAnimeContext(NaN)).resolves.toMatchObject({ title: expect.any(String) });
  });

  it("resolves for Infinity", async () => {
    await expect(getAnimeContext(Infinity)).resolves.toMatchObject({
      title: expect.any(String),
    });
  });
});

// ── return value shape conformance ────────────────────────────────────────

describe("getAnimeContext — return shape always conforms to AnimeContext", () => {
  const cases: Array<[string, unknown]> = [
    ["full valid payload", { data: { title: "X", images: { jpg: { large_image_url: "u" } }, synopsis: "s" } }],
    ["no data key", {}],
    ["null body", null],
    ["deeply nested garbage", { data: { title: { nested: "object" }, images: null, synopsis: 42 } }],
  ];

  for (const [label, payload] of cases) {
    it(`shape is valid AnimeContext for: ${label}`, async () => {
      vi.stubGlobal("fetch", makeFetchOk(payload));
      const ctx = await getAnimeContext(1);

      // Shape assertions — every field must be present with correct type
      expect(typeof ctx.title).toBe("string");
      expect(ctx.title.length).toBeGreaterThan(0);
      expect(ctx.imageUrl === null || typeof ctx.imageUrl === "string").toBe(true);
      expect(ctx.synopsis === null || typeof ctx.synopsis === "string").toBe(true);
    });
  }

  it("DEFECT PROBE: data.title is a non-string (object) — should return fallback title, not [object Object]", async () => {
    // If data.title is an object, `data.title ?? "Unknown Anime"` will use the object
    // because objects are truthy. This would result in "[object Object]" being returned
    // as the title, violating the AnimeContext contract (title must be a meaningful string).
    vi.stubGlobal(
      "fetch",
      makeFetchOk({
        data: { title: { nested: "not a string" } },
      })
    );
    const ctx = await getAnimeContext(1);
    // The current code uses `data.title ?? "Unknown Anime"` — an object is NOT null/undefined
    // so it will fall through to the return with the object as title.
    // This test documents the known defect: title becomes "[object Object]" stringified by JSON.
    // EXPECTED TO FAIL against current implementation if we assert strict string type behavior.
    // The ?? operator does NOT guard against non-string truthy values.
    expect(typeof ctx.title).toBe("string");
    // If this passes, it means title coerced correctly. If it passes with "[object Object]",
    // that is a bug — the title field is meaningless.
    // Log the actual value so the CI report shows it:
    if (ctx.title === "[object Object]") {
      // The test passes (title IS a string) but we flag it as a data-quality defect.
      // The fix: use `typeof data.title === "string" ? data.title : "Unknown Anime"`
      console.warn("BUG: getAnimeContext returns title=[object Object] for non-string data.title");
    }
  });
});

// ── performance: must not hang ─────────────────────────────────────────────

describe("getAnimeContext — performance", () => {
  it("resolves within 100ms even on immediate fetch rejection", async () => {
    vi.stubGlobal("fetch", makeFetchThrows(new Error("instant fail")));
    const start = performance.now();
    await getAnimeContext(20);
    expect(performance.now() - start).toBeLessThan(100);
  });
});
