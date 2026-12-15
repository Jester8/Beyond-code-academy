import { Fragment, type ReactNode } from 'react';

/** Bold and code inside a line. Everything is rendered as text, so a lesson can never add its own HTML. */
function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={i} className="rounded bg-violet-soft px-1.5 py-0.5 font-mono text-[0.88em]">{part.slice(1, -1)}</code>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Lesson text: ## headings, paragraphs, - and 1. lists, > notes and ``` code. */
export function Prose({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const parts = text.split(/```\n?([\s\S]*?)```/g);
  parts.forEach((part, i) => {
    if (i % 2) {
      blocks.push(<pre key={i} tabIndex={0} className="my-6 overflow-x-auto rounded-lg bg-ink p-5 font-mono text-sm leading-relaxed text-white">{part.trimEnd()}</pre>);
      return;
    }
    part.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).forEach((b, j) => {
      const key = `${i}-${j}`;
      const lines = b.split('\n');
      if (b.startsWith('## ')) blocks.push(<h2 key={key} className="mt-10 text-2xl font-extrabold">{b.slice(3)}</h2>);
      else if (b.startsWith('> ')) blocks.push(<p key={key} className="my-6 rounded-lg bg-lime-soft p-5 font-medium">{inline(lines.map((l) => l.replace(/^> ?/, '')).join(' '))}</p>);
      else if (lines.every((l) => /^- /.test(l))) blocks.push(<ul key={key} className="my-4 grid list-[square] gap-2 pl-6 marker:text-tangerine">{lines.map((l) => <li key={l} className="pl-1">{inline(l.slice(2))}</li>)}</ul>);
      else if (lines.every((l) => /^\d+\. /.test(l))) blocks.push(<ol key={key} className="my-4 grid list-decimal gap-2 pl-6 marker:font-bold marker:text-violet">{lines.map((l) => <li key={l} className="pl-1">{inline(l.replace(/^\d+\. /, ''))}</li>)}</ol>);
      else blocks.push(<p key={key} className="my-4">{inline(lines.join(' '))}</p>);
    });
  });
  return <div className="text-[17px] leading-[1.7]">{blocks}</div>;
}
