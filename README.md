# Open When

**Time-locked letters between friends.** Write a text, voice, or photo letter that stays sealed
until a day you pick or until your friend's smart ring senses they're stressed, sad, lonely, happy,
or calm. Bundle several letters into a **collection** for a big moment, like a move or finals week.

CS 147L Autumn 2026 hi-fi prototype. Built with Expo SDK 58, Expo Router, and TypeScript.

**Team:** Imogen Lee, Fiona Han, Preethika Pavirala, Vinaya Sharma

## Task flows

| Task | Flow | Where to start |
| --- | --- | --- |
| Simple | Open and listen to a letter that just unlocked | Lock screen → tap the notification from Pri |
| Moderate | Send an "open when" letter to a friend | Letters → **Write a letter** |
| Complex | Build a collection of letters and send it | Collections → **New collection** |

Also in the app: Friends (find people by username or from your contacts, accept requests), the Sent tab
(edit or delete a letter until it's opened), drafts, and Settings (profile, notifications, and the ring).

## Run it

Use **Node.js 22.23.3** and npm:

```sh
npm install
npm start
```

**Supabase (needed to sign in):** copy `.env.example` to `.env` and fill in the project URL and anon
key (the group's `.env` is on Canvas; it is never committed). Our Supabase project is already set up.
For a new project, run these once in the Supabase SQL editor, in order: `supabase/schema.sql`,
`supabase/demo.sql`, `supabase/test-accounts.sql`. Then load the demo data with
`node --env-file=.env scripts/seed-demo.mjs` (it also uploads Pri's voice note).

**Test accounts:** `supabase/test-accounts.sql` lists them and their shared password. Sign in as
`jamie@openwhen.test` for the demo. Sign in as a friend (Maya, Pri, Brian, Sammy) to send Jamie
letters, as `alex@openwhen.test` to try adding a new friend, or as Jordan or Riley, who have sent
Jamie friend requests. New accounts can sign up in the app. While "Confirm email" is on in Supabase
(Authentication → Sign In / Providers), a new account must click the link in its email before it can
sign in.

Scan the QR code with an **SDK 58 Expo Go** app. Keep your phone and computer on the same network.
If the network blocks local connections (common on campus Wi-Fi), use `npm run start:tunnel`.

To use the development build instead (needed for live voice transcription), install the group's
dev build and run `npm run start:dev`. See [Builds](#builds).

**Reset the demo:** signed in as Jamie, Settings → **⋯** → Reset demo puts Jamie's letters, friends, and
collections back to the start (or run `node --env-file=.env scripts/seed-demo.mjs`).

## Prototype limitations ("Wizard of Oz")

- **Accounts and data are real.** Everyone signs in with email and password (Supabase Auth). Letters,
  collections, drafts, and friend requests are saved in Supabase and go only to the friend you pick.
  Row-level security lets only the sender and recipient read a letter, and you can send only to
  friends. Photos and voice notes are kept in a private storage bucket. If a save fails (say the
  connection drops), the app tries again.
- **Time locks are enforced by the app**, not the server: a recipient's app hides a letter until it opens.
- **Profile photos** you pick stay on that phone; other people see the built-in avatar.
- **Public holidays** in the date picker come from the free [Nager.Date API](https://date.nager.at) (US holidays).
- **Today is always your first day.** Pri's letter is unlocked on launch, and seeded dates are relative
  to the phone's current date so they stay believable whenever you demo.
- **The ring is simulated.** Pairing is a short fake search, and mood letters never unlock by themselves.
- **Contacts are simulated.** Find from contacts uses a built-in list and never reads your phone's contacts.
- **Notifications are faked** by the lock screen at app launch, so every tester starts in the same place.
- **Voice transcription** works only in the development build. Expo Go records audio without live text.
- **Received letters** play the same sample voice note.

## Project layout

```text
src/app/          Screens (Expo Router). (tabs)/ holds Collections, Letters, Friends, and Settings.
src/app/compose/  Moderate task: writing, recording, or photographing a letter.
src/app/collections/  Complex task: building and sending a collection.
src/components/   Shared UI (buttons, dialogs, dropdowns, Stampy the mascot).
src/data/         Seeded data and copy helpers.
src/state/        React contexts for letters, compose, collections, friends, and the account.
src/theme/        Design tokens (colors, type, spacing).
```

## Builds

The EAS project, bundle identifiers, and scheme in `app.json` were set by the teaching team. Sign in
with your own invited Expo account, then:

```sh
# Development app for a physical device
npx eas-cli@latest build --profile development --platform ios
# Standalone preview (bundles the current code)
npx eas-cli@latest build --profile preview --platform ios
# Development app on TestFlight
npx eas-cli@latest build --profile development-testflight --platform ios --auto-submit
```

Rebuild the development app after adding native libraries or changing native config (including the
splash screen in `app.json`).

## Checks

```sh
npm run typecheck
npx expo install --check
```
