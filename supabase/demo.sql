-- Open When mock data. Run after schema.sql (SQL Editor > New query > paste > Run).
--
-- reset_demo() fills the demo account (@jamie) with friends, letters and collections that match the
-- usability-test script, with every date relative to today. The app calls it from
-- Settings > Reset demo, and only the @jamie account is allowed to run it.
-- The test accounts themselves are created by supabase/test-accounts.sql (see the README).

create or replace function public.reset_demo(p_today date) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  maya uuid; pri uuid; brian uuid; sammy uuid; jordan uuid; riley uuid;
  xmas_eve date := make_date(extract(year from p_today)::int, 12, 24);
begin
  if not exists (select 1 from profiles where id = me and username = 'jamie') then
    raise exception 'Only the demo account (@jamie) can reset the demo';
  end if;
  select id into maya from profiles where username = 'maya';
  select id into pri from profiles where username = 'pri';
  select id into brian from profiles where username = 'brian';
  select id into sammy from profiles where username = 'sammy';
  select id into jordan from profiles where username = 'jordan';
  select id into riley from profiles where username = 'riley';
  if maya is null or pri is null or brian is null or sammy is null or jordan is null or riley is null then
    raise exception 'Missing test accounts: run supabase/test-accounts.sql first';
  end if;
  if xmas_eve <= p_today then xmas_eve := (xmas_eve + interval '1 year')::date; end if;

  -- Start clean: everything to or from @jamie.
  delete from letters where sender = me or recipient = me;
  delete from collections where sender = me or recipient = me;
  delete from drafts where owner = me;
  delete from friendships where requester = me or addressee = me;

  -- Friends: Maya, Pri, Brian and Sammy. Jordan and Riley have sent requests. Alex is free to add.
  insert into friendships (requester, addressee, status) values
    (me, maya, 'accepted'), (pri, me, 'accepted'), (me, brian, 'accepted'), (sammy, me, 'accepted'),
    (jordan, me, 'pending'), (riley, me, 'pending');

  -- Received: Pri's voice letter for today (the simple task starts here).
  insert into letters (id, sender, recipient, sent_at, data) values
  ('demo-pri-first-day', pri, me, p_today, jsonb_build_object(
    'kind', 'voice',
    'openWhen', jsonb_build_object('type', 'date', 'date', p_today, 'time', '00:00'),
    'phrase', 'your first day',
    'peek', 'Hey you. First day.',
    'voice', jsonb_build_object(
      'seconds', 8, 'transcribed', true,
      'transcript', 'Hey you. First day. You’ve been preparing for this since we were nineteen. Go get ’em. I’m right here if it gets too chaotic.',
      'segments', jsonb_build_array(jsonb_build_object('seconds', 8, 'path', pri || '/' || me || '/pri-first-day.m4a'))),
    'createdAt', (extract(epoch from p_today::timestamp) * 1000)::bigint)),
  ('demo-brian-miss-home', brian, me, p_today - 21, jsonb_build_object(
    'kind', 'text',
    'openWhen', jsonb_build_object('type', 'mood', 'mood', 'lonely'),
    'phrase', 'you miss home',
    'peek', 'Remember the lake?',
    'text', 'Remember the night we got lost driving back from the lake? Call me. I’ll tell it wrong on purpose and you can correct me.',
    'createdAt', (extract(epoch from (p_today - 21)::timestamp) * 1000)::bigint)),
  ('demo-sammy-laugh', sammy, me, p_today - 35, jsonb_build_object(
    'kind', 'text',
    'openWhen', jsonb_build_object('type', 'mood', 'mood', 'happy'),
    'phrase', 'you need a laugh',
    'peek', 'Okay. Deep breath.',
    'text', 'Okay. Deep breath. Picture me trying to parallel park at the farmers market while the whole line watched. Twenty minutes. You’re welcome.',
    'createdAt', (extract(epoch from (p_today - 35)::timestamp) * 1000)::bigint));

  -- Received: Maya's collection for the move (one opened, two still sealed).
  insert into collections (id, sender, recipient, sent_at, data) values
  ('demo-maya-move', maya, me, p_today - 6, jsonb_build_object(
    'name', 'For your big move',
    'createdAt', (extract(epoch from (p_today - 6)::timestamp) * 1000)::bigint,
    'messages', jsonb_build_array(
      jsonb_build_object('id', 'demo-maya-move-boxes', 'kind', 'text', 'createdAt', 1,
        'openWhen', jsonb_build_object('type', 'mood', 'mood', 'happy'), 'phrase', 'you unpack the last box',
        'openedAt', to_char(p_today - 5, 'YYYY-MM-DD'),
        'text', 'Last box! Go stand in the middle of your new room and look around. You did that. Now order the good takeout, you’ve earned it.'),
      jsonb_build_object('id', 'demo-maya-move-lonely', 'kind', 'text', 'createdAt', 2,
        'openWhen', jsonb_build_object('type', 'mood', 'mood', 'lonely'), 'phrase', 'you feel lonely in the new city',
        'peek', 'Okay, new-city-lonely is real.',
        'text', 'Okay, new-city-lonely is real and it’s allowed. Call me, even if it’s late. Then find one coffee shop and become a regular. That’s step one.'),
      jsonb_build_object('id', 'demo-maya-move-month', 'kind', 'text', 'createdAt', 3,
        'openWhen', jsonb_build_object('type', 'date', 'date', p_today + 24, 'time', '09:00'), 'phrase', 'it’s been a month',
        'context', 'Maya set this to open once it’s been a month', 'peek', 'One month!',
        'text', 'One month! Tell me three things you love about it there and one thing you miss about here. I’m keeping score.'))));

  -- Sent by @jamie: one letter Brian already opened, and two collections.
  insert into letters (id, sender, recipient, sent_at, opened_at, data) values
  ('demo-to-brian-miss-home', me, brian, p_today - 43, p_today - 35, jsonb_build_object(
    'kind', 'text',
    'openWhen', jsonb_build_object('type', 'mood', 'mood', 'lonely'),
    'label', 'When you miss home',
    'text', 'Remember the night we got lost driving back from the lake? Call me. I’ll tell it wrong on purpose.',
    'createdAt', (extract(epoch from (p_today - 43)::timestamp) * 1000)::bigint));

  insert into collections (id, sender, recipient, sent_at, data) values
  ('demo-sammy-home', me, sammy, p_today - 33, jsonb_build_object(
    'name', 'Feelings of home',
    'createdAt', (extract(epoch from (p_today - 33)::timestamp) * 1000)::bigint,
    'messages', jsonb_build_array(
      jsonb_build_object('id', 'demo-sammy-home-1', 'kind', 'text', 'createdAt', 1,
        'openWhen', jsonb_build_object('type', 'mood', 'mood', 'lonely'),
        'text', 'Remember the porch at midnight? Go find somewhere with a view and call me. I’ll pick up.'),
      jsonb_build_object('id', 'demo-sammy-home-2', 'kind', 'text', 'createdAt', 2,
        'openWhen', jsonb_build_object('type', 'date', 'date', xmas_eve, 'time', '09:00'),
        'text', 'Happy Christmas Eve! Mom already asked if you’re eating enough. Save me a cookie.'),
      jsonb_build_object('id', 'demo-sammy-home-3', 'kind', 'text', 'createdAt', 3,
        'openWhen', jsonb_build_object('type', 'mood', 'mood', 'sad'),
        'text', 'Bad days end. This one will too. Put on our song and text me the first line.')))),
  ('demo-brian-support', me, brian, p_today - 41, jsonb_build_object(
    'name', 'Support for tough times',
    'createdAt', (extract(epoch from (p_today - 41)::timestamp) * 1000)::bigint,
    'messages', jsonb_build_array(
      jsonb_build_object('id', 'demo-brian-support-1', 'kind', 'text', 'createdAt', 1,
        'openWhen', jsonb_build_object('type', 'mood', 'mood', 'stressed'),
        'text', 'Breathe. You’ve done harder things than this, and I watched you do them.'),
      jsonb_build_object('id', 'demo-brian-support-2', 'kind', 'text', 'createdAt', 2,
        'openWhen', jsonb_build_object('type', 'date', 'date', p_today + 3, 'time', '09:00'),
        'text', 'Finals week! Close the laptop for ten minutes and go get a real dinner. Proud of you.'))));
end $$;

grant execute on function public.reset_demo(date) to authenticated;
