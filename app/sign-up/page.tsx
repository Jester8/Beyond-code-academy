import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signUp } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { PasswordField } from '@/components/auth';
import { AuthShell } from '@/components/auth-shell';
import { DetailsFields } from '@/components/details-fields';
import { AuthProblem, GoogleButton, OrDivider } from '@/components/google-button';
import { IconField } from '@/components/icon-field';
import { Mail, User } from '@/components/icons';
import { safePath } from '@/lib/rules';
import { currentUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Create your account' };

export default async function SignUp({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const params = await searchParams;
  const next = safePath(params.next, '');
  if (await currentUser()) redirect(next || '/dashboard');
  return (
    <AuthShell photo="signUp">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Create your account</h1>
      <p className="mt-2 text-muted">Learn the skill. Learn how to sell it.</p>
      <AuthProblem code={params.error} />
      <div className="mt-8"><GoogleButton next={next} from="sign-up" /></div>
      <OrDivider />
      <ActionForm action={signUp} submit="Create account" wide className="grid gap-5">
        <input type="hidden" name="next" value={next} />
        <div className="grid gap-5 sm:grid-cols-2">
          <IconField id="first" label="First name" icon={User} autoComplete="given-name" maxLength={40} required />
          <IconField id="last" label="Last name" icon={User} autoComplete="family-name" maxLength={40} required />
        </div>
        <IconField id="email" label="Email" icon={Mail} type="email" autoComplete="email" maxLength={254} required placeholder="name@example.com" help="Use the one you registered with for Beyond Code, so your promo code works." />
        <DetailsFields />
        <PasswordField autoComplete="new-password" minLength={8} help="At least 8 characters." />
        <p className="text-sm text-muted">Your name appears on your certificate. We use your age and state only to plan classes and report on who we reach.</p>
      </ActionForm>
      <p className="mt-8 text-center text-muted">Already have an account? <Link href={`/sign-in${next && `?next=${encodeURIComponent(next)}`}`} className="link">Sign in</Link></p>
    </AuthShell>
  );
}
