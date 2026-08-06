import PageShell from '../components/PageShell';
import { NumberField, SelectField, TextField } from '../components/Field';
import { AddButton, EmptyState, EntryCard } from '../components/EntryCard';
import { useFinance, gerarId } from '../state/FinanceContext';
import type { Renda } from '../lib/types';
import { somaRendas } from '../lib/calculations';

export default function RendaPage() {
  const { state, setState } = useFinance();

  function adicionar() {
    const nova: Renda = { id: gerarId(), descricao: '', tipo: 'fixa', valor: 0, periodicidade: 'mensal' };
    setState((s) => ({ ...s, rendas: [...s.rendas, nova] }));
  }

  function atualizar(id: string, campo: keyof Renda, valor: string | number) {
    setState((s) => ({
      ...s,
      rendas: s.rendas.map((r) => (r.id === id ? { ...r, [campo]: valor } : r)),
    }));
  }

  function remover(id: string) {
    setState((s) => ({ ...s, rendas: s.rendas.filter((r) => r.id !== id) }));
  }

  const total = somaRendas(state.rendas);

  return (
    <PageShell
      numero="02"
      titulo="Renda"
      descricao="Cadastre todas as suas fontes de renda, fixas ou variáveis."
    >
      <div className="flex flex-col gap-3 mb-4">
        {state.rendas.length === 0 && (
          <EmptyState texto="Nenhuma renda cadastrada ainda. Adicione a primeira abaixo." />
        )}
        {state.rendas.map((r) => (
          <EntryCard key={r.id} onRemover={() => remover(r.id)}>
            <div className="grid sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <TextField
                  label="Descrição"
                  value={r.descricao}
                  onChange={(e) => atualizar(r.id, 'descricao', e.target.value)}
                  placeholder="Ex.: Salário, Freelance"
                />
              </div>
              <NumberField
                label="Valor (R$)"
                value={r.valor || ''}
                onChange={(e) => atualizar(r.id, 'valor', Number(e.target.value))}
                min={0}
              />
              <SelectField
                label="Periodicidade"
                value={r.periodicidade}
                onChange={(e) => atualizar(r.id, 'periodicidade', e.target.value)}
              >
                <option value="mensal">Mensal</option>
                <option value="semanal">Semanal</option>
                <option value="anual">Anual</option>
                <option value="eventual">Eventual</option>
              </SelectField>
              <SelectField
                label="Tipo"
                value={r.tipo}
                onChange={(e) => atualizar(r.id, 'tipo', e.target.value)}
              >
                <option value="fixa">Fixa</option>
                <option value="variavel">Variável</option>
              </SelectField>
            </div>
          </EntryCard>
        ))}
      </div>

      <AddButton onClick={adicionar} label="Adicionar renda" />

      <div className="mt-6 flex items-center justify-between rounded-lg bg-[var(--color-primary-light)] px-4 py-3">
        <span className="text-sm font-medium text-[var(--color-primary)]">Receita mensal total</span>
        <span className="font-mono-num text-lg font-semibold text-[var(--color-primary)]">
          {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </span>
      </div>
    </PageShell>
  );
}
