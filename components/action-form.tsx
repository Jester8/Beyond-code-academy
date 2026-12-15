'use client';

import { startTransition, useActionState } from 'react';
import { ArrowRight } from './icons';

export type FormState = { error?: string; note?: string };
type Action = (state: FormState, data: FormData) => Promise<FormState>;

/** A form that keeps what was typed when something needs fixing, and works before JavaScript loads. */
export function ActionForm({ action, submit, children, className = '', quiet = false, wide = false }: {
  action: Action; submit: string; children?: React.ReactNode; className?: string; quiet?: boolean; wide?: boolean;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form
      action={run}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
      className={className}
    >
      {children}
      {state.error && <p role="alert" className="mt-4 rounded-md bg-tangerine-soft px-4 py-3 text-sm font-semibold text-tangerine-deep">{state.error}</p>}
      {state.note && <p role="status" className="mt-4 whitespace-pre-line rounded-md bg-lime-soft px-4 py-3 text-sm font-semibold text-lime-deep">{state.note}</p>}
      <button disabled={pending} className={quiet ? 'link min-h-[44px] text-sm disabled:opacity-50' : wide ? 'btn group mt-2 w-full' : 'btn mt-5 w-full sm:w-auto'}>{pending ? 'One moment' : submit}{wide && !pending && <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />}</button>
    </form>
  );
}
