-- Kept — initial schema (Phase 0)
-- Tables, enums, triggers, indexes. Run with: supabase db push  (or the Supabase SQL editor)

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_plan as enum ('free', 'family', 'pro');
create type public.document_type as enum ('receipt', 'warranty', 'invoice', 'contract', 'manual', 'booking', 'other');
create type public.document_status as enum ('uploaded', 'processing', 'needs_review', 'confirmed', 'failed');
create type public.reminder_kind as enum ('warranty_end', 'return_window', 'renewal', 'custom');
create type public.reminder_status as enum ('active', 'done', 'dismissed');

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  locale text not null default 'en',
  plan public.user_plan not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a profile when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, locale)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'locale', ''), 'en')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- documents
-- ---------------------------------------------------------------------------
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  doc_type public.document_type not null default 'other',
  status public.document_status not null default 'uploaded',
  merchant text,
  product_name text,
  purchase_date date,
  amount_cents integer,
  currency text,
  notes text,
  extracted_text text,
  search_vector tsvector generated always as (
    to_tsvector('simple',
      coalesce(title, '') || ' ' ||
      coalesce(merchant, '') || ' ' ||
      coalesce(product_name, '') || ' ' ||
      coalesce(extracted_text, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_documents_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

create index documents_search_vector_idx on public.documents using gin (search_vector);
create index documents_user_id_idx on public.documents (user_id);
create index documents_user_status_idx on public.documents (user_id, status);

-- ---------------------------------------------------------------------------
-- document_files
-- ---------------------------------------------------------------------------
create table public.document_files (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  mime_type text,
  size_bytes bigint,
  page_count integer,
  created_at timestamptz not null default now()
);

create index document_files_user_id_idx on public.document_files (user_id);
create index document_files_document_id_idx on public.document_files (document_id);

-- ---------------------------------------------------------------------------
-- reminders
-- ---------------------------------------------------------------------------
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  document_id uuid not null references public.documents (id) on delete cascade,
  kind public.reminder_kind not null default 'custom',
  due_date date not null,
  status public.reminder_status not null default 'active',
  notify_days_before integer[] not null default '{}',
  created_at timestamptz not null default now()
);

create index reminders_user_id_idx on public.reminders (user_id);
create index reminders_document_id_idx on public.reminders (document_id);
create index reminders_due_date_idx on public.reminders (due_date) where status = 'active';

-- ---------------------------------------------------------------------------
-- categories (user_id is null for system defaults)
-- ---------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  name text not null,
  icon text,
  created_at timestamptz not null default now()
);

create index categories_user_id_idx on public.categories (user_id);

-- ---------------------------------------------------------------------------
-- document_categories
-- ---------------------------------------------------------------------------
create table public.document_categories (
  document_id uuid not null references public.documents (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (document_id, category_id)
);

create index document_categories_category_id_idx on public.document_categories (category_id);

-- ---------------------------------------------------------------------------
-- ai_extractions (what the AI proposed, separate from confirmed data)
-- ---------------------------------------------------------------------------
create table public.ai_extractions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  raw_json jsonb not null,
  model text,
  confidence real,
  confirmed_by_user boolean not null default false,
  created_at timestamptz not null default now()
);

create index ai_extractions_document_id_idx on public.ai_extractions (document_id);

-- ---------------------------------------------------------------------------
-- Future "Ask Kept" semantic search (pgvector). NOT enabled in Phase 0.
-- Uncomment when the feature is built; pgvector must be enabled in the
-- Supabase dashboard (Database > Extensions) or via:
--   create extension if not exists vector;
--
-- create table public.document_embeddings (
--   id uuid primary key default gen_random_uuid(),
--   document_id uuid not null references public.documents (id) on delete cascade,
--   user_id uuid not null references auth.users (id) on delete cascade,
--   chunk_index integer not null,
--   chunk_text text not null,
--   embedding vector(1536) not null,
--   created_at timestamptz not null default now()
-- );
--
-- create index document_embeddings_user_id_idx on public.document_embeddings (user_id);
-- create index document_embeddings_embedding_idx
--   on public.document_embeddings using hnsw (embedding vector_cosine_ops);
-- ---------------------------------------------------------------------------
