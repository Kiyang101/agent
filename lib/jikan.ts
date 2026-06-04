import type { AnimeContext } from "@/lib/types";

const JIKAN_BASE = "https://api.jikan.moe/v4";

const fallbackContext: AnimeContext = {
  title: "Unknown Anime",
  imageUrl: null,
  synopsis: null,
};

export async function getAnimeContext(malId: number): Promise<AnimeContext> {
  try {
    const res = await fetch(`${JIKAN_BASE}/anime/${malId}`, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return fallbackContext;
    }

    const json = await res.json() as {
      data?: {
        title?: string;
        images?: { jpg?: { large_image_url?: string } };
        synopsis?: string;
      };
    };

    const data = json?.data;

    if (!data) {
      return fallbackContext;
    }

    return {
      title: typeof data.title === "string" ? data.title : "Unknown Anime",
      imageUrl:
        typeof data.images?.jpg?.large_image_url === "string"
          ? data.images.jpg.large_image_url
          : null,
      synopsis: typeof data.synopsis === "string" ? data.synopsis : null,
    };
  } catch {
    return fallbackContext;
  }
}
