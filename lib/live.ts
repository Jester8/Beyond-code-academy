/**
 * The live class timetable. It repeats every week, so it never runs out of dates.
 * To change a class, or to add its meeting link (Google Meet, Zoom or Teams), edit WEEKLY below.
 * Times are Nigerian time (WAT).
 */
import { addDays, lagosDay, lagosTime, type LiveState, liveState } from './rules.ts';

type Weekly = {
  key: string;
  title: string;
  course: string | null; // null: open to everyone
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 is Sunday
  time: string; // HH:MM in Nigeria
  minutes: number;
  capacity: number | null;
  description: string;
  link: string | null; // shown to students with a seat, from 15 minutes before the start
};

export const WEEKLY: Weekly[] = [
  { key: 'career-ama', title: 'Ask me anything: starting a career in tech', course: null, weekday: 1, time: '16:00', minutes: 45, capacity: null, description: 'For anyone choosing a path in tech: roles, salaries, portfolios and first jobs.', link: null },
  { key: 'first-web-page', title: 'Build your first web page, live', course: 'FE101', weekday: 2, time: '18:00', minutes: 90, capacity: 40, description: 'We write a full page together in HTML and CSS, then put it online.', link: null },
  { key: 'figma-critique', title: 'UI/UX: a critique of your Figma screens', course: 'UX101', weekday: 3, time: '17:00', minutes: 60, capacity: 25, description: 'Share a screen you designed and get direct, kind feedback.', link: null },
  { key: 'js-office-hours', title: 'JavaScript office hours', course: 'JS101', weekday: 3, time: '19:00', minutes: 60, capacity: null, description: 'Bring any JavaScript question, from your first loop to async code.', link: null },
  { key: 'pricing', title: 'Pricing your first freelance project', course: 'SL102', weekday: 4, time: '19:00', minutes: 60, capacity: null, description: 'How to price by value, write a short proposal and hold your price.', link: null },
  { key: 'excel-dashboards', title: 'Excel to dashboards in one hour', course: 'DA101', weekday: 6, time: '11:00', minutes: 60, capacity: 50, description: 'Clean a real dataset and turn it into a dashboard you can show a client.', link: null },
];

export type LiveClass = {
  id: string;
  title: string;
  description: string;
  courseCode: string | null;
  tutor: string;
  startsAt: Date;
  minutes: number;
  capacity: number | null;
  joinUrl: string | null;
  state: LiveState;
};

/** Classes that have not ended, over the next `days` days, soonest first. */
export function upcoming({ now = new Date(), days = 14, course }: { now?: Date; days?: number; course?: string } = {}): LiveClass[] {
  const today = lagosDay(now);
  const list: LiveClass[] = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(today, i);
    const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
    for (const w of WEEKLY) {
      if (w.weekday !== weekday || (course && w.course !== course)) continue;
      const startsAt = lagosTime(day, w.time)!;
      const state = liveState(startsAt, w.minutes, now);
      if (state === 'ended') continue;
      list.push({
        id: `${w.key}-${day}`, title: w.title, description: w.description, courseCode: w.course, tutor: 'Beyond Code tutors',
        startsAt, minutes: w.minutes, capacity: w.capacity, joinUrl: w.link, state,
      });
    }
  }
  return list.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

export const weeklyFor = (course: string) => WEEKLY.filter((w) => w.course === course);
