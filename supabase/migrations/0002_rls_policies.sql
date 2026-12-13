-- Kept — Row Level Security (Phase 0)
-- Every table gets RLS enabled. Users can only touch their own rows.
-- document_categories and ai_extractions have no user_id column, so their
-- policies go through the parent document.

alter table public.profiles enable row level security;
alter table public.documents enable row level security;
alter table public.document_files enable row level security;
alter table public.reminders enable row level security;
alter table public.categories enable row level security;
alter table public.document_categories enable row level security;
alter table public.ai_extractions enable row level security;

-- ---------------------------------------------------------------------------
-- profiles: id = auth.uid()
-- ---------------------------------------------------------------------------
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());

create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());

create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy "profiles_delete_own" on public.profiles
  for delete using (id = auth.uid());

-- ---------------------------------------------------------------------------
-- documents: user_id = auth.uid()
-- ---------------------------------------------------------------------------
create policy "documents_select_own" on public.documents
  for select using (user_id = auth.uid());

create policy "documents_insert_own" on public.documents
  for insert with check (user_id = auth.uid());

create policy "documents_update_own" on public.documents
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "documents_delete_own" on public.documents
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- document_files: user_id = auth.uid()
-- ---------------------------------------------------------------------------
create policy "document_files_select_own" on public.document_files
  for select using (user_id = auth.uid());

create policy "document_files_insert_own" on public.document_files
  for insert with check (user_id = auth.uid());

create policy "document_files_update_own" on public.document_files
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "document_files_delete_own" on public.document_files
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- reminders: user_id = auth.uid()
-- ---------------------------------------------------------------------------
create policy "reminders_select_own" on public.reminders
  for select using (user_id = auth.uid());

create policy "reminders_insert_own" on public.reminders
  for insert with check (user_id = auth.uid());

create policy "reminders_update_own" on public.reminders
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reminders_delete_own" on public.reminders
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- categories: user_id = auth.uid() (rows with user_id null are system
-- defaults, readable by everyone, writable by nobody here)
-- ---------------------------------------------------------------------------
create policy "categories_select_own_or_system" on public.categories
  for select using (user_id = auth.uid() or user_id is null);

create policy "categories_insert_own" on public.categories
  for insert with check (user_id = auth.uid());

create policy "categories_update_own" on public.categories
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "categories_delete_own" on public.categories
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- document_categories: access via the owning document
-- ---------------------------------------------------------------------------
create policy "document_categories_select_own" on public.document_categories
  for select using (
    exists (
      select 1 from public.documents d
      where d.id = document_categories.document_id and d.user_id = auth.uid()
    )
  );

create policy "document_categories_insert_own" on public.document_categories
  for insert with check (
    exists (
      select 1 from public.documents d
      where d.id = document_categories.document_id and d.user_id = auth.uid()
    )
  );

create policy "document_categories_delete_own" on public.document_categories
  for delete using (
    exists (
      select 1 from public.documents d
      where d.id = document_categories.document_id and d.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- ai_extractions: access via the owning document
-- ---------------------------------------------------------------------------
create policy "ai_extractions_select_own" on public.ai_extractions
  for select using (
    exists (
      select 1 from public.documents d
      where d.id = ai_extractions.document_id and d.user_id = auth.uid()
    )
  );

create policy "ai_extractions_insert_own" on public.ai_extractions
  for insert with check (
    exists (
      select 1 from public.documents d
      where d.id = ai_extractions.document_id and d.user_id = auth.uid()
    )
  );

create policy "ai_extractions_update_own" on public.ai_extractions
  for update using (
    exists (
      select 1 from public.documents d
      where d.id = ai_extractions.document_id and d.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.documents d
      where d.id = ai_extractions.document_id and d.user_id = auth.uid()
    )
  );

create policy "ai_extractions_delete_own" on public.ai_extractions
  for delete using (
    exists (
      select 1 from public.documents d
      where d.id = ai_extractions.document_id and d.user_id = auth.uid()
    )
  );
