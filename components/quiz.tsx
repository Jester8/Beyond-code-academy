'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { checkQuiz, type QuizResult } from '@/app/actions';

type Question = { id: string; prompt: string; options: string[] };

export function Quiz({ course, lesson, questions, done, signedIn, next }: {
  course: string; lesson: string; questions: Question[]; done: boolean; signedIn: boolean; next: { href: string; label: string };
}) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [pending, start] = useTransition();
  const passed = result?.passed ?? false;
  const answered = questions.filter((q) => picked[q.id] !== undefined).length;

  return (
    <section aria-labelledby="quiz" className="sheet mt-12 p-5 sm:p-8">
      <h2 id="quiz" className="text-2xl font-extrabold">Quick check</h2>
      <p className="mt-1 text-muted">{done && !result ? 'You have finished this lesson. Try the questions again any time.' : 'Get them all right to finish the lesson. Try as many times as you need.'}</p>
      {questions.map((q, i) => {
        const mark = result?.marks[q.id];
        return (
          <fieldset key={q.id} className="mt-8" disabled={pending || passed}>
            <legend className="text-lg font-bold">{i + 1}. {q.prompt}</legend>
            <div className="mt-3 grid gap-2">
              {q.options.map((option, n) => {
                const on = picked[q.id] === n;
                const tone = on && mark ? (mark.right ? 'border-lime bg-lime-soft' : 'border-tangerine bg-tangerine-soft') : on ? 'border-violet bg-violet-soft' : 'border-line hover:border-ink/30';
                return (
                  <label key={option} className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-md border-2 px-4 py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet ${tone}`}>
                    <input
                      type="radio" name={q.id} checked={on} className="h-4 w-4 shrink-0 accent-violet"
                      onChange={() => {
                        setPicked((p) => ({ ...p, [q.id]: n }));
                        if (result) setResult({ ...result, marks: Object.fromEntries(Object.entries(result.marks).filter(([id]) => id !== q.id)) });
                      }}
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {mark && (
              <p className={`mt-3 text-[15px] ${mark.right ? 'text-lime-deep' : 'text-tangerine-deep'}`}>
                <strong>{mark.right ? 'Correct.' : 'Not quite.'}</strong> {mark.why}
              </p>
            )}
          </fieldset>
        );
      })}
      <div className="mt-8 flex flex-wrap items-center gap-4" aria-live="polite">
        {passed ? (
          <>
            <p className="font-bold text-lime-deep">{result?.saved ? 'Lesson finished.' : 'All correct.'}</p>
            {!signedIn ? <Link href={`/sign-up?next=/courses/${course}`} className="btn">Create an account to continue</Link>
              : <Link href={next.href} className="btn">{next.label}</Link>}
          </>
        ) : (
          <>
            <button
              type="button" className="btn" disabled={pending || answered < questions.length}
              onClick={() => start(async () => setResult(await checkQuiz(course, lesson, picked)))}
            >
              {pending ? 'Checking' : 'Check my answers'}
            </button>
            {answered < questions.length && <p className="text-sm text-muted">{answered} of {questions.length} answered</p>}
            {result?.error && <p role="alert" className="font-semibold text-tangerine-deep">{result.error}</p>}
            {done && !result && <Link href={next.href} className="link">{next.label}</Link>}
          </>
        )}
      </div>
    </section>
  );
}
