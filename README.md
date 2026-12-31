# find-me-game

A small consensual "catch me if you can" location game. You send a link; the
other person taps OK, their phone asks them to allow location, and their pin
shows up on your private results page.

> Only send this to someone who knows they are sharing their location. It uses
> the normal browser location permission prompt. It does not and cannot grab a
> precise location without the person tapping "Allow".

## Pages

- `/` — the page you share. Shows a custom message + OK button. On tap it
  requests location and sends it to the backend. On page open it also logs a
  rough network (IP) location.
- `/results.html?...` — your private page listing every hit as a Google Maps
  link. The view token is baked into the page, so just open `/results.html`.

## Backend (Cloudflare Pages Functions)

- `POST /api/log` — stores one hit in KV (7-day expiry).
- `GET  /api/hits?t=TOKEN` — returns stored hits, token-gated.

## Deploy (Cloudflare Pages)

1. Connect this GitHub repo as a new Pages project.
2. Build settings: **Framework preset: none**, **Build command: empty**,
   **Build output directory: `public`**.
3. After the first deploy, add a KV binding:
   **Settings → Functions → KV namespace bindings** →
   Variable name **`KV`** → select the namespace → Save → redeploy.
4. Open `https://<project>.pages.dev/results.html` to watch hits.

The view token lives in `public/results.html` and `functions/api/hits.js`
(they must match).
