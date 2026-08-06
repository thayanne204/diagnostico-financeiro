import PageShell from '../components/PageShell';
import { NumberField, TextField } from '../components/Field';
import { AddButton, EmptyState, EntryCard } from '../components/EntryCard';
import { useFinance, gerarId } from '../state/FinanceContext';
import type { Meta } from '../lib/types';

export default function MetasPage() {
  const { state, setState } = useFinance();

  function adicionar() {
    const nova: Meta = { id: gerarId(), descricao: '', valorAlvo: 0, valorAtual: 0, prazoMeses: 12 };
    setState((s) => ({ ...s, metas: [...s.metas, nova] }));
  }

  function atualizar(id: string, campo: keyof Meta, valor: string | number) {
    setState((s) => ({
      ...s,
      metas: s.metas.map((m) => (m.id === id ? { ...m, [campo]: valor } : m)),
    }));
  }

  function remover(id: string) {
    setState((s) => ({ ...s, metas: s.metas.filter((m) => m.id !== id) }));
  }

  return (
    <PageShell
      numero="06"
      titulo="Metas financeiras"
      descricao="O que você quer alcançar? Vamos calcular quanto poupar por mês para chegar lá."
    >
      <div className="flex flex-col gap-3 mb-4">
        {state.metas.length === 0 && <EmptyState texto="Nenhuma meta cadastrada ainda." />}
        {state.metas.map((m) => {
          const faltante = Math.max(m.valorAlvo - m.valorAtual, 0);
          const porMes = m.prazoMeses > 0 ? faltante / m.prazoMeses : faltante;
          return (
            <EntryCard key={m.id} onRemover={() => remover(m.id)}>
              <div className="grid sm:grid-cols-4 gap-3">
                <div className="sm:col-span-4">
                  <TextField
                    label="Descrição da meta"
                    value={m.descricao}
                    onChange={(e) => atualizar(m.id, 'descricao', e.target.value)}
                    placeholder="Ex.: Quitar cartão, Reserva de emergência, Viagem"
                  />
                </div>
                <NumberField
                  label="Valor alvo (R$)"
                  value={m.valorAlvo || ''}
                  onChange={(e) => atualizar(m.id, 'valorAlvo', Number(e.target.value))}
                  min={0}
                />
                <NumberField
                  label="Já poupado (R$)"
                  value={m.valorAtual || ''}
                  onChange={(e) => atualizar(m.id, 'valorAtual', Number(e.target.value))}
                  min={0}
                />
                <NumberField
                  label="Prazo (meses)"
                  value={m.prazoMeses || ''}
                  onChange={(e) => atualizar(m.id, 'prazoMeses', Number(e.target.value))}
                  min={1}
                />
                <div className="flex flex-col justify-end">
                  <span className="text-xs text-[var(--color-ink-soft)] mb-1">Poupar por mês</span>
                  <span className="font-mono-num font-semibold text-[var(--color-primary)]">
                    {porMes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              </div>
            </EntryCard>
          );
        })}
      </div>
      <AddButton onClick={adicionar} label="Adicionar meta" />
    </PageShell>
  );
}
