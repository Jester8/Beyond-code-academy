import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signIn } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { PasswordField } from '@/components/auth';
import { AuthShell } from '@/components/auth-shell';
import { AuthProblem, GoogleButton, OrDivider } from '@/components/google-button';
import { IconField } from '@/components/icon-field';
import { Mail } from '@/components/icons';
import { safePath } from '@/lib/rules';
import { currentUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Sign in' };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const params = await searchParams;
  const next = safePath(params.next);
  if (await currentUser()) redirect(next);
  return (
    <AuthShell photo="signIn">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Welcome back</h1>
      <p className="mt-2 text-muted">Sign in to pick up where you stopped.</p>
      <AuthProblem code={params.error} />
      <div className="mt-8"><GoogleButton next={next} /></div>
      <OrDivider />
      <ActionForm action={signIn} submit="Sign in" wide className="grid gap-5">
        <input type="hidden" name="next" value={next} />
        <IconField id="email" label="Email" icon={Mail} type="email" autoComplete="email" required placeholder="name@example.com" />
        <PasswordField autoComplete="current-password" />
      </ActionForm>
      <p className="mt-8 text-center text-muted">New here? <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className="link">Create an account</Link></p>
    </AuthShell>
  );
}
