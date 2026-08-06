import type { ReactNode } from 'react';

export function EntryCard({ children, onRemover }: { children: ReactNode; onRemover: () => void }) {
  return (
    <div className="relative rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-4 pr-11">
      {children}
      <button
        onClick={onRemover}
        aria-label="Remover item"
        className="absolute top-3 right-3 h-7 w-7 rounded-full flex items-center justify-center text-[var(--color-ink-soft)] hover:bg-[var(--color-critica-light)] hover:text-[var(--color-critica)] transition-colors"
      >
        ✕
      </button>
    </div>
  );
}

export function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl border-2 border-dashed border-[var(--color-line)] py-3.5 text-sm font-medium text-[var(--color-ink-soft)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors"
    >
      + {label}
    </button>
  );
}

export function EmptyState({ texto }: { texto: string }) {
  return (
    <p className="text-sm text-[var(--color-ink-soft)] italic py-2">{texto}</p>
  );
}
