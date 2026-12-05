-- Open When test accounts. Run in the Supabase SQL editor after schema.sql and demo.sql.
-- Creates these accounts already confirmed (no email needed), skipping any that exist.
-- Every test account uses the same password: openwhen147
--
--   jamie@openwhen.test   @jamie   the demo account (Settings > Reset demo fills it with mock data)
--   maya@openwhen.test    @maya    friend
--   pri@openwhen.test     @pri     friend (sent the voice letter in the simple task)
--   brian@openwhen.test   @brian   friend
--   sammy@openwhen.test   @sammy   friend
--   alex@openwhen.test    @alex    not a friend yet: try adding them
--   jordan@openwhen.test  @jordan  has sent @jamie a friend request
--   riley@openwhen.test   @riley   has sent @jamie a friend request
--
-- These are test accounts for the class demo only; don't reuse the password anywhere real.
do $$
declare
  r record;
  uid uuid;
begin
  for r in
    select * from (values
      ('jamie@openwhen.test', 'jamie', 'Jamie', null),
      ('maya@openwhen.test', 'maya', 'Maya', 'maya'),
      ('pri@openwhen.test', 'pri', 'Pri', 'pri'),
      ('brian@openwhen.test', 'brian', 'Brian', 'brian'),
      ('sammy@openwhen.test', 'sammy', 'Sammy', 'sammy'),
      ('alex@openwhen.test', 'alex', 'Alex', 'alex'),
      ('jordan@openwhen.test', 'jordan', 'Jordan', 'jordan'),
      ('riley@openwhen.test', 'riley', 'Riley', 'riley')
    ) as v(email, username, display_name, avatar)
  loop
    if exists (select 1 from auth.users where email = r.email) then
      continue;
    end if;
    uid := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', r.email,
      extensions.crypt('openwhen147', extensions.gen_salt('bf')), now(),
      '{"provider": "email", "providers": ["email"]}',
      jsonb_build_object('username', r.username, 'display_name', r.display_name, 'avatar', r.avatar),
      now(), now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text,
      jsonb_build_object('sub', uid::text, 'email', r.email, 'email_verified', true),
      'email', now(), now(), now());
  end loop;
end $$;

-- Friendships between the test friends themselves, so you can sign in as Maya and write to Pri.
insert into public.friendships (requester, addressee, status)
select a.id, b.id, 'accepted'
from public.profiles a join public.profiles b on a.username < b.username
where a.username in ('maya', 'pri', 'brian', 'sammy') and b.username in ('maya', 'pri', 'brian', 'sammy')
on conflict do nothing;
