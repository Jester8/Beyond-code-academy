'use client';

import { useDeferredValue, useEffect, useRef, useState } from 'react';
import type { Course } from '@/lib/rules';
import { CourseCard } from './course-card';
import { FieldIcon } from './field-icon';
import { Grid } from './icons';

/** Every course, filtered by field and by what people type. */
export function Catalogue({ courses, categories, start = 'All', search = '' }: { courses: Course[]; categories: readonly string[]; start?: string; search?: string }) {
  const [field, setField] = useState(categories.includes(start) ? start : 'All');
  const [typed, setTyped] = useState(search);
  const chips = useRef<HTMLDivElement>(null);
  // on phones the chips scroll sideways: keep the chosen one in view
  useEffect(() => {
    const row = chips.current;
    const on = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: on.offsetLeft - row.offsetLeft - 16 });
  }, [field]);
  const query = useDeferredValue(typed.trim().toLowerCase());
  const shown = courses.filter((c) =>
    (field === 'All' || c.category === field) &&
    (!query || [c.code, c.title, c.summary, c.category, ...c.modules.flatMap((m) => [m.title, ...m.lessons.map((l) => `${l.title} ${l.channel ?? ''}`)])].join(' ').toLowerCase().includes(query)));
  const grouped = field === 'All' && !query;
  const grid = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-5 border-b border-line bg-paper/95 px-5 pb-4 pt-4 backdrop-blur sm:-mx-8 sm:px-8">
        <label htmlFor="find" className="sr-only">Find a course</label>
        <input id="find" type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Find a course, a tool or a teacher, e.g. Figma, SQL, freeCodeCamp" className="field mt-0 max-w-xl" />
        <div ref={chips} role="group" aria-label="Fields" className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin] md:flex-wrap md:overflow-visible">
          {['All', ...categories].map((c) => {
            const n = c === 'All' ? courses.length : courses.filter((x) => x.category === c).length;
            return (
              <button key={c} type="button" aria-pressed={field === c} onClick={() => setField(c)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold transition-colors ${field === c ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink/30'}`}>
                {c === 'All' ? <Grid className="h-4 w-4" /> : <FieldIcon field={c} className="h-4 w-4" />}{c}<span className={field === c ? 'text-white/60' : 'text-muted'}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{shown.length} courses shown</p>
      {shown.length === 0 ? (
        <div className="sheet mt-8 p-8">
          <p className="text-lg font-bold">No course matches “{typed}”{field !== 'All' && ` in ${field}`}.</p>
          <button type="button" className="link mt-2 min-h-[44px]" onClick={() => { setTyped(''); setField('All'); }}>Show every course</button>
        </div>
      ) : grouped ? (
        categories.map((cat) => {
          const list = shown.filter((c) => c.category === cat);
          return list.length ? (
            <section key={cat} className="mt-12" aria-labelledby={`f-${cat}`}>
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <h2 id={`f-${cat}`} className="flex items-center gap-3 text-2xl font-extrabold"><span className="grid h-10 w-10 place-items-center rounded-lg bg-violet-soft text-violet"><FieldIcon field={cat} /></span>{cat}</h2>
                <button type="button" onClick={() => { setField(cat); window.scrollTo({ top: 0 }); }} className="link shrink-0 text-sm">Only {cat.toLowerCase()}</button>
              </div>
              <div className={grid}>{list.map((c) => <CourseCard key={c.code} course={c} />)}</div>
            </section>
          ) : null;
        })
      ) : (
        <div className={`${grid} mt-8`}>{shown.map((c) => <CourseCard key={c.code} course={c} />)}</div>
      )}
    </div>
  );
}
