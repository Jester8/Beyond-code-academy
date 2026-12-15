/** Plain link, not <Link>: prefetching would start the Google round trip. */
export function GoogleButton({ next, from = 'sign-in' }: { next: string; from?: 'sign-in' | 'sign-up' }) {
  const query = new URLSearchParams(next ? { next } : {});
  if (from === 'sign-up') query.set('from', from);
  return (
    <a href={`/auth/google${query.size ? `?${query}` : ''}`}
      className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-lg border border-line bg-white px-4 font-semibold text-ink shadow-sm transition hover:border-ink/30 hover:shadow">
      <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.6C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9Z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.6C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44Z" />
        <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9Z" />
      </svg>
      {from === 'sign-up' ? 'Sign up with Google' : 'Continue with Google'}
    </a>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-sm text-muted" role="separator">
      <span className="h-px flex-1 bg-line" />or use your email<span className="h-px flex-1 bg-line" />
    </div>
  );
}

const PROBLEMS: Record<string, string> = {
  'google-off': 'Google sign-in is not switched on yet. Use your email for now.',
  'google-failed': 'Google sign-in did not finish. Please try again.',
  'google-unverified': 'Google has not confirmed that email address yet. Use your email and a password instead.',
  suspended: 'This account is suspended. Please contact the Academy team.',
};

export function AuthProblem({ code }: { code?: string }) {
  const text = code && PROBLEMS[code];
  return text ? <p role="alert" className="mt-6 rounded-lg bg-tangerine/10 px-4 py-3 text-sm font-medium text-ink">{text}</p> : null;
}
