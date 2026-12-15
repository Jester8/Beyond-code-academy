# Beyond Code Academy

The learning platform for Beyond Code. Every tech course comes with the marketing and sales
courses that suit that kind of product: **learn the skill, learn how to sell it.**

This is a working demo: 73 courses in 12 fields, built from 162 free YouTube videos, with live
classes run by tutors and a student dashboard that tracks progress, time learned and streaks.

## Run it on your computer

Needs Node 24 or newer.

```
npm install
npm run dev
```

Open http://localhost:3100. With no `DATABASE_URL`, data is kept in `.data/academy` on your computer.
Demo accounts and the promo code are in `db/demo.ts`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Academy on port 3100 |
| `npm test` | Runs the checks on the course rules, sign-in and catalogue |
| `npm run typecheck` | Checks the TypeScript |
| `npm run build` | Production build |
| `npm run db:reset` | Wipes the local data and loads the courses again (stop `npm run dev` first; never runs online) |

After updating the code on the live site, run `npm run db:setup` once: it adds new tables and
columns (for example date of birth and live classes) without touching existing data.

Courses are only added, never overwritten, so after changing `db/catalogue.ts` or `db/content.ts`
on your computer run `npm run db:reset`.

## Settings (`.env`, see `.env.example`)

- `DATABASE_URL`: Postgres connection string for the live site (for example Supabase).
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: switch on "Continue with Google". Create a
  Web application OAuth client in the Google Cloud console and add the redirect URI
  `<APP_URL>/auth/google/callback`. Until both are set, the button tells people to use their email.
- `APP_URL`: the Academy's public address, used for the Google redirect.

## Where things are

| Path | What |
| --- | --- |
| `db/catalogue.ts` | Every field and course, and which marketing and sales courses go with each field |
| `db/content.ts` | The written lessons and quizzes (DA101, FE101, MK101, SL101, AI101) |
| `db/videos.json` | Every YouTube video used: title, channel and length, all checked to play when embedded |
| `db/schema.sql` | Database tables |
| `lib/rules.ts` | Progress, the two-lane week plan, exam rules, promo codes, onboarding suggestions |
| `lib/google.ts` | Google sign-in (OpenID Connect with PKCE) |
| `lib/live.ts`, `app/live/` | Live classes: tutors schedule, students save a seat, the join link opens 15 minutes before |
| `components/curriculum.tsx` | The week-by-week curriculum on each course page |
| `app/dashboard/` | The student dashboard |
| `app/` | Pages: home, all courses, course, lesson, dashboard, sign-in, sign-up, welcome, admin |
| `public/brand/` | Logo files (SVG and PNG). Made by `npm run brand` (`scripts/brand.mjs`); rules in `docs/brand-guidelines.pdf` |
| `docs/research.md` | What we learned from Coursera, Udemy and other platforms |

## Before charging money

- The videos belong to their creators (freeCodeCamp.org, Y Combinator, Ahrefs and others) and are
  shown with YouTube's own player, credited on every lesson. That is fine for free courses; do not
  sell access to them. Replace them with Beyond Code's own videos before charging.
- Photos are free under the Unsplash License and loaded from Unsplash: sign-up by
  [Francis Odeyemi](https://unsplash.com/photos/5WOySQOZ2t4), sign-in by [Surface](https://unsplash.com/photos/8HPLpr3hebU),
  home page by [Iwaria Inc.](https://unsplash.com/photos/M7ALc3UuX_g), [Lisa Marie Theck](https://unsplash.com/photos/j6QC0XoxMrE)
  and [Christina @ wocintechchat.com](https://unsplash.com/photos/rg1y72eKw6o).
- The reviews on the home page are samples with made-up names (`components/reviews.tsx`). Replace them
  with real student reviews, with permission, before launch.
- Sign-up asks for date of birth, gender and state. Tell students why in your privacy notice, and
  only use these for planning and reporting.

## Not built yet

Lesson editor for tutors, password reset emails, final exams and projects, certificates,
payments, recordings of live classes, and email reminders before a live class.
