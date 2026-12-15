'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-24">
      <h1 className="text-4xl font-extrabold">This page did not load</h1>
      <p className="mt-3 text-muted">Your progress is safe. Check your connection and try again.</p>
      <button onClick={reset} className="btn mt-8">Try again</button>
    </div>
  );
}
