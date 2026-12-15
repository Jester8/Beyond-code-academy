# Beyond Code Academy

The learning platform for Beyond Code. Every tech course comes with the marketing and sales
courses that suit that kind of product: **learn the skill, learn how to sell it.**

This is a working demo: 73 courses in 12 fields, built from 162 free YouTube videos, with weekly
live classes and a student dashboard that tracks progress, time learned and streaks.

**There is no database and no server code.** Courses come from files in `db/`, and each
student's account and progress are saved in their own browser (localStorage). It runs on Vercel
with no settings at all.

## Run it on your computer

Needs Node 24 or newer.

```
npm install
npm run dev
```

Open http://localhost:3100.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Academy on port 3100 |
| `npm test` | Runs the checks on the course rules, catalogue and live timetable |
| `npm run typecheck` | Checks the TypeScript |
| `npm run build` | Production build (every course and lesson page is built ahead of time) |
| `npm run brand` | Makes the logo files again |

## Who can see what

- Every video lesson is free to watch, with or without an account. After 4 minutes of watching
  without an account (counted across all videos on that device), the video pauses and a popup asks
  the visitor to create a free account. "Not now" closes it; it comes back after each further 4
  minutes. Change the time with `GUEST_LIMIT` in `components/video-lesson.tsx`.
- Readings and quizzes open once a student joins the course, except the first lesson, which anyone can try.

## What saving in the browser means

- An account lives on the phone or laptop where it was made. Progress does not follow a student
  to another device, and clearing the browser's data deletes it.
- Nobody, including the Beyond Code team, can see who signed up or how far they got.
- There is no admin area, no password reset and no Google sign-in.
- Promo codes are checked only for their format (`BC27-XXXX-XXXX`, using the letters and digits
  in `lib/rules.ts`), and each code works once per account. With no server there is no list of
  real codes to check against, so anyone who knows the format can join DA101 and FE101.
- Live class seats are saved for that student only; the site does not count seats across students.

To share progress across devices, see student lists, or check real promo codes, the Academy
needs a database again.

## Where things are

| Path | What |
| --- | --- |
| `db/catalogue.ts` | Every field and course, and which marketing and sales courses go with each field |
| `db/content.ts` | The written lessons and quizzes (DA101, FE101, MK101, SL101, AI101), and the open cohort |
| `db/videos.json` | Every YouTube video used: title, channel and length, all checked to play when embedded |
| `lib/courses.ts` | Builds the courses and lessons from the files above |
| `lib/store.ts` | Accounts, joined courses, finished lessons and live class seats, saved in the browser |
| `lib/rules.ts` | Progress, the two-lane week plan, exam rules, promo codes, onboarding suggestions |
| `lib/live.ts` | The weekly live class timetable. Add each class's meeting link here |
| `components/` | Parts of pages; `dashboard.tsx`, `lesson.tsx`, `course-join.tsx` and `account-forms.tsx` read the browser's saved data |
| `app/` | Pages: home, all courses, course, lesson, dashboard, live classes, sign-in, sign-up, welcome |
| `public/brand/` | Logo files (SVG and PNG). Made by `npm run brand` (`scripts/brand.mjs`); rules in `docs/brand-guidelines.pdf` |
| `docs/research.md` | What we learned from Coursera, Udemy and other platforms |

## Live classes

The timetable in `lib/live.ts` repeats every week, so it never runs out of dates. Each class has a
`link` that starts empty. Put the Google Meet, Zoom or Teams link there: students who saved a seat
see a "Join now" button from 15 minutes before the start. Times are Nigerian time (WAT).

## Before charging money

- The videos belong to their creators (freeCodeCamp.org, Y Combinator, Ahrefs and others) and are
  shown with YouTube's own player, credited on every lesson. That is fine for free courses; do not
  sell access to them. Replace them with Beyond Code's own videos before charging.
- Photos are free under the Unsplash License and loaded from Unsplash: sign-up by
  [Francis Odeyemi](https://unsplash.com/photos/5WOySQOZ2t4), sign-in by [Surface](https://unsplash.com/photos/8HPLpr3hebU),
  home page by [Iwaria Inc.](https://unsplash.com/photos/M7ALc3UuX_g), [Lisa Marie Theck](https://unsplash.com/photos/j6QC0XoxMrE),
  [Christina @ wocintechchat.com](https://unsplash.com/photos/rg1y72eKw6o) and Francis Odeyemi
  ([1](https://unsplash.com/photos/EcaydbA6Wxg), [2](https://unsplash.com/photos/E2vYTaz-JvY), [3](https://unsplash.com/photos/5WOySQOZ2t4)).
- The reviews on the home page are samples with made-up names (`components/reviews.tsx`). Replace them
  with real student reviews, with permission, before launch.

## Not built yet

Accounts that work across devices, an admin area, lesson editor for tutors, final exams and
projects, certificates, payments, recordings of live classes, and email reminders.
