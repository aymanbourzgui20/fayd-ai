# Fayd.ai

Fayd is a responsive tutoring app for Moroccan 2BAC Sciences Physiques and Sciences Mathématiques students. It uses Next.js App Router, Supabase Auth/Postgres, and a server-only OpenAI-compatible chat-completions adapter. No local model, training, GPU, Docker, or vector database is needed.

## Requirements

- Node.js 22.12 or newer (Node 22 LTS recommended; required by the installed OpenAI SDK and Vitest versions)
- pnpm 10 or newer (`npm install --global pnpm`)
- A Supabase project
- An OpenAI-compatible LLM gateway (unless using explicit demo mode)

## Local development on Windows

Install Node.js LTS and pnpm, then in PowerShell:

```powershell
git clone https://github.com/aymanbourzgui20/fayd-ai.git
cd fayd
pnpm install
Copy-Item .env.example .env.local
```

Fill in `.env.local` as described below. Then start the app:

```powershell
pnpm dev
```

Open <http://localhost:3000>. The production checks are:

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

## Supabase setup

1. Create a Supabase project and copy its Project URL and anon/publishable client key from the project API settings.
2. Put those values in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`. These are browser-safe public credentials; never put a service-role key here.
3. In Supabase **SQL Editor**, run `supabase/migrations/202612270001_initial_schema.sql`. It creates `profiles`, `conversations`, and `messages`, indexes, timestamp triggers, ownership constraints, and RLS policies.
4. In **Authentication → URL Configuration**, add `http://localhost:3000` to allowed redirect URLs for local use and your HTTPS domain for deployment.
5. Configure email confirmation as desired in Supabase Auth. With confirmation enabled, students confirm their address before continuing to onboarding.

The app uses `@supabase/ssr` cookie sessions. Route handlers call `getUser()` and use the signed-in student's database client, so RLS also applies on the server. Profile and conversation ownership are checked before use.

## LLM gateway

Set:

```dotenv
LLM_BASE_URL=https://your-gateway.example/v1
LLM_API_KEY=your-secret-key
LLM_MODEL=the-model-id-from-your-gateway
LLM_TIMEOUT_MS=60000
LLM_MAX_OUTPUT_TOKENS=2000
LLM_MOCK_MODE=false
```

The adapter sends `POST {LLM_BASE_URL}/chat/completions` with a bearer API key and the configured model. `LLM_BASE_URL` is the endpoint prefix, often including `/v1`; do not append `/chat/completions` yourself. The gateway needs to accept OpenAI-compatible chat-completions JSON. Keep the API key only in server environment variables. If the gateway uses another request format, update the isolated adapter in `src/lib/llm/openai-compatible.ts` after checking that provider's documentation.

The adapter uses the official OpenAI Node SDK with `baseURL` set from `LLM_BASE_URL`. FreeLLMAPI documents this OpenAI-compatible interface at `http://localhost:3001/v1` for a local instance and serves chat requests at `/v1/chat/completions`; set `LLM_BASE_URL` to include `/v1`, for example `http://localhost:3001/v1`. Copy the unified key from FreeLLMAPI into `LLM_API_KEY`. On a deployed Fayd server, `localhost` means that server itself, so use a reachable FreeLLMAPI endpoint instead if the gateway runs elsewhere. See the [FreeLLMAPI client guide](https://github.com/emmgmm/FreeLLMAPI/blob/main/docs/en/clients/01-agent-clients.md) and [API reference](https://github.com/apollodb/FreeLLMAPI/blob/main/docs/api.md).

For UI demonstrations with no real model call, set `LLM_MOCK_MODE=true`. The tutor labels its reply as demonstration output. Mock mode is not a working AI connection.

Optional beta signup gate: set `BETA_INVITE_CODE` to a private value. Signup then requires it; leave it blank to allow open registration.

## Local demo account

Open `/demo` (or choose **Explorer le compte démo** on the landing, login, or signup page). It does not need Supabase credentials and uses a sample student profile. The dashboard, preferences, sample conversation, and tutor composer are interactive. Tutor responses are fixed demonstrations, labeled as simulated, and are not sent to an AI provider. Demo preferences and messages are temporary and are not saved. This demo does not test real authentication or database privacy; use configured student accounts for those checks.

## Supabase migrations

For the first setup, the SQL Editor method above is sufficient and does not require Docker. If using Supabase CLI, link the project and apply migrations with `supabase db push` from a machine where the CLI is installed and authenticated. Review any migration against the target project before applying it.

## Formatting and tests

```powershell
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test
pnpm test:e2e:install
pnpm test:e2e
pnpm build
```

Unit and React interaction tests run with Vitest, jsdom, and React Testing Library. Browser tests use Playwright Chromium and exercise the credential-free demo, signup-to-demo navigation, and a mobile-width overflow check. Playwright’s browser binary is installed separately by `pnpm test:e2e:install`; run that command on Windows 11 or Windows Server 2019+ rather than in the Android development shell.

## VPS deployment (16 GB RAM)

1. Install Node.js 22 LTS and pnpm on the VPS.
2. Check out the project, run `pnpm install --frozen-lockfile`, and create a production `.env.local` (or provide the same variables through the process manager).
3. Apply the SQL migration to the production Supabase project and allow the deployed HTTPS URL in Supabase Auth.
4. Run `pnpm build`, then `pnpm start` behind a reverse proxy such as Nginx or Caddy with HTTPS.
5. Keep the app process under systemd or a process manager, restrict access to environment files, and never commit them.

The app is a single Next.js process and Supabase-hosted database; it does not need a GPU or container orchestration. In-memory rate limiting is per app process, so use a shared limiter if you later run multiple app instances.

## Project map

```text
src/app/             App Router pages and API handlers
src/components/      Auth, app shell, settings and tutor UI
src/lib/llm/         Server-side chat-completions adapter
src/lib/supabase/    SSR browser/server clients
src/prompts/         Versioned Fayd teaching prompt
supabase/migrations/ PostgreSQL schema, indexes and RLS
src/**/*.test.*      Vitest and React Testing Library coverage
e2e/                 Playwright browser tests
```

## Current scope and limitations

Signup/login/logout, profile onboarding/settings, dashboard, owned conversation history, tutoring requests, retry-safe user-message IDs, Markdown/KaTeX output, and demonstration mode are implemented. The LLM adapter expects the OpenAI-compatible chat-completions format. Live signup, RLS isolation, and real tutoring require credentials and a configured Supabase/LLM project, so those cannot be claimed verified without those services. Rate limiting is a small per-process safeguard for the initial beta, not a distributed abuse-control system. Arabic response direction is supported in the tutoring pane; the rest of the application chrome remains French.

This privacy notice describes storage/use in the product but is not a legal compliance claim.
