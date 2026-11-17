# TK Travel

A private, phone-first travel app for one person. It tracks days in the Schengen Area, the UK and Ireland, checks future trips against the limits, and keeps city plans, people and preferences in one place.

> Day counts are estimates. Confirm entry rules with official sources before travel.

## What's where

| Path | What it is |
|---|---|
| `visa-rules.json` | **The visa rules.** Edit this on GitHub to change limits or which countries count where. Plain data, no code. |
| `src/engine/` | The day counter. Plain TypeScript with no screens, so it can be tested on its own. |
| `src/engine/*.test.ts` | Automated tests for the day counter (90/180 edge cases, UK and Ireland visits, Tara's real trips). |
| `src/App.tsx` | The app screens (bottom tabs). |
| `src/index.css` | Brand colours. |

## How the day counting works

- **Schengen:** at most 90 days in any 180-day window. The window ends on the day being checked, so a day spent on 3 October leaves the window 180 days later, on 1 April.
- **Entry and exit days both count** as full days. A day spent partly in two zones counts for both.
- **UK:** each continuous stretch in the UK is one visit, up to 6 months per visit (Standard Visitor rules, still to be verified). Days in the last 12 months are shown as information only.
- **Ireland:** up to 90 days per visit.
- **A trip with no exit date** means "still there" and counts up to today.
- **Quick check** answers OK, over by N days (how many days to cut from the end), the latest exit that fits, and the earliest entry date on which the whole stay fits. It also warns if a new stay would push an already planned trip over.

## Safety net

`npm run build` runs the tests first. If an edit to `visa-rules.json` breaks the format (for example a country name instead of a 2-letter code, or the same country in two zones), the build fails with a plain message. The site then keeps the last good version live.

## Running it on a laptop

Needs Node.js LTS.

```bash
npm install
npm run dev      # app at http://localhost:5173
npm test         # run the day-counter tests
npm run build    # tests + type check + production build into dist/
```

## Keeping the database awake

Supabase's free plan pauses a project after 7 days with no activity. `.github/workflows/keep-alive.yml` makes one tiny request every Monday and Thursday so that never happens. It needs:

1. `supabase/003_keep_alive.sql` run once in the Supabase SQL Editor.
2. Two repository secrets (Settings → Secrets and variables → Actions): `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, the same values as in Cloudflare. Never the secret key.

To test it: Actions → Keep Supabase awake → Run workflow. A green tick means Supabase answered "awake". If a run fails, GitHub emails the repository owner.

## Backups

The free plan has no downloadable backups. Profile → **Your data** has two buttons, both covering every trip, city plan and checklist, person and preference (not the photo):

- **Export as PDF:** an easy-to-read report. It opens the device's print screen, where you choose "Save as PDF" (`src/data/report.ts`, `src/components/PrintReport.tsx`).
- **Export as JSON:** a backup file that other apps and tools can read (`src/data/export.ts`).

## Not in this repo, on purpose

- The source PDFs and any import files: they hold personal data.
- Keys and passwords (`.env` files are ignored by git).
