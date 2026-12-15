'use client';

import { useState } from 'react';
import { Eye, EyeOff, Lock } from './icons';

/** Password with a show/hide button, so people can check what they typed on a phone. */
export function PasswordField({ id = 'password', label = 'Password', help, autoComplete, minLength }: { id?: string; label?: string; help?: string; autoComplete: string; minLength?: number }) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative mt-1.5">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input id={id} name={id} type={shown ? 'text' : 'password'} autoComplete={autoComplete} minLength={minLength} maxLength={200} required
          aria-describedby={help ? `${id}-help` : undefined} className="field mt-0 pl-11 pr-14" />
        <button type="button" onClick={() => setShown((s) => !s)} aria-pressed={shown} aria-controls={id}
          className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-paper hover:text-ink">
          {shown ? <EyeOff /> : <Eye />}<span className="sr-only">{shown ? 'Hide password' : 'Show password'}</span>
        </button>
      </div>
      {help && <p id={`${id}-help`} className="mt-1.5 text-sm text-muted">{help}</p>}
    </div>
  );
}
