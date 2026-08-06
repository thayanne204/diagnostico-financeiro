import PageShell from '../components/PageShell';
import { NumberField, TextField } from '../components/Field';
import { AddButton, EmptyState, EntryCard } from '../components/EntryCard';
import { useFinance, gerarId } from '../state/FinanceContext';
import type { Divida } from '../lib/types';
import { somaParcelasDividas } from '../lib/calculations';

export default function DividasPage() {
  const { state, setState } = useFinance();

  function adicionar() {
    const nova: Divida = {
      id: gerarId(),
      descricao: '',
      valorTotal: 0,
      valorParcela: 0,
      parcelasRestantes: 1,
      taxaJurosMensal: 0,
      emAtraso: false,
    };
    setState((s) => ({ ...s, dividas: [...s.dividas, nova] }));
  }

  function atualizar(id: string, campo: keyof Divida, valor: string | number | boolean) {
    setState((s) => ({
      ...s,
      dividas: s.dividas.map((d) => (d.id === id ? { ...d, [campo]: valor } : d)),
    }));
  }

  function remover(id: string) {
    setState((s) => ({ ...s, dividas: s.dividas.filter((d) => d.id !== id) }));
  }

  const totalParcelas = somaParcelasDividas(state.dividas);

  return (
    <PageShell
      numero="04"
      titulo="Dívidas"
      descricao="Cadastre parcelamentos, financiamentos e dívidas em aberto — inclusive as em atraso."
    >
      <div className="flex flex-col gap-3 mb-4">
        {state.dividas.length === 0 && (
          <EmptyState texto="Nenhuma dívida cadastrada. Se você não tem dívidas, pode seguir para a próxima etapa." />
        )}
        {state.dividas.map((d) => (
          <EntryCard key={d.id} onRemover={() => remover(d.id)}>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="sm:col-span-3">
                <TextField
                  label="Descrição"
                  value={d.descricao}
                  onChange={(e) => atualizar(d.id, 'descricao', e.target.value)}
                  placeholder="Ex.: Cartão de crédito, Financiamento do carro"
                />
              </div>
              <NumberField
                label="Valor total da dívida (R$)"
                value={d.valorTotal || ''}
                onChange={(e) => atualizar(d.id, 'valorTotal', Number(e.target.value))}
                min={0}
              />
              <NumberField
                label="Valor da parcela (R$)"
                value={d.valorParcela || ''}
                onChange={(e) => atualizar(d.id, 'valorParcela', Number(e.target.value))}
                min={0}
              />
              <NumberField
                label="Parcelas restantes"
                value={d.parcelasRestantes || ''}
                onChange={(e) => atualizar(d.id, 'parcelasRestantes', Number(e.target.value))}
                min={0}
              />
              <NumberField
                label="Taxa de juros mensal (%)"
                value={d.taxaJurosMensal || ''}
                onChange={(e) => atualizar(d.id, 'taxaJurosMensal', Number(e.target.value))}
                min={0}
                step="0.1"
              />
              <label className="flex items-center gap-2.5 sm:col-span-2 pt-6">
                <input
                  type="checkbox"
                  checked={d.emAtraso}
                  onChange={(e) => atualizar(d.id, 'emAtraso', e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-critica)]"
                />
                <span className="text-sm font-medium">Esta dívida está em atraso</span>
              </label>
            </div>
          </EntryCard>
        ))}
      </div>

      <AddButton onClick={adicionar} label="Adicionar dívida" />

      <div className="mt-6 flex items-center justify-between rounded-lg bg-[var(--color-atencao-light)] px-4 py-3">
        <span className="text-sm font-medium text-[var(--color-atencao)]">Total mensal em parcelas</span>
        <span className="font-mono-num text-lg font-semibold text-[var(--color-atencao)]">
          {totalParcelas.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </span>
      </div>
    </PageShell>
  );
}
