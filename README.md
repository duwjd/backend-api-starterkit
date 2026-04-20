# Backend API Starter Kit

> **Fastify 5 · TypeScript 5 · Drizzle ORM · SQLite · JWT · Scalar API UI**

A production-ready REST API boilerplate. Clone, configure, and ship.

## Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Runtime | Node.js LTS | 22.x |
| Language | TypeScript | ^5.x |
| Framework | Fastify | ^5.x |
| ORM | Drizzle ORM | ^0.36.x |
| Database | SQLite (better-sqlite3) | ^11.x |
| Auth | @fastify/jwt | ^9.x |
| API Docs | Scalar + @fastify/swagger | OpenAPI 3.1 |
| Validation | Zod | ^3.x |
| Testing | Vitest | ^2.x |
| Logging | Pino (built-in) | — |

## Quick Start

```bash
# 1. Copy env and configure JWT_SECRET (32+ chars required)
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Generate and apply database migrations
npm run db:generate
npm run db:migrate

# 4. Start the development server
npm run dev
```

- Landing page: http://localhost:3000
- Interactive API docs: http://localhost:3000/docs

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/health` | Server status, uptime | — |
| POST | `/auth/register` | Create account (name, email, password) | — |
| POST | `/auth/login` | Login → JWT token | — |
| GET | `/users` | List all users | JWT |
| GET | `/users/:id` | Get user by ID | JWT |
| PATCH | `/users/:id` | Update own profile | JWT |
| DELETE | `/users/:id` | Delete own account | JWT |
| GET | `/docs` | Scalar interactive API explorer | — |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production server |
| `npm test` | Run Vitest test suite |
| `npm run db:generate` | Generate Drizzle migration SQL |
| `npm run db:migrate` | Apply migrations to SQLite |
| `npm run db:studio` | Open Drizzle Studio (DB GUI) |
| `npm run lint` | TypeScript type check |

## Docker

```bash
# Set JWT_SECRET in .env first, then:
docker-compose up --build
```

## Project Structure

```
src/
├── server.ts          # Entry point
├── app.ts             # Fastify app builder
├── config/env.ts      # Environment validation (Zod)
├── db/
│   ├── index.ts       # SQLite connection + auto-migrate
│   └── schema.ts      # Drizzle table definitions
├── plugins/
│   ├── auth.ts        # @fastify/jwt (fp-wrapped)
│   ├── cors.ts        # @fastify/cors
│   ├── rate-limit.ts  # @fastify/rate-limit
│   └── swagger.ts     # OpenAPI 3.1 + Scalar UI
├── hooks/
│   └── authenticate.ts # JWT auth hook
└── routes/
    ├── health.ts
    ├── auth/          # register + login
    └── users/         # CRUD with ownership checks

public/index.html      # Landing page
tests/                 # Vitest test suite (in-memory SQLite)
drizzle/               # Migration SQL files
```

## License

MIT
