-- ============================================================================
-- Kept — RLS isolation test
-- Proves that user A cannot read, insert, update or delete user B's data.
--
-- How to run (from the repo root, with the Supabase CLI):
--   supabase db reset                      # applies migrations + seed
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_isolation_test.sql
--
-- The DATABASE_URL is the local Postgres URL printed by `supabase status`
-- (e.g. postgresql://postgres:postgres@127.0.0.1:54322/postgres).
-- The script exits non-zero if any assertion fails.
-- ============================================================================

create temp table test_results (
  name text primary key,
  passed boolean not null,
  detail text
);

-- The script runs as postgres but asserts run as `authenticated`;
-- give that role access to the results table.
grant select, insert, update, delete on test_results to authenticated;

-- Fixed test identities.
\set user_a '11111111-1111-1111-1111-111111111111'
\set user_b '22222222-2222-2222-2222-222222222222'

-- ---------------------------------------------------------------------------
-- Setup: two users (the on_auth_user_created trigger creates their profiles)
-- and one row of data each, inserted as the service/postgres role.
-- ---------------------------------------------------------------------------
begin;

-- Idempotency: remove any leftovers from a previous run of this script.
delete from storage.objects where bucket_id = 'documents' and (
  name like '11111111-1111-1111-1111-111111111111/%'
  or name like '22222222-2222-2222-2222-222222222222/%'
);
delete from auth.users where id in (:'user_a', :'user_b');

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change, email_change_token_new
) values (
  :'user_a', 'authenticated', 'authenticated', 'kept-test-a@example.com', '',
  now(), '{"provider":"email","providers":["email"]}', '{}', '', '', '', ''
), (
  :'user_b', 'authenticated', 'authenticated', 'kept-test-b@example.com', '',
  now(), '{"provider":"email","providers":["email"]}', '{}', '', '', '', ''
);

insert into public.documents (id, user_id, title, doc_type, status)
values
  ('aaaaaaaa-0000-0000-0000-000000000001', :'user_a', 'A warranty doc', 'warranty', 'confirmed'),
  ('bbbbbbbb-0000-0000-0000-000000000001', :'user_b', 'B secret doc', 'invoice', 'confirmed');

insert into public.document_files (document_id, user_id, storage_path)
values ('aaaaaaaa-0000-0000-0000-000000000001', :'user_a', 'a/receipts/file.pdf');

insert into public.reminders (user_id, document_id, kind, due_date)
values (:'user_a', 'aaaaaaaa-0000-0000-0000-000000000001', 'warranty_end', now() + interval '90 days');

insert into public.categories (id, user_id, name)
values ('cccccccc-0000-0000-0000-000000000001', :'user_a', 'Electronics');

commit;

-- ---------------------------------------------------------------------------
-- Act as user A for the whole test transaction below.
-- ---------------------------------------------------------------------------
begin;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', :'user_a', 'role', 'authenticated')::text,
  true
);

-- Test 1: A sees exactly one document (their own).
do $$
declare cnt int;
begin
  select count(*) into cnt from public.documents;
  insert into test_results values (
    'A sees only own documents',
    cnt = 1,
    format('expected 1 document, saw %s', cnt)
  );
end $$;

-- Test 2: A cannot read B's document by id.
do $$
declare cnt int;
begin
  select count(*) into cnt from public.documents where id = 'bbbbbbbb-0000-0000-0000-000000000001';
  insert into test_results values (
    'A cannot read B document by id',
    cnt = 0,
    format('expected 0 rows, saw %s', cnt)
  );
end $$;

-- Test 3: A cannot read B's profile.
do $$
declare cnt int;
begin
  select count(*) into cnt from public.profiles where id = '22222222-2222-2222-2222-222222222222';
  insert into test_results values (
    'A cannot read B profile',
    cnt = 0,
    format('expected 0 rows, saw %s', cnt)
  );
end $$;

-- Test 4: A cannot insert a document owned by B.
do $$
begin
  begin
    insert into public.documents (user_id, title)
    values ('22222222-2222-2222-2222-222222222222', 'injected by A');
    insert into test_results values ('A cannot insert document for B', false, 'insert unexpectedly succeeded');
  exception when insufficient_privilege or check_violation then
    insert into test_results values ('A cannot insert document for B', true, 'insert blocked by RLS');
  end;
