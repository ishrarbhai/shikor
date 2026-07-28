# Shikor

A two-sided marketplace for immersive local experiences. Hosts (vendors) list events like multi-day farming stays, automotive workshops, crafting sessions, and home maintenance courses. Guests discover, filter, and book them through a dummy wallet with an in-app ledger.

## Stack

- **Next.js 15** (App Router, TypeScript, Tailwind, shadcn/ui)
- **Supabase Cloud** (Postgres + GoTrue + Storage + Realtime)
- **Google OAuth** for sign-in
- **Google Maps JS API** for region / address reveal
- **pnpm** workspaces

## Project structure

```
shikor/
├── apps/web/                # Next.js application
├── packages/supabase/       # SQL migrations, types, seed
├── supabase/                # Supabase CLI config
├── .env.example
└── README.md
```

## Cloud setup

1. Prereqs: Node 20+, pnpm 9+, Supabase CLI.
2. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard). Note the project ref, anon key, and service-role key (Settings → API).
3. Install deps: `pnpm install`.
4. Copy env: `cp .env.example .env.local` and fill in the values from step 2.
5. Link the CLI and push the schema (project ref: `lkljpmmpqoxoajylxdvm`):
   ```bash
   supabase link --project-ref lkljpmmpqoxoajylxdvm
   supabase db push         # applies 0001_init, 0002_wallet_functions, 0003_realtime_messages
   ```
6. (Optional) Load sample data:
   ```bash
   psql "postgresql://postgres.lkljpmmpqoxoajylxdvm:[YOUR-PASSWORD]@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres" -f supabase/seed.sql
   ```
7. Configure Auth in the dashboard:
   - Authentication → URL Configuration: Site URL `http://localhost:3000`, redirect URL `http://localhost:3000/auth/callback`.
   - Authentication → Providers → Google: enable and paste your OAuth client ID/secret.
8. Generate types from the live project:
   ```bash
   supabase gen types typescript --project-id lkljpmmpqoxoajylxdvm > packages/supabase/types/database.ts
   ```
9. Run the app: `pnpm dev` → http://localhost:3000

## Wallet model

Bookings flow through a PL/pgSQL function `create_booking_with_ledger` that creates double-entry `wallet_ledger` rows atomically inside a transaction:

- `credit` → host's available balance (booking amount − platform fee)
- `fee` → platform's cut (configurable via `NEXT_PUBLIC_PLATFORM_FEE_PCT`)

Hosts can request payouts; pending entries move from `pending` → `payout_requested` → `paid`.

## Location reveal

- Public: `events.region` (e.g. district) is shown to anyone.
- Post-booking: `events.full_address` + `lat`/`lng` returned only to guests with a `confirmed` booking row.
- Host phone/email are never exposed to guests — all contact is through in-app messaging.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start Next.js dev server |
| `pnpm build` | Production build |
| `supabase link --project-ref <ref>` | Link CLI to cloud project |
| `supabase db push` | Apply migrations to cloud |
| `supabase gen types typescript --project-id <ref>` | Regenerate `database.ts` |
| `pnpm test` | Run Playwright tests |

## Secret scanning

Pre-commit hooks (`.githooks/pre-commit`) and CI (`.github/workflows/gitleaks.yml`) run [gitleaks](https://github.com/gitleaks/gitleaks) against `.gitleaks.toml` to block any commit that hard-codes a Supabase anon / service_role JWT, Google OAuth secret, or Postgres connection string with an embedded password.

Install the hook after cloning:

```bash
brew install gitleaks
git config core.hooksPath .githooks
```
