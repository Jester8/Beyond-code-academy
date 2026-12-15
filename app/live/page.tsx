import type { Metadata } from 'next';
import { Radio } from '@/components/icons';
import { LiveSchedule } from '@/components/live-card';

export const metadata: Metadata = { title: 'Live classes' };

export default function Live() {
  return (
    <div className="wrap py-10 sm:py-14">
      <p className="inline-flex items-center gap-2 rounded-full bg-tangerine-soft px-3 py-1 text-sm font-bold text-tangerine-deep"><Radio className="h-4 w-4" />Live with a tutor</p>
      <h1 className="mt-3 text-4xl font-extrabold sm:text-6xl">Live classes</h1>
      <p className="mb-10 mt-3 max-w-2xl text-lg text-muted">Learn in real time with Beyond Code tutors and other students who want to grow in tech. Ask questions, build along and get feedback. Every class is free, and they run every week.</p>
      <LiveSchedule />
      <p className="text-sm text-muted">Times are Nigerian time (WAT).</p>
    </div>
  );
}