end $$;

-- Test 5: A cannot update B's document.
do $$
declare updated int;
begin
  update public.documents set title = 'hacked' where id = 'bbbbbbbb-0000-0000-0000-000000000001';
  get diagnostics updated = row_count;
  insert into test_results values (
    'A cannot update B document',
    updated = 0,
    format('expected 0 rows updated, got %s', updated)
  );
end $$;

-- Test 6: A cannot delete B's document.
do $$
declare deleted int;
begin
  delete from public.documents where id = 'bbbbbbbb-0000-0000-0000-000000000001';
  get diagnostics deleted = row_count;
  insert into test_results values (
    'A cannot delete B document',
    deleted = 0,
    format('expected 0 rows deleted, got %s', deleted)
  );
end $$;

-- Test 7: A cannot read B's document_files / reminders / ai_extractions.
do $$
declare files int; rem int; ext int;
begin
  select count(*) into files from public.document_files where user_id = '22222222-2222-2222-2222-222222222222';
  select count(*) into rem from public.reminders where user_id = '22222222-2222-2222-2222-222222222222';
  select count(*) into ext
  from public.ai_extractions e
  join public.documents d on d.id = e.document_id
  where d.user_id = '22222222-2222-2222-2222-222222222222';
  insert into test_results values (
    'A cannot read B auxiliary rows',
    files = 0 and rem = 0 and ext = 0,
    format('files=%s reminders=%s extractions=%s', files, rem, ext)
  );
end $$;

-- Test 8: A can insert, update and delete their own document.
do $$
declare new_id uuid; updated int; deleted int;
begin
  insert into public.documents (user_id, title) values ('11111111-1111-1111-1111-111111111111', 'A own test doc')
  returning id into new_id;

  update public.documents set title = 'A own test doc renamed' where id = new_id;
  get diagnostics updated = row_count;

  delete from public.documents where id = new_id;
  get diagnostics deleted = row_count;

  insert into test_results values (
    'A can manage own documents',
    new_id is not null and updated = 1 and deleted = 1,
    format('insert ok=%s updated=%s deleted=%s', new_id is not null, updated, deleted)
  );
end $$;

-- Test 9: A can update their own profile (locale).
do $$
declare updated int;
begin
  update public.profiles set locale = 'it' where id = '11111111-1111-1111-1111-111111111111';
  get diagnostics updated = row_count;
  insert into test_results values (
    'A can update own profile',
    updated = 1,
    format('expected 1 row updated, got %s', updated)
  );
end $$;

-- Test 10 (storage): the "documents" bucket only exposes the owner's folder.
do $$
declare visible int; inserted_ok boolean;
begin
  begin
    select count(*) into visible
    from storage.objects
    where bucket_id = 'documents' and name = '22222222-2222-2222-2222-222222222222/some/file.pdf';

    begin
      insert into storage.objects (bucket_id, name)
      values ('documents', '22222222-2222-2222-2222-222222222222/injected.pdf');
      inserted_ok := true;
    exception when others then
      inserted_ok := false;
    end;

    insert into test_results values (
      'storage: A cannot access B folder',
      visible = 0 and not inserted_ok,
      format('visible=%s cross-folder insert allowed=%s', visible, inserted_ok)
    );
  exception when undefined_table or undefined_column or feature_not_supported then
    raise notice 'storage.objects test skipped: %', sqlerrm;
  end;
end $$;

commit;

-- ---------------------------------------------------------------------------
-- Report
-- ---------------------------------------------------------------------------
do $$
declare failed int; total int;
begin
  select count(*) into total from test_results;
  select count(*) into failed from test_results where not passed;

  if failed > 0 then
    raise exception 'RLS ISOLATION TEST FAILED: % of % checks failed. See test_results for details.', failed, total;
  else
    raise notice 'RLS ISOLATION TEST PASSED: all % checks ok.', total;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Cleanup
-- ---------------------------------------------------------------------------
begin;
delete from storage.objects where bucket_id = 'documents' and name like '22222222-2222-2222-2222-222222222222/%';
delete from auth.users where id in (:'user_a', :'user_b');
commit;
