import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { FinanceState } from '../lib/types';

const STORAGE_KEY = 'diagnostico-financeiro:v1';

const estadoInicial: FinanceState = {
  identificacao: { nome: '', email: '', idade: '', dependentes: 0, profissao: '' },
  rendas: [],
  despesas: [],
  dividas: [],
  patrimonios: [],
  metas: [],
};

function carregarEstado(): FinanceState {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (salvo) return { ...estadoInicial, ...JSON.parse(salvo) };
  } catch {
    // ignora erro de parsing e usa estado inicial
  }
  return estadoInicial;
}

interface FinanceContextValue {
  state: FinanceState;
  setState: React.Dispatch<React.SetStateAction<FinanceState>>;
  resetState: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FinanceState>(carregarEstado);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo(
    () => ({
      state,
      setState,
      resetState: () => setState(estadoInicial),
    }),
    [state]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  return ctx;
}

export function gerarId(): string {
  return Math.random().toString(36).slice(2, 10);
}
