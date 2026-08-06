import { NavLink } from 'react-router-dom';

export interface StepDef {
  path: string;
  numero: string;
  titulo: string;
}

export const STEPS: StepDef[] = [
  { path: '/identificacao', numero: '01', titulo: 'Identificação' },
  { path: '/renda', numero: '02', titulo: 'Renda' },
  { path: '/despesas', numero: '03', titulo: 'Despesas' },
  { path: '/dividas', numero: '04', titulo: 'Dívidas' },
  { path: '/patrimonio', numero: '05', titulo: 'Patrimônio' },
  { path: '/metas', numero: '06', titulo: 'Metas' },
  { path: '/diagnostico', numero: '07', titulo: 'Diagnóstico' },
  { path: '/relatorio', numero: '08', titulo: 'Relatório' },
];

export default function Stepper() {
  return (
    <nav
      aria-label="Etapas do diagnóstico"
      className="md:w-64 md:shrink-0 md:border-r md:border-[var(--color-line)] md:h-full"
    >
      <div className="hidden md:block px-6 py-8">
        <p className="font-display text-xl text-[var(--color-primary)] leading-tight">
          Ficha de
          <br />
          Diagnóstico
        </p>
        <p className="text-xs text-[var(--color-ink-soft)] mt-1">Financeiro pessoal</p>
      </div>
      <ol className="flex md:flex-col overflow-x-auto md:overflow-visible px-3 md:px-3 pb-3 md:pb-8 gap-1 md:gap-0.5">
        {STEPS.map((step) => (
          <li key={step.path} className="shrink-0">
            <NavLink
              to={step.path}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors whitespace-nowrap md:whitespace-normal',
                  isActive
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'text-[var(--color-ink-soft)] hover:bg-[var(--color-primary-light)]',
                ].join(' ')
              }
            >
              <span className="font-mono-num text-xs opacity-70">{step.numero}</span>
              <span className="font-medium">{step.titulo}</span>
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  );
}
