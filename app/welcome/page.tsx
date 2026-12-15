import type { Metadata } from 'next';
import { saveDetails, saveOnboarding } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { DetailsFields } from '@/components/details-fields';
import { QUESTIONS, safePath } from '@/lib/rules';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Find your first course' };

export default async function Welcome({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safePath((await searchParams).next);
  const user = await requireUser('/welcome');
  const first = user.name.split(' ')[0];

  if (!user.complete) {
    return (
      <div className="wrap max-w-[560px] py-12 sm:py-16">
        <p className="text-sm font-bold text-muted">Step 1 of 2</p>
        <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">Welcome, {first}</h1>
        <p className="mt-3 text-lg text-muted">A few details for your student record. It takes a moment.</p>
        <ActionForm action={saveDetails} submit="Save and continue" wide className="sheet mt-8 grid gap-5 p-6 sm:p-8">
          <input type="hidden" name="next" value={next} />
          <DetailsFields />
        </ActionForm>
      </div>
    );
  }

  return (
    <div className="wrap max-w-[760px] py-12 sm:py-16">
      <p className="text-sm font-bold text-muted">Step 2 of 2</p>
      <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">Welcome, {first}</h1>
      <p className="mt-3 text-lg text-muted">Four quick questions, so we can suggest where to start. You make the final choice.</p>
      <ActionForm action={saveOnboarding} submit={next === '/dashboard' ? 'Show my courses' : 'Continue'} className="mt-10">
        <input type="hidden" name="next" value={next} />
        <div className="grid gap-9 pb-5">
          {Object.entries(QUESTIONS).map(([key, { ask, options }]) => (
            <fieldset key={key}>
              <legend className="text-xl font-extrabold">{ask}</legend>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {Object.entries(options).map(([value, label]) => (
                  <label key={value} className="flex min-h-[48px] cursor-pointer items-center rounded-md border-2 border-line bg-white px-4 font-semibold transition-colors hover:border-ink/30 has-[:checked]:border-violet has-[:checked]:bg-violet has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet">
                    <input type="radio" name={key} value={value} className="sr-only" required />{label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </ActionForm>
    </div>
  );
}
