import type { Metadata } from 'next';
import Link from 'next/link';
import { DeviceNote, SignUpForm } from '@/components/account-forms';
import { AuthShell } from '@/components/auth-shell';
import { safePath } from '@/lib/rules';

export const metadata: Metadata = { title: 'Create your account' };

export default async function SignUp({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safePath((await searchParams).next, '');
  return (
    <AuthShell photo="signUp">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Create your account</h1>
      <p className="mt-2 text-muted">Learn the skill. Learn how to sell it.</p>
      <DeviceNote />
      <SignUpForm next={next} />
      <p className="mt-8 text-center text-muted">Already have an account? <Link href={`/sign-in${next && `?next=${encodeURIComponent(next)}`}`} className="link">Sign in</Link></p>
    </AuthShell>
  );
}
