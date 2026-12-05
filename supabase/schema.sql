-- Open When database. Run this whole file once in the Supabase SQL editor
-- (Dashboard > SQL Editor > New query > paste > Run). Safe to run again: it drops and recreates
-- the functions and policies, but it DOES NOT delete accounts, letters or collections.
--
-- Accounts use Supabase Auth (email + password). Every account has a profile with a username.
-- Friends are two-way: one person sends a request, the other accepts it.
-- Letters and collections have a sender and a recipient; row-level security makes sure only
-- those two people can ever read them, and only the sender can write them.

-- The old single-demo-account table from Sprint 2 is no longer used.
drop table if exists public.items;

-- ---------- Profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9.]{2,30}$'),
  display_name text not null check (length(display_name) between 1 and 40),
  -- Name of a bundled avatar picture (the test accounts use these); null shows initials.
  avatar text,
  created_at timestamptz not null default now()
);

-- Make a profile automatically when someone signs up. The app passes username and display_name
-- as sign-up metadata.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name, avatar)
  values (
    new.id,
    lower(coalesce(new.raw_user_meta_data->>'username', 'user' || substr(new.id::text, 1, 8))),
    coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), new.raw_user_meta_data->>'username', 'Friend'),
    new.raw_user_meta_data->>'avatar'
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lets the sign-up screen say "That username is taken" before creating the account.
create or replace function public.username_available(p_username text) returns boolean
language sql security definer set search_path = public stable as $$
  select not exists (select 1 from public.profiles where username = lower(p_username));
$$;
grant execute on function public.username_available(text) to anon, authenticated;

-- ---------- Friendships ----------
create table if not exists public.friendships (
  requester uuid not null references public.profiles on delete cascade,
  addressee uuid not null references public.profiles on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester, addressee),
  check (requester <> addressee)
);

create or replace function public.are_friends(a uuid, b uuid) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.friendships
    where status = 'accepted' and ((requester = a and addressee = b) or (requester = b and addressee = a))
  );
$$;

