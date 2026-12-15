'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut, useAcademy } from '@/lib/store';

/** The signed-in part of the header. It waits for the browser's storage, so it never flashes the wrong links. */
export function AccountNav({ item }: { item: string }) {
  const { ready, user } = useAcademy();
  const router = useRouter();
  if (!ready) return <span className="inline-block w-[150px] sm:w-[250px]" aria-hidden="true" />;
  if (user) {
    return (
      <>
        <Link href="/dashboard" className={item}>My learning</Link>
        <button type="button" className={`${item} text-muted`} onClick={() => { signOut(); router.push('/'); }}>Sign out</button>
      </>
    );
  }
  return (
    <>
      <Link href="/sign-in" className={item}>Sign in</Link>
      <Link href="/sign-up" className="btn hidden min-h-[44px] px-4 sm:inline-flex">Create account</Link>
    </>
  );
}

/** "Go to my learning" for students who have signed in, "Create your account" for everyone else. */
export function StartLink({ className }: { className: string }) {
  const { user } = useAcademy();
  return <Link href={user ? '/dashboard' : '/sign-up'} className={className}>{user ? 'Go to my learning' : 'Create your account'}</Link>;
}
