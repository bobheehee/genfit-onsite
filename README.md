# GenFit OnSite

Train with Jean — in-home personal training for real lives, real homes, real schedules,
and real progress. A mobile-first app for one independent in-home personal trainer (Jean):
a public page that sells her, and a working day in her pocket that sounds like her.

React + Vite + Tailwind, installable as a PWA. All data lives on the device in
localStorage. No backend, no accounts, no payments, no third-party APIs. Seeded demo data
on first run.

## Run it

```
npm install
npm run dev
```

Open the local URL Vite prints. To ship a static build:

```
npm run build
```

`dist/` is the site. Netlify builds it from `netlify.toml`.

## What's inside

Public
- Landing page: the pitch, an interactive "give me your best excuse" section, who it's
  for, what Jean will and won't do, packages, FAQ, and a "text Jean" button.
- Apply flow (10 steps, readiness screen, granular consent, default no-sharing). There is
  no server, so the finished application is handed to the applicant's own texting app,
  addressed to Jean. Nothing is collected by the site.

Jean's side (bottom nav: Today, People, Run, Post, Jean)
- Today: a brief written from her actual data, the next session as a hero card with the
  things that trip her up at the door, and a "handle it" queue with one row per person.
- People: the roster, with her one-line read on each client. Client pages hold the plan,
  editable Real World Notes, next-session time, phone, payment, and consent.
- Run: Space-to-Session generator, a live interval timer / stopwatch (beeps, haptics,
  keeps the screen awake, full-screen mode), lines to say out loud, Finisher Roulette,
  content capture, and a finish screen that offers the recap text.
- Post: Social Studio (ideas incl. a "real talk" category, captions, stories, shot lists,
  library, roadmap) and the content calendar.
- Jean: profile, Jean Mode, themes, install help, backup / restore.

Jean's bag (tools)
- Texts in her voice: drafts for on-my-way, running late, recap, went quiet, money,
  renewal, hype, reply, birthday, welcome — each sweet, straight, or spicy. Opens the
  phone's Messages app with the draft; nothing is sent by the app.
- Excuse Decoder: what they said, what it usually means, a smaller plan that still counts,
  and a text back. Sick and hurt are treated as information, not excuses.
- Finisher Roulette: a wheel the client spins. It only offers finishers that fit the
  equipment in the room and avoid any flagged joint.
- Win Cards: a client win drawn as a shareable image (poster, loud, or receipt; story or
  feed shape), made on the phone. Consent decides whether it may be posted or only sent
  to the client. Minors are blocked.
- Also: route board, program builder, progress tracker, client portal preview.

## Voice

Jean Mode is on by default: the interface talks like Jean (direct, funny, warm, never
crude). Turning it off in the Jean tab swaps every label to neutral copy. All of it lives
in `src/lib/voice.js`; the texts are in `src/lib/nudge.js`, the excuse library in
`src/lib/excuses.js`.

## Consent model

Five-level ladder: none -> internal -> testimonial -> photo -> video. Default is no sharing.
Posts, photos and win cards are gated by each client's level everywhere they could appear.
Minors are internal-only and never postable.

## Data

Saved under the `genfit_onsite_v2` localStorage key. Older saved data and JSON backups are
upgraded in place by `migrate()` in `src/lib/store.js`; saved values always win over seed
defaults.

## Public details

Set in `src/data/seed.js`. Social links (`SOCIAL_LINKS`, `TIKTOK`) point at the
`@jeanonsite` profiles; a link with an empty `url` is hidden from the public page rather
than shown as a placeholder.

Still to fill in:
- `TRAINER.email`

## Themes

Three themes via `data-theme` on `<html>` (Volt, Spicy, Daylight). Every color is a CSS
variable in `src/index.css`; each theme pairs an accent with a second "sticker" color.

## Next (backend phase)

Accounts and a real login for Jean's side, applications that arrive without a text,
payments for packages, maps for routing, and the TikTok integration mapped in the Social
Studio roadmap.

## Safety

Fitness coaching, not medical care. No medical claims, no meal plans.
