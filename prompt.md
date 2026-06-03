You are an elite Senior Full-Stack Engineer specializing in Next.js 15 (App Router), React 19, TypeScript (Strict Mode), and Tailwind CSS v4. Your task is to generate a fully realized, production-ready, beautiful Anime Explorer and Watchlist dashboard in a single response.

Every single file must be completely written out with zero omissions, placeholders, truncated arrays, or "// TODO" comments. The app must compile and run flawlessly on the first try.

---

### 📂 Architecture & Directory Layout

Use standard Next.js path aliases (`@/*`). Generate code for exactly these 5 files, preserving this exact structure:

1. `@/types/anime.ts` - Strict TypeScript interfaces.
2. `@/app/layout.tsx` - Root layout with Inter font, Tailwind setup, and metadata.
3. `@/app/loading.tsx` - Suspense skeleton loader mirroring the dashboard layout.
4. `@/app/page.tsx` - Async Server Component for robust API data fetching.
5. `@/components/AnimeExplorer.tsx` - Client Component handling search filtering, responsive layout orchestration, and localStorage sync.  


---

### 🛠️ Detailed File Specifications

#### 1. `@/types/anime.ts`

Define exact, strict TypeScript interfaces based on the Jikan API v4:

- `Anime`: Includes `mal_id: number`, `title: string`, `images: { webp: { image_url: string; large_image_url: string } }`, `score: number | null`, `episodes: number | null`, `synopsis: string | null`, and `genres: Array<{ mal_id: number; name: string }>`.
- Include any auxiliary helper types or component prop types needed across the app.  


#### 2. `@/app/layout.tsx`

- Clean root layout rendering `children`.
- Set up global Tailwind classes on the HTML body (`bg-slate-950 text-slate-50 antialiased`).  


#### 3. `@/app/loading.tsx`

- Implement a beautiful skeleton loading state using Tailwind’s `animate-pulse`.
- Mirror the exact 2-column layout of the main dashboard: a main grid area with at least 8 animated card skeletons, and a sidebar skeleton panel.  


#### 4. `@/app/page.tsx` (Server Component)

- Fetch top currently airing anime from: `https://api.jikan.moe/v4/seasons/now`.
- **Caching Strategy:** Next.js fetch defaults to uncached. Explicitly force a 1-hour ISR cache to avoid Jikan rate limits: `fetch(url, { next: { revalidate: 3600 } })`.
- **Error Handling:** Wrap the fetch in a robust `try/catch` block. If the API fails or hits a 429 rate limit, gracefully catch the error and pass an empty array `[]` to the client component so the UI renders an elegant "Service temporarily unavailable" state instead of crashing.  


#### 5. `@/components/AnimeExplorer.tsx` (Client Component)

- Must start with the explicit `'use client'` directive.
- **Imports:** Bundle the sidebar code internally within this file or create it as a clean sub-component at the bottom of this file to guarantee single-response delivery.
- **Hydration Safe State:** To completely bypass Next.js hydration mismatches when reading from `localStorage`, you MUST use a `mounted` boolean state inside a `useEffect` hook. Do not read from `localStorage` during initial state assignment. Initialize `watchlist` as an empty array, and populate it inside `useEffect` once `mounted` is true. Return a loading placeholder or the un-hydrated grid structure if `mounted` is false.
- **Search & Filter:** Real-time local filtering on the `title` and `genres` using a controlled text input. If no matches are found, display a polished "No results found" empty state.
- **Layout & Responsiveness:** - Outer container must use a modern responsive layout: Mobile is a single-column layout with a toggleable bottom-drawer or sticky accordion for the watchlist. Desktop (`md` and up) must be a fixed/sticky 2-column layout (Main content grid: 3 columns, Sidebar: 1 column).
  - Cards must feature aspect-ratio locked images, line-clamping for long synopses, pill badges for scores/episodes, and smooth interactive micro-interactions (`transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10`).
  - Add/Remove buttons must feature striking visual states (e.g., Violet/Indigo for "Add to Watchlist", crimson/red for "Remove").
  - Sidebar must show a real-time counter of total saved items and dynamic thumbnails of the watchlisted items with instantaneous 1-click removal.  


---

### 🚨 Imperative Quality Rules

1. **NO CODE TRUNCATION:** Write every file sequentially from top to bottom. Do not use `...rest of code`, `// Insert code here`, or skip lines.
2. **ZERO DEPENDENCIES Outside Core Next.js:** Use pure Tailwind CSS for utility styles and standard inline SVGs styled with Tailwind for icons (e.g., magnifying glass, star, trash icon). Do not import external icon packages like `lucide-react` to prevent package version mismatches.
3. **STRICT TS:** No `any` types allowed. Ensure clean data checking (e.g., `anime.score ?? 'N/A'`) to account for missing API data safely.
