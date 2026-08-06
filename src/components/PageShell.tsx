import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { STEPS } from './Stepper';

interface Props {
  numero: string;
  titulo: string;
  descricao?: string;
  children: ReactNode;
  onAvancar?: () => boolean | void;
}

export default function PageShell({ numero, titulo, descricao, children, onAvancar }: Props) {
  const navigate = useNavigate();
  const idx = STEPS.findIndex((s) => s.numero === numero);
  const anterior = STEPS[idx - 1];
  const proximo = STEPS[idx + 1];

  function irParaProximo() {
    const podeAvancar = onAvancar ? onAvancar() : true;
    if (podeAvancar !== false && proximo) navigate(proximo.path);
  }

  return (
    <div className="max-w-2xl mx-auto px-5 md:px-10 py-8 md:py-12">
      <div className="flex items-baseline gap-3 mb-1">
        <span className="font-mono-num text-sm text-[var(--color-gold)]">{numero}</span>
        <h1 className="font-display text-3xl text-[var(--color-primary)]">{titulo}</h1>
      </div>
      {descricao && <p className="text-[var(--color-ink-soft)] mb-8 max-w-lg">{descricao}</p>}
      <div className="mb-10">{children}</div>

      <div className="flex items-center justify-between border-t border-[var(--color-line)] pt-6">
        {anterior ? (
          <button
            onClick={() => navigate(anterior.path)}
            className="text-sm font-medium text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] transition-colors"
          >
            ← {anterior.titulo}
          </button>
        ) : (
          <span />
        )}
        {proximo && (
          <button
            onClick={irParaProximo}
            className="rounded-lg bg-[var(--color-primary)] text-white px-5 py-2.5 text-sm font-medium hover:bg-[var(--color-primary)]/90 transition-colors"
          >
            Continuar: {proximo.titulo} →
          </button>
        )}
      </div>
    </div>
  );
}