-- ---------- Letters (sent one at a time) ----------
create table if not exists public.letters (
  id text primary key,
  sender uuid not null default auth.uid() references public.profiles on delete cascade,
  recipient uuid not null references public.profiles on delete cascade,
  -- kind, openWhen, text, voice, photo, label, createdAt (the app's SentLetter without ids/dates)
  data jsonb not null,
  sent_at date not null default current_date,
  opened_at date,
  -- The recipient deleted it from their Letters. The sender still sees it as sent.
  hidden_by_recipient boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------- Collections (a bundle of letters to one friend) ----------
create table if not exists public.collections (
  id text primary key,
  sender uuid not null default auth.uid() references public.profiles on delete cascade,
  recipient uuid not null references public.profiles on delete cascade,
  -- name, messages[], createdAt. Each message can carry openedAt and hidden (set by the recipient).
  data jsonb not null,
  -- Null while it's a draft: the recipient can't see it until it's sent.
  sent_at date,
  updated_at timestamptz not null default now()
);

-- ---------- Drafts (private to their owner) ----------
create table if not exists public.drafts (
  id text primary key,
  owner uuid not null default auth.uid() references public.profiles on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- Row-level security ----------
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.letters enable row level security;
alter table public.collections enable row level security;
alter table public.drafts enable row level security;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public' and tablename in ('profiles', 'friendships', 'letters', 'collections', 'drafts')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Signed-in people can look each other up (to add friends by username); you edit only yourself.
create policy "profiles are visible to signed-in users" on public.profiles for select to authenticated using (true);
create policy "you edit your own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- You see friendships you're part of. You can only send requests as yourself, only the person
-- who got a request can accept it, and either side can cancel, decline or unfriend.
create policy "see your friendships" on public.friendships for select to authenticated
  using (auth.uid() in (requester, addressee));
create policy "send friend requests" on public.friendships for insert to authenticated
  with check (requester = auth.uid() and status = 'pending');
create policy "accept requests sent to you" on public.friendships for update to authenticated
  using (addressee = auth.uid()) with check (addressee = auth.uid() and status = 'accepted');
create policy "remove your friendships" on public.friendships for delete to authenticated
  using (auth.uid() in (requester, addressee));

-- Letters: sender and recipient can read; only the sender writes, only to a friend, and only
-- until it's opened. The recipient marks letters opened or hidden through the functions below.
create policy "sender and recipient read letters" on public.letters for select to authenticated
  using (sender = auth.uid() or (recipient = auth.uid() and not hidden_by_recipient));
create policy "send letters to friends" on public.letters for insert to authenticated
  with check (sender = auth.uid() and public.are_friends(sender, recipient));
create policy "edit unopened letters you sent" on public.letters for update to authenticated
  using (sender = auth.uid() and opened_at is null)
  with check (sender = auth.uid() and opened_at is null);
create policy "delete unopened letters you sent" on public.letters for delete to authenticated
  using (sender = auth.uid() and opened_at is null);

-- Collections: the recipient sees one only after it's sent; only the sender writes.
create policy "sender and recipient read collections" on public.collections for select to authenticated
  using (sender = auth.uid() or (recipient = auth.uid() and sent_at is not null));
create policy "make collections for friends" on public.collections for insert to authenticated
  with check (sender = auth.uid() and public.are_friends(sender, recipient));
create policy "edit your collections" on public.collections for update to authenticated
  using (sender = auth.uid()) with check (sender = auth.uid());
create policy "delete your collections" on public.collections for delete to authenticated
  using (sender = auth.uid());

create policy "drafts are private" on public.drafts for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

-- ---------- What the recipient can do ----------
-- p_today is the recipient's local date, so "Opened Dec 4" matches their calendar.
create or replace function public.open_letter(p_id text, p_today date) returns void
language sql security definer set search_path = public as $$
  update public.letters set opened_at = coalesce(opened_at, p_today), updated_at = now()
  where id = p_id and recipient = auth.uid();
$$;

create or replace function public.hide_letter(p_id text) returns void
language sql security definer set search_path = public as $$
  update public.letters set hidden_by_recipient = true, updated_at = now()
  where id = p_id and recipient = auth.uid();
$$;

-- Sets a field on one message inside a collection you received.
create or replace function public.patch_received_message(p_collection text, p_message text, p_patch jsonb) returns void
language sql security definer set search_path = public as $$
  update public.collections c
  set data = jsonb_set(c.data, '{messages}', (
        select coalesce(jsonb_agg(case when m->>'id' = p_message then m || p_patch else m end order by ord), '[]'::jsonb)
        from jsonb_array_elements(c.data->'messages') with ordinality as t(m, ord))),
      updated_at = now()
  where c.id = p_collection and c.recipient = auth.uid() and c.sent_at is not null;
$$;

create or replace function public.open_collection_message(p_collection text, p_message text, p_today date) returns void
language sql security definer set search_path = public as $$
  select public.patch_received_message(p_collection, p_message, jsonb_build_object('openedAt', to_char(p_today, 'YYYY-MM-DD')));
$$;

create or replace function public.hide_collection_message(p_collection text, p_message text) returns void
language sql security definer set search_path = public as $$
  select public.patch_received_message(p_collection, p_message, '{"hidden": true}'::jsonb);
$$;

revoke execute on function public.patch_received_message(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.open_letter(text, date), public.hide_letter(text),
  public.open_collection_message(text, text, date), public.hide_collection_message(text, text) to authenticated;

-- ---------- Live updates ----------
-- A letter sent from one phone shows up on the friend's phone without reloading.
do $$
declare t text;
begin
  foreach t in array array['letters', 'collections', 'friendships'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------- Photo and voice files ----------
-- Private bucket. Files live at <sender id>/<recipient id>/<file>, so the folder names say who
-- may read them: the sender uploads, and both the sender and the recipient can download.
insert into storage.buckets (id, name, public) values ('media', 'media', false) on conflict (id) do nothing;

drop policy if exists "upload your own media" on storage.objects;
drop policy if exists "sender and recipient read media" on storage.objects;
drop policy if exists "replace your own media" on storage.objects;
drop policy if exists "delete your own media" on storage.objects;
create policy "upload your own media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "sender and recipient read media" on storage.objects for select to authenticated
  using (bucket_id = 'media' and auth.uid()::text in ((storage.foldername(name))[1], (storage.foldername(name))[2]));
create policy "replace your own media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete your own media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- Keep the recipient's marks when the sender edits a collection ----------
-- The sender's app saves the whole collection; this carries over which messages the recipient
-- already opened or deleted, so an edit can never "unopen" a letter.
create or replace function public.keep_recipient_marks() returns trigger
language plpgsql set search_path = public as $$
begin
  new.data := jsonb_set(new.data, '{messages}', coalesce((
    select jsonb_agg(
      case when o.m is null then n.m
           else n.m || jsonb_strip_nulls(jsonb_build_object('openedAt', o.m->'openedAt', 'hidden', o.m->'hidden')) end
      order by n.ord)
    from jsonb_array_elements(coalesce(new.data->'messages', '[]'::jsonb)) with ordinality as n(m, ord)
    left join jsonb_array_elements(coalesce(old.data->'messages', '[]'::jsonb)) as o(m) on o.m->>'id' = n.m->>'id'
  ), '[]'::jsonb));
  return new;
end $$;

drop trigger if exists keep_recipient_marks on public.collections;
create trigger keep_recipient_marks before update on public.collections
  for each row execute function public.keep_recipient_marks();
