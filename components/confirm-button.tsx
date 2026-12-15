'use client';

/** A submit button that asks first, for actions that affect other people. */
export function ConfirmButton({ question, children, className }: { question: string; children: React.ReactNode; className?: string }) {
  return <button className={className} onClick={(e) => { if (!window.confirm(question)) e.preventDefault(); }}>{children}</button>;
}
