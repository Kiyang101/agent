# Anime Trivia

A Next.js 15 App Router quiz application. 100 questions across 10 anime series, enriched with live cover art and synopses from the Jikan (MyAnimeList) API.

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript strict)
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL 15 (Docker)
- **ORM:** Prisma
- **External API:** Jikan REST API v4

## First-Time Setup (run in this exact order)

```bash
# 1. Install dependencies (also runs prisma generate via postinstall)
npm install

# 2. Start the PostgreSQL container
npm run db:up

# 3. Sync the Prisma schema to the database
npm run db:push

# 4. Seed the database with 100 quiz questions
npm run db:seed

# 5. Start the development server
npm run dev
```

The app will be available at http://localhost:3000

## All Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server at http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking (no emit) |
| `npm run db:up` | Start the PostgreSQL Docker container |
| `npm run db:down` | Stop the PostgreSQL Docker container |
| `npm run db:push` | Sync schema.prisma to the database |
| `npm run db:seed` | Insert 100 quiz questions into the database |
| `npm run db:studio` | Open Prisma Studio (visual DB browser) |

## Environment Variables

Copy `.env.example` to `.env`. The defaults match the Docker Compose credentials and should work out of the box:

```
DATABASE_URL="postgresql://anime_user:anime_password@localhost:5432/anime_db?schema=public"
```

## Architecture Notes

- Questions are stored in PostgreSQL and fetched randomly (10 per session) via `/api/questions`.
- Anime metadata (title, cover art, synopsis) is fetched from Jikan at runtime and cached for 1 hour via Next.js fetch cache.
- Grading is client-side — `correctAnswerIndex` is included in the API response.
- Scores are persisted best-effort to `/api/scores` after quiz completion.
