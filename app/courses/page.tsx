import type { Metadata } from 'next';
import { Catalogue } from '@/components/catalogue';
import { CATEGORIES } from '@/db/catalogue';
import { loadCourses } from '@/lib/learning';

export const metadata: Metadata = { title: 'All courses', description: 'Every Beyond Code Academy course, by field.' };

export default async function Courses({ searchParams }: { searchParams: Promise<{ field?: string; q?: string }> }) {
  const [courses, { field, q }] = await Promise.all([loadCourses(), searchParams]);
  const open = courses.filter((c) => c.status === 'open');
  return (
    <div className="wrap pb-10 pt-10 sm:pt-14">
      <h1 className="text-4xl font-extrabold sm:text-6xl">Every course</h1>
      <p className="mb-6 mt-3 max-w-2xl text-lg text-muted">
        Free courses in {CATEGORIES.length} fields of tech. Every tech course comes with the marketing and sales courses that suit that kind of product.
      </p>
      <Catalogue courses={open} categories={CATEGORIES} start={field} search={q?.slice(0, 80)} />
    </div>
  );
}
