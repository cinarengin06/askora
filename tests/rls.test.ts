import { URL } from 'node:url';

import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

test('bir veli diğer velinin profiline, sorusuna ve dosyasına erişemez', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role authenticated;
      create role anon;
      create schema auth;
      create schema storage;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        'select nullif(current_setting(''request.jwt.claim.sub'',true), '''')::uuid';
      create table storage.buckets(id text, name text, public boolean, file_size_limit integer, allowed_mime_types text[]);
      create table storage.objects(bucket_id text, name text);
      create function storage.foldername(name text) returns text[] language sql immutable as
        'select string_to_array(name, ''/'')';
      alter table storage.objects enable row level security;
      grant usage on schema auth, storage to authenticated;
      grant select, insert, update, delete on storage.objects to authenticated;
    `);
    const folder = new URL('../supabase/migrations/', import.meta.url);
    const file = readdirSync(folder).find(name => name.endsWith('_initial_learning_schema.sql'))!;
    await db.exec(readFileSync(new URL(file, folder), 'utf8'));
    const alice = '00000000-0000-0000-0000-000000000001';
    const bob = '00000000-0000-0000-0000-000000000002';
    await db.query('insert into auth.users values ($1), ($2)', [alice,bob]);
    await db.exec(`
      insert into public.profiles(owner_id,grade) values ('${alice}',5),('${bob}',6);
      insert into public.pages(profile_id,source_group) select id,owner_id::text from public.profiles;
      insert into public.questions(page_id,region) select id, '{}'::jsonb from public.pages;
      insert into storage.objects values ('askora-pages','${alice}/a.jpg'),('askora-pages','${bob}/b.jpg');
      set role authenticated;
      set request.jwt.claim.sub = '${alice}';
    `);
    assert.deepEqual((await db.query('select owner_id from public.profiles')).rows, [{ owner_id: alice }]);
    assert.equal((await db.query('select * from public.questions')).rows.length, 1);
    assert.deepEqual((await db.query('select name from storage.objects')).rows, [{ name: alice + '/a.jpg' }]);
    await assert.rejects(db.query('update public.profiles set owner_id = $1', [bob]), /row-level security/);
    await assert.rejects(db.query('insert into storage.objects values ($1, $2)', ['askora-pages', bob + '/new.jpg']), /row-level security/);
  } finally { await db.close(); }
});
