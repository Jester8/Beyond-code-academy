import type { Metadata } from 'next';
import Link from 'next/link';
import { DeviceNote, SignInForm } from '@/components/account-forms';
import { AuthShell } from '@/components/auth-shell';
import { safePath } from '@/lib/rules';

export const metadata: Metadata = { title: 'Sign in' };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safePath((await searchParams).next);
  return (
    <AuthShell photo="signIn">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Welcome back</h1>
      <p className="mt-2 text-muted">Sign in to pick up where you stopped.</p>
      <DeviceNote />
      <SignInForm next={next} />
      <p className="mt-8 text-center text-muted">New here? <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className="link">Create an account</Link></p>
    </AuthShell>
  );
}
