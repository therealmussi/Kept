# Kept

**Kept: never lose a document again.** Snap a receipt or upload a PDF, and Kept
sorts it, tracks warranties and deadlines, and answers questions about your
documents. Mobile-first PWA built with React, Vite and Supabase.

> **Status: Phase 0 — foundations only.** Auth, design system, i18n, app shell,
> database schema and security are in place. Upload, OCR, AI extraction,
> reminders and Q&A come in later phases.

## Tech stack

- React 18 + Vite + TypeScript
- Tailwind CSS (design tokens as CSS variables)
- React Router
- Supabase (Auth, Postgres, private Storage)
- i18next (English + Italian, easy to extend)
- PWA via `vite-plugin-pwa` (manifest + service worker)

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Supabase project** at [supabase.com](https://supabase.com), then
   copy the env template and fill in your project values:

   ```bash
   cp .env.example .env
   ```

   | Variable                  | Where to find it                                            |
   | ------------------------- | ----------------------------------------------------------- |
   | `VITE_SUPABASE_URL`       | Supabase Dashboard → Project Settings → API → Project URL    |
   | `VITE_SUPABASE_ANON_KEY`  | Supabase Dashboard → Project Settings → API → anon public key |

   Never put the service-role key in `.env` — it must stay server-side only.

3. **Run migrations**

   Option A — Supabase CLI (recommended, also works against the local stack):

   ```bash
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```

   Local development with a full local Supabase:

   ```bash
   supabase start        # boots Postgres, Auth, Storage locally
   supabase db reset     # applies all migrations in supabase/migrations
   supabase status       # prints the local API URL and keys for .env
   ```

   Option B — Dashboard: open the SQL editor and paste the contents of
   `supabase/migrations/*.sql` in filename order (0001 → 0002 → 0003).

4. **Run the app**

   ```bash
   npm run dev
   ```

## Manual steps in the Supabase dashboard

- **Google provider**: Authentication → Providers → Google → enable, and paste
  the Client ID/Client Secret from Google Cloud Console. Add
  `https://<project-ref>.supabase.co/auth/v1/callback` as the authorized
  redirect URI in Google Cloud Console.
- **Redirect URLs**: Authentication → URL Configuration → add
  `http://localhost:5173/**` (and your production URL) to the allowed list so
  email confirmation, password reset and Google sign-in redirect correctly.
- **Storage bucket**: created automatically by migration `0003_storage.sql`
  (private bucket `documents`). If you prefer to create it by hand:
  Storage → New bucket → name `documents`, **Private**.
- **Email templates** (optional): customize the confirmation/reset emails under
  Authentication → Emails.

## Commands

| Command                | What it does                          |
| ---------------------- | ------------------------------------- |
| `npm run dev`          | Start the dev server (localhost:5173) |
| `npm run build`        | Typecheck + production build          |
| `npm run preview`      | Serve the production build            |
| `npm run lint`         | ESLint                                |
| `npm run format`       | Prettier (write)                      |
| `npm run format:check` | Prettier (check only)                 |

## Database & security

- Migrations live in `supabase/migrations` and are plain SQL, applied in
  filename order.
- **Row Level Security is enabled on every table.** Users can only select,
  insert, update and delete rows where `user_id = auth.uid()` (profiles: `id =
  auth.uid()`). `document_categories` and `ai_extractions` are guarded through
  the parent document's `user_id`.
- A trigger (`handle_new_user`) creates a `profiles` row automatically on
  signup.
- Storage: private bucket `documents`, files under
  `{user_id}/{document_id}/{filename}`; policies restrict access to the owner's
  first-level folder. The app uses signed URLs with short expiry — never public
  URLs.
- **Run the isolation test** (proves user A cannot read user B's data):

  ```bash
  supabase db reset
  psql "$(supabase status -o env | grep POSTGRES_URL | cut -d= -f2)" \
    -v ON_ERROR_STOP=1 -f supabase/tests/rls_isolation_test.sql
  ```

  The script prints `RLS ISOLATION TEST PASSED` and exits non-zero on failure.

## Internationalization

- UI strings live in `src/locales/<lang>.json` (currently `en.json`, `it.json`).
- **To add a language** (e.g. German):
  1. Copy `src/locales/en.json` to `src/locales/de.json` and translate it.
  2. Register it in `src/i18n.ts`: add the import to `resources` and add
     `{ code: 'de', label: 'Deutsch' }` to `SUPPORTED_LANGUAGES`.
  3. Add the language to `supportedLngs` (handled by the constant above).
- Language is auto-detected from the browser, switchable in Settings, and
  persisted to `localStorage` (and to the user's profile when signed in).
- Dates and currency are formatted with `Intl` using the active locale
  (`src/lib/format.ts`).

## PWA

- Manifest and service worker are configured in `vite.config.ts`
  (`vite-plugin-pwa`, `registerType: 'autoUpdate'`).
- Icons: `public/pwa-192.png`, `public/pwa-512.png`,
  `public/pwa-maskable-512.png`.
- Installability: serve over HTTPS (or localhost), then "Add to home screen".
- To test the service worker build locally: `npm run build && npm run preview`.

## Project structure

```
src/
  components/       Reusable UI (logo, icons, empty states, buttons, layout)
  pages/            Screen components (auth pages in pages/auth)
  hooks/            useAuth, useToast
  lib/              Supabase client, error mapping, Intl formatters
  locales/          Translation files (en, it)
  types/            Hand-written Supabase Database types (mirror migrations)
supabase/
  migrations/       SQL migrations (schema, RLS, storage)
  tests/            RLS isolation test script
```

## Notes for the next phases

- The `documents.search_vector` column (tsvector, generated) and the GIN index
  are already in place for full-text search.
- A commented-out pgvector block (`document_embeddings` table) sits at the end
  of `0001_initial_schema.sql`, ready for the "Ask Kept" feature.
- `ai_extractions` keeps raw AI output separate from user-confirmed data.
- Billing/plan limits: the `profiles.plan` enum ('free' | 'family' | 'pro') is
  already in the data model; no billing logic is built in Phase 0.
