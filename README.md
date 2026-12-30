# Next Round

A job application tracker. Save a job, move it from Applied to Interview to Offer, and never miss a follow-up.

## What it does

- A board with five stages. Drag a card with a mouse or finger, or use the list on the card.
- Reminders for follow-ups, with a file for your calendar
- Stats: how many applications lead to an interview, and how long it takes
- Search, download as CSV, and Undo after a delete
- No sign-up. Jobs are saved only in your browser.

## Built with

Next.js (App Router), React, TypeScript, Tailwind CSS, dnd kit, Vitest and Testing Library.

## Run it

```bash
npm install
npm run dev
```

`npm test` runs the tests, and `npm run build` makes the finished site.

## Where things are

- `app/` the pages, and `app/api/reminder` which makes the calendar file
- `components/` the parts of the screen
- `lib/jobs.ts` the rules for moving, searching and counting jobs
- `lib/store.ts` saves jobs in the browser and tells the screen when they change
- `tests/` the tests
