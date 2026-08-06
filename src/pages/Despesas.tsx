import PageShell from '../components/PageShell';
import { NumberField, SelectField, TextField } from '../components/Field';
import { AddButton, EmptyState, EntryCard } from '../components/EntryCard';
import { useFinance, gerarId } from '../state/FinanceContext';
import type { Despesa } from '../lib/types';
import { somaDespesas } from '../lib/calculations';

const CATEGORIAS = ['Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Outros'];

export default function DespesasPage() {
  const { state, setState } = useFinance();

  function adicionar() {
    const nova: Despesa = {
      id: gerarId(),
      descricao: '',
      categoria: 'Moradia',
      tipo: 'fixa',
      valor: 0,
      periodicidade: 'mensal',
    };
    setState((s) => ({ ...s, despesas: [...s.despesas, nova] }));
  }

  function atualizar(id: string, campo: keyof Despesa, valor: string | number) {
    setState((s) => ({
      ...s,
      despesas: s.despesas.map((d) => (d.id === id ? { ...d, [campo]: valor } : d)),
    }));
  }

  function remover(id: string) {
    setState((s) => ({ ...s, despesas: s.despesas.filter((d) => d.id !== id) }));
  }

  const total = somaDespesas(state.despesas);

  return (
    <PageShell
      numero="03"
      titulo="Despesas"
      descricao="Cadastre despesas fixas (aluguel, energia) e variáveis (alimentação, lazer)."
    >
      <div className="flex flex-col gap-3 mb-4">
        {state.despesas.length === 0 && (
          <EmptyState texto="Nenhuma despesa cadastrada ainda. Adicione a primeira abaixo." />
        )}
        {state.despesas.map((d) => (
          <EntryCard key={d.id} onRemover={() => remover(d.id)}>
            <div className="grid sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <TextField
                  label="Descrição"
                  value={d.descricao}
                  onChange={(e) => atualizar(d.id, 'descricao', e.target.value)}
                  placeholder="Ex.: Aluguel, Supermercado"
                />
              </div>
              <SelectField
                label="Categoria"
                value={d.categoria}
                onChange={(e) => atualizar(d.id, 'categoria', e.target.value)}
              >
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label="Tipo"
                value={d.tipo}
                onChange={(e) => atualizar(d.id, 'tipo', e.target.value)}
              >
                <option value="fixa">Fixa</option>
                <option value="variavel">Variável</option>
              </SelectField>
              <NumberField
                label="Valor (R$)"
                value={d.valor || ''}
                onChange={(e) => atualizar(d.id, 'valor', Number(e.target.value))}
                min={0}
              />
              <SelectField
                label="Periodicidade"
                value={d.periodicidade}
                onChange={(e) => atualizar(d.id, 'periodicidade', e.target.value)}
              >
                <option value="mensal">Mensal</option>
                <option value="semanal">Semanal</option>
                <option value="anual">Anual</option>
                <option value="eventual">Eventual</option>
              </SelectField>
              <TextField
                label="Vencimento"
                type="date"
                value={d.vencimento ?? ''}
                onChange={(e) => atualizar(d.id, 'vencimento', e.target.value)}
              />
            </div>
          </EntryCard>
        ))}
      </div>

      <AddButton onClick={adicionar} label="Adicionar despesa" />

      <div className="mt-6 flex items-center justify-between rounded-lg bg-[var(--color-critica-light)] px-4 py-3">
        <span className="text-sm font-medium text-[var(--color-critica)]">Despesa mensal total</span>
        <span className="font-mono-num text-lg font-semibold text-[var(--color-critica)]">
          {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </span>
      </div>
    </PageShell>
  );
}
