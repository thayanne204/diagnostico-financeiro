import PageShell from '../components/PageShell';
import { NumberField, SelectField, TextField } from '../components/Field';
import { AddButton, EmptyState, EntryCard } from '../components/EntryCard';
import { useFinance, gerarId } from '../state/FinanceContext';
import type { Patrimonio } from '../lib/types';

export default function PatrimonioPage() {
  const { state, setState } = useFinance();

  function adicionar() {
    const novo: Patrimonio = { id: gerarId(), descricao: '', tipo: 'bem', valor: 0 };
    setState((s) => ({ ...s, patrimonios: [...s.patrimonios, novo] }));
  }

  function atualizar(id: string, campo: keyof Patrimonio, valor: string | number) {
    setState((s) => ({
      ...s,
      patrimonios: s.patrimonios.map((p) => (p.id === id ? { ...p, [campo]: valor } : p)),
    }));
  }

  function remover(id: string) {
    setState((s) => ({ ...s, patrimonios: s.patrimonios.filter((p) => p.id !== id) }));
  }

  return (
    <PageShell
      numero="05"
      titulo="Patrimônio e reservas"
      descricao="Cadastre bens, investimentos e reservas financeiras que você já possui."
    >
      <div className="flex flex-col gap-3 mb-4">
        {state.patrimonios.length === 0 && (
          <EmptyState texto="Nenhum item cadastrado ainda." />
        )}
        {state.patrimonios.map((p) => (
          <EntryCard key={p.id} onRemover={() => remover(p.id)}>
            <div className="grid sm:grid-cols-3 gap-3">
              <TextField
                label="Descrição"
                value={p.descricao}
                onChange={(e) => atualizar(p.id, 'descricao', e.target.value)}
                placeholder="Ex.: Carro, Tesouro Direto, Reserva"
              />
              <SelectField
                label="Tipo"
                value={p.tipo}
                onChange={(e) => atualizar(p.id, 'tipo', e.target.value)}
              >
                <option value="bem">Bem</option>
                <option value="investimento">Investimento</option>
                <option value="reserva">Reserva de emergência</option>
              </SelectField>
              <NumberField
                label="Valor estimado (R$)"
                value={p.valor || ''}
                onChange={(e) => atualizar(p.id, 'valor', Number(e.target.value))}
                min={0}
              />
            </div>
          </EntryCard>
        ))}
      </div>
      <AddButton onClick={adicionar} label="Adicionar item de patrimônio" />
    </PageShell>
  );
}
