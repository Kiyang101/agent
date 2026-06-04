---
name: db-port-5433
description: Anime Trivia Postgres uses host port 5433, not 5432, due to a native Windows PG18 collision
metadata:
  type: project
---

The Anime Trivia Docker Postgres is mapped to host port **5433** (`5433:5432` in docker-compose.yml; `DATABASE_URL` uses `localhost:5433`), NOT the conventional 5432.

**Why:** The Windows machine runs a native `postgresql-x64-18` service already listening on `0.0.0.0:5432` (IPv4). `localhost` resolves to IPv4 first, so host connections to 5432 hit the native PG18 (which lacks the `anime_user` role) and fail with Prisma `P1000: Authentication failed` — the Docker container never gets reached. This is why `db:push`/`db:seed` silently left the DB empty.

**How to apply:** Keep the container on 5433. If `db:push`/`db:seed` fail with P1000 auth errors, suspect the 5432 native-service collision, not bad credentials. The native PG18 service was left running untouched; only stop it if reclaiming 5432 and it serves no other project.
