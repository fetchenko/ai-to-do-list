# AI To-Do List

AI-powered task manager that turns goals into structured, actionable subtasks using a configurable AI provider.

[![CI](https://github.com/fetchenko/ai-to-do-list/actions/workflows/ci.yml/badge.svg)](https://github.com/fetchenko/ai-to-do-list/actions/workflows/ci.yml) [**Live demo**](https://ai-to-do-list-gilt.vercel.app)

<img src="https://github.com/user-attachments/assets/c7e81998-bcab-468b-8959-a0d7a8d4e5ca" alt="AI subtask generation" width="600">

## Features

- Generates subtasks incrementally with streamed NDJSON responses
- Supports DeepSeek and local Ollama AI providers
- Lets users review and edit AI-generated subtasks before saving
- Prevents overlapping AI requests for each user
- Limits AI generations per user
- Uses optimistic UI updates with automatic rollback
- Supports Supabase email/password authentication
- Secures task ownership with Supabase RLS and database triggers

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Supabase, TanStack Query
- **AI:** DeepSeek API, Ollama
- **Testing:** Vitest, Testing Library, Playwright
- **Tooling:** ESLint, Prettier, GitHub Actions

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/fetchenko/ai-to-do-list.git
cd ai-to-do-list
npm install
```

### 2. Configure Supabase

Create a [Supabase project](https://supabase.com), then apply the migrations:

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and add:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
AI_PROVIDER=
DEEPSEEK_KEY=
```

Set `AI_PROVIDER=ollama` to use a local model. Ollama runs against `localhost:11434` by default and does not require an API key.

### 4. Run locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## Testing

Database tests use the local Supabase stack and pgTAP. Docker must be running.

```bash
npm run test          # Vitest in watch mode
npm run test:run      # Vitest once
npm run test:ui       # Vitest UI
npm run test:e2e      # Playwright tests
npm run test:e2e:ui   # Interactive Playwright mode

# Supabase database tests (starts/resets the local stack and cleans it up)
npm run test:db

# Run pgTAP tests against an already-running local Supabase stack
npm run test:db:only

# Manage the local Supabase stack manually
npm run db:start
npm run db:reset
npm run db:stop
```

The database test script leaves an already-running Supabase stack running. If it starts the stack itself, it stops it when the tests finish.

`SUPABASE_DB_PASSWORD` is the password for your hosted Supabase database; it is used by CLI commands that connect to the hosted database. It is not required to start the local Supabase stack or run `npm run test:db`. To configure it for hosted database operations, copy `supabase/.env.example` to `supabase/.env` and set the password. Keep `supabase/.env` private and never commit it.

## Roadmap

- Drag-and-drop task ordering
- Infinite scrolling for large task lists
- Use existing subtasks as context for new AI suggestions
- Stress-test AI generation locking under concurrent load

## License

[MIT](./LICENSE)
