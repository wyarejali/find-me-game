# find-me-game

A small consensual "catch me if you can" location game, deployed as a Cloudflare
Worker with static assets. You send a link; the other person taps OK, their phone
asks them to allow location, and their pin shows up on your private results page.

> Only send this to someone who knows they are sharing their location. It uses the
> normal browser location permission prompt and cannot grab a precise location
> without the person tapping "Allow".

## Structure

- `public/` — static files (served via the ASSETS binding)
  - `index.html` — the page you share (custom message + OK button). Logs a rough
    network/IP location on open, and precise GPS when the person taps OK + allows.
  - `results.html` — your private page listing hits as Google Maps links.
  - `og.png` — WhatsApp/social link preview image.
- `src/index.js` — the Worker. Routes `/api/*`, falls through to static assets.
- `wrangler.jsonc` — config: assets dir, KV binding (`KV`), worker entry.

## API

- `POST /api/log` — stores one hit in KV (7-day expiry).
- `GET  /api/hits?t=TOKEN` — returns stored hits, token-gated.

## Deploy

Connected to Cloudflare via Git. Every push to `main` triggers a build that runs
`wrangler deploy`, which uploads `public/` as assets, deploys the Worker, and binds
the KV namespace from `wrangler.jsonc`. No manual dashboard binding needed.

- Share link: `https://find-me-game.wyarejali.workers.dev/`
- Results page: `https://find-me-game.wyarejali.workers.dev/results.html`

The view token lives in `src/index.js` and `public/results.html` and must match.
