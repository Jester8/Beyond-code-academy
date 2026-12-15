import type { ComponentType } from 'react';
import { ChevronDown } from './icons';

type Icon = ComponentType<{ className?: string }>;
type FieldProps = { id: string; label: string; icon: Icon; help?: string } & React.InputHTMLAttributes<HTMLInputElement>;

/** A labelled input with an icon inside it, and optional help text read out with the field. */
export function IconField({ id, label, icon: Icon, help, ...input }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative mt-1.5">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input id={id} name={id} {...input} aria-describedby={help ? `${id}-help` : undefined} className="field mt-0 pl-11" />
      </div>
      {help && <p id={`${id}-help`} className="mt-1.5 text-sm text-muted">{help}</p>}
    </div>
  );
}

type SelectProps = { id: string; label: string; icon: Icon; options: readonly (string | readonly [value: string, label: string])[]; placeholder?: string; help?: string } & React.SelectHTMLAttributes<HTMLSelectElement>;

export function IconSelect({ id, label, icon: Icon, options, placeholder, help, ...select }: SelectProps) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative mt-1.5">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <select id={id} name={id} defaultValue="" {...select} aria-describedby={help ? `${id}-help` : undefined} className="field mt-0 appearance-none pl-11 pr-10 invalid:text-muted">
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => {
            const [value, text] = typeof o === 'string' ? [o, o] : o;
            return <option key={value} value={value} className="text-ink">{text}</option>;
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
      </div>
      {help && <p id={`${id}-help`} className="mt-1.5 text-sm text-muted">{help}</p>}
    </div>
  );
}
