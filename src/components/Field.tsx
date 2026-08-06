import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

const baseInput =
  'w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-paper-raised)] px-3.5 py-2.5 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-soft)]/50 focus:border-[var(--color-primary)] transition-colors';

interface WrapperProps {
  label: string;
  htmlFor: string;
  children: ReactNode;
  hint?: string;
}

export function FieldWrapper({ label, htmlFor, children, hint }: WrapperProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-[var(--color-ink)]">
        {label}
      </label>
      {children}
      {hint && <span className="text-xs text-[var(--color-ink-soft)]">{hint}</span>}
    </div>
  );
}

type TextProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };

export function TextField({ label, hint, id, ...rest }: TextProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  return (
    <FieldWrapper label={label} htmlFor={inputId} hint={hint}>
      <input id={inputId} className={baseInput} {...rest} />
    </FieldWrapper>
  );
}

export function NumberField({ label, hint, id, ...rest }: TextProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  return (
    <FieldWrapper label={label} htmlFor={inputId} hint={hint}>
      <input
        id={inputId}
        type="number"
        inputMode="decimal"
        className={baseInput + ' font-mono-num'}
        {...rest}
      />
    </FieldWrapper>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  children: ReactNode;
};

export function SelectField({ label, hint, id, children, ...rest }: SelectProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  return (
    <FieldWrapper label={label} htmlFor={inputId} hint={hint}>
      <select id={inputId} className={baseInput} {...rest}>
        {children}
      </select>
    </FieldWrapper>
  );
}
