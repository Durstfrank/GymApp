# Axia PWA

## Local development

```sh
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` to override the public Supabase URL or publishable key. These values are public client credentials; never put a `service_role` key in this app.

## Supabase setup

Run the SQL files in `supabase/migrations/` in filename order in the Supabase SQL Editor. They add 1RM profile columns, story media metadata, invitation-only signup enforcement, 15 one-use invite codes, RLS-protected private messages, gym presence, private contact discovery, and private media storage with signed URLs. The third migration converts existing media URLs to storage paths and makes message images readable only by conversation participants.

Posts display a single heart and total like count. Existing reactions still count as likes and can be removed; new likes use a heart. Saved posts remain private. Hashtags search post captions, and workout streaks use the device's local calendar days (today or yesterday starts the current streak).

The feed shows the newest posts visible under RLS in pages of 10; it does not use the personalized ranking. Images are resized and compressed before upload, with file-size targets rather than guaranteed limits. The service worker caches public Supabase Storage images but does not persist signed private media.

Supabase image transformations require a Pro plan or higher. On a compatible plan, set `VITE_SUPABASE_IMAGE_TRANSFORMATIONS=true` at build time to request transformed signed images; failed transformations fall back to the original. New uploads use a one-year HTTP cache lifetime, so images already cached by a browser may remain available after access is revoked. Video stories are also limited to 300 KiB before upload.

Unread counts and conversations subscribe to Supabase Realtime Postgres Changes and retain a 60-second polling fallback. Enable `messages` and `notifications` in the `supabase_realtime` publication for immediate updates; without it, the fallback remains active.

Personal programs, the active program, and per-exercise weight references are stored locally per user and per device. Entering a valid weight or repetition count updates the reference immediately for subsequent sets and future workouts; reset it from the workout screen to return to the 1RM-based suggestion. Empty set fields use the displayed recommendation. Swipe right to mark a set complete, or swipe left and select “Suppr.” to remove it. The exercise trash button removes the whole exercise after confirmation.

Session additions, names, deletions and order are stored locally per user and device, including edits to recommended programs. They do not alter shared Supabase programs or `program_exercises`. Editing a personal program's exercises in the program builder changes its first session and keeps its other sessions.

In Supabase Authentication settings, allow the GitHub Pages callback URL `https://durstfrank.github.io/GymApp/` and enable email confirmation. The invitation is atomically consumed by a database trigger when a new Auth user is created.

Existing accounts can still sign in without an invitation; all new accounts require an unused invite code. Invitation codes are listed in the migration and are one-use.

## GitHub Pages

The `Deploy Axia PWA` workflow builds `pwa/` and deploys to GitHub Pages on pushes to `main`. Enable **Settings → Pages → Build and deployment → GitHub Actions** once for the repository.

If the first deployment failed before Pages was enabled, start a new run from **Actions → Deploy Axia PWA → Run workflow**.

The app URL is `https://durstfrank.github.io/GymApp/`.

On iPhone, open that URL in Safari, tap **Share**, then **Add to Home Screen**.
