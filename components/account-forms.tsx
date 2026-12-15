'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { type Answers, QUESTIONS } from '@/lib/rules';
import { isComplete, saveAnswers, saveDetails, signIn, signUp, useAcademy, useSignInFirst } from '@/lib/store';
import { ActionForm, type FormState } from './action-form';
import { PasswordField } from './auth';
import { DetailsFields } from './details-fields';
import { IconField } from './icon-field';
import { Info, Mail, User } from './icons';

const read = (data: FormData, name: string) => String(data.get(name) ?? '');

/** Sends people who are already signed in on to where they were going. */
function useSignedInRedirect(to: string) {
  const { ready, user } = useAcademy();
  const router = useRouter();
  const busy = useRef(false);
  useEffect(() => { if (ready && user && !busy.current) router.replace(to); }, [ready, user, to, router]);
  return { busy, router, ready, user };
}

export function DeviceNote() {
  return (
    <p className="mt-6 flex gap-2.5 rounded-lg bg-violet-soft px-4 py-3 text-sm text-ink">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
      <span>Your account and progress are saved in this browser. Use the same phone or laptop each time to keep your progress.</span>
    </p>
  );
}

export function SignUpForm({ next }: { next: string }) {
  const { busy, router } = useSignedInRedirect(next || '/dashboard');
  async function create(_: FormState, data: FormData): Promise<FormState> {
    busy.current = true;
    const error = await signUp({
      first: read(data, 'first'), last: read(data, 'last'), email: read(data, 'email'), password: read(data, 'password'),
      phone: read(data, 'phone'), dob: read(data, 'dob'), gender: read(data, 'gender'), location: read(data, 'location'),
    });
    if (error) { busy.current = false; return { error }; }
    router.push(`/welcome?next=${encodeURIComponent(next)}`);
    return {};
  }
  return (
    <ActionForm action={create} submit="Create account" wide className="mt-8 grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <IconField id="first" label="First name" icon={User} autoComplete="given-name" maxLength={40} required />
        <IconField id="last" label="Last name" icon={User} autoComplete="family-name" maxLength={40} required />
      </div>
      <IconField id="email" label="Email" icon={Mail} type="email" autoComplete="email" maxLength={254} required placeholder="name@example.com" help="Use the one you registered with for Beyond Code." />
      <DetailsFields />
      <PasswordField autoComplete="new-password" minLength={8} help="At least 8 characters." />
      <p className="text-sm text-muted">Your name appears on your certificate. Your details stay in this browser.</p>
    </ActionForm>
  );
}

export function SignInForm({ next }: { next: string }) {
  const { busy, router } = useSignedInRedirect(next);
  async function enter(_: FormState, data: FormData): Promise<FormState> {
    busy.current = true;
    const error = await signIn(read(data, 'email'), read(data, 'password'));
    if (error) { busy.current = false; return { error }; }
    router.push(next);
    return {};
  }
  return (
    <ActionForm action={enter} submit="Sign in" wide className="mt-8 grid gap-5">
      <IconField id="email" label="Email" icon={Mail} type="email" autoComplete="email" required placeholder="name@example.com" />
      <PasswordField autoComplete="current-password" />
    </ActionForm>
  );
}

/** After sign-up: the student record if anything is missing, then four questions to suggest a first course. */
export function Welcome({ next }: { next: string }) {
  const { ready, user } = useSignInFirst('/welcome');
  const router = useRouter();
  if (!ready || !user) return <div className="wrap py-16 text-muted">One moment</div>;

  if (!isComplete(user)) {
    const details = async (_: FormState, data: FormData): Promise<FormState> => {
      const error = saveDetails({ phone: read(data, 'phone'), dob: read(data, 'dob'), gender: read(data, 'gender'), location: read(data, 'location') });
      return error ? { error } : {};
    };
    return (
      <div className="wrap max-w-[560px] py-12 sm:py-16">
        <p className="text-sm font-bold text-muted">Step 1 of 2</p>
        <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">Welcome, {user.first}</h1>
        <p className="mt-3 text-lg text-muted">A few details for your student record. It takes a moment.</p>
        <ActionForm action={details} submit="Save and continue" wide className="sheet mt-8 grid gap-5 p-6 sm:p-8">
          <DetailsFields />
        </ActionForm>
      </div>
    );
  }

  const answer = async (_: FormState, data: FormData): Promise<FormState> => {
    const answers = Object.fromEntries(Object.entries(QUESTIONS).map(([key, { options }]) => {
      const value = read(data, key);
      return [key, Object.hasOwn(options, value) ? value : null];
    }));
    if (Object.values(answers).includes(null)) return { error: 'Please answer all four questions. It takes less than a minute.' };
    saveAnswers(answers as Answers);
    router.push(next);
    return {};
  };
  return (
    <div className="wrap max-w-[760px] py-12 sm:py-16">
      <p className="text-sm font-bold text-muted">Step 2 of 2</p>
      <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">Welcome, {user.first}</h1>
      <p className="mt-3 text-lg text-muted">Four quick questions, so we can suggest where to start. You make the final choice.</p>
      <ActionForm action={answer} submit={next === '/dashboard' ? 'Show my courses' : 'Continue'} className="mt-10">
        <div className="grid gap-9 pb-5">
          {Object.entries(QUESTIONS).map(([key, { ask, options }]) => (
            <fieldset key={key}>
              <legend className="text-xl font-extrabold">{ask}</legend>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {Object.entries(options).map(([value, label]) => (
                  <label key={value} className="flex min-h-[48px] cursor-pointer items-center rounded-md border-2 border-line bg-white px-4 font-semibold transition-colors hover:border-ink/30 has-[:checked]:border-violet has-[:checked]:bg-violet has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet">
                    <input type="radio" name={key} value={value} className="sr-only" required defaultChecked={user.answers?.[key as keyof Answers] === value} />{label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </ActionForm>
      {user.answers && <p className="mt-4"><Link href={next} className="link">Keep my answers and go back</Link></p>}
    </div>
  );
}
