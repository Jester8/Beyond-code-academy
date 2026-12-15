import type { Metadata } from 'next';
import { Dashboard } from '@/components/dashboard';
import { ALL_COURSES } from '@/lib/courses';

export const metadata: Metadata = { title: 'My learning' };

export default function DashboardPage() {
  return <Dashboard courses={ALL_COURSES} />;
}
