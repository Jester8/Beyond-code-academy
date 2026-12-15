import type { Metadata } from 'next';
import { Welcome } from '@/components/account-forms';
import { safePath } from '@/lib/rules';

export const metadata: Metadata = { title: 'Find your first course' };

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <Welcome next={safePath((await searchParams).next)} />;
}
