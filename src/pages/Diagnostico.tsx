import { useMemo, useState } from 'react';
import PageShell from '../components/PageShell';
import IndicadorCard from '../components/IndicadorCard';
import Termometro from '../components/Termometro';
import { useFinance } from '../state/FinanceContext';
import { calcularDiagnostico, paraMensal, simularQuitacao } from '../lib/calculations';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const CORES_CATEGORIA = ['#1F4B43', '#B08D2B', '#2F7A4F', '#C97E1D', '#A6402F', '#6B7C76', '#8FA89D'];

export default function DiagnosticoPage() {
  const { state } = useFinance();
  const diag = useMemo(() => calcularDiagnostico(state), [state]);

  const [valorExtra, setValorExtra] = useState(200);
  const [metodo, setMetodo] = useState<'bola-de-neve' | 'avalanche'>('bola-de-neve');
  const simulacao = useMemo(
    () => (state.dividas.length > 0 ? simularQuitacao(state.dividas, valorExtra, metodo) : null),
    [state.dividas, valorExtra, metodo]
  );

  const despesasPorCategoria = useMemo(() => {
    const mapa = new Map<string, number>();
    state.despesas.forEach((d) => {
      mapa.set(d.categoria, (mapa.get(d.categoria) ?? 0) + paraMensal(d.valor, d.periodicidade));
    });
    return Array.from(mapa.entries()).map(([name, value]) => ({ name, value }));
  }, [state.despesas]);

  const receitaDespesa = [
    { name: 'Receita', valor: diag.receitaTotal },
    { name: 'Despesas', valor: diag.despesaTotal },
    { name: 'Saldo', valor: diag.saldoMensal },
  ];

  return (
    <PageShell
      numero="07"
      titulo="Diagnóstico"
      descricao="Visão geral da sua situação financeira com base nos dados cadastrados."
    >
      <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-6 mb-6">
        <Termometro comprometimento={diag.comprometimentoRenda} situacao={diag.situacao} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        <IndicadorCard label="Receita total" valor={moeda(diag.receitaTotal)} destaque="positivo" />
        <IndicadorCard label="Despesa total" valor={moeda(diag.despesaTotal)} destaque="negativo" />
        <IndicadorCard
          label="Saldo mensal"
          valor={moeda(diag.saldoMensal)}
          destaque={diag.saldoMensal >= 0 ? 'positivo' : 'negativo'}
        />
        <IndicadorCard label="Parcelas de dívidas" valor={moeda(diag.parcelasDividasTotal)} />
        <IndicadorCard label="Patrimônio líquido" valor={moeda(diag.patrimonioLiquido)} />
        <IndicadorCard label="Capacidade de poupança" valor={moeda(diag.capacidadePagamento)} destaque="positivo" />
      </div>

      {despesasPorCategoria.length > 0 && (
        <div className="mb-8">
          <h2 className="font-display text-xl text-[var(--color-primary)] mb-3">Despesas por categoria</h2>
          <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={despesasPorCategoria} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {despesasPorCategoria.map((_, i) => (
                    <Cell key={i} fill={CORES_CATEGORIA[i % CORES_CATEGORIA.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => moeda(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h2 className="font-display text-xl text-[var(--color-primary)] mb-3">Receita x Despesas x Saldo</h2>
        <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={receitaDespesa}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} width={70} tickFormatter={(v) => moeda(v)} />
              <Tooltip formatter={(v) => moeda(Number(v))} />
              <Bar dataKey="valor" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="font-display text-xl text-[var(--color-primary)] mb-3">Recomendações</h2>
        <ul className="flex flex-col gap-2.5">
          {diag.recomendacoes.map((r, i) => (
            <li
              key={i}
              className="flex gap-3 rounded-lg bg-[var(--color-gold-light)] px-4 py-3 text-sm text-[var(--color-ink)]"
            >
              <span className="text-[var(--color-gold)] font-semibold">→</span>
              {r}
            </li>
          ))}
        </ul>
      </div>

      {state.dividas.length > 0 && (
        <div className="mb-4">
          <h2 className="font-display text-xl text-[var(--color-primary)] mb-3">Simulador de quitação de dívidas</h2>
          <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-5">
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">Valor extra mensal (R$)</label>
                <input
                  type="number"
                  min={0}
                  value={valorExtra}
                  onChange={(e) => setValorExtra(Number(e.target.value))}
                  className="rounded-lg border border-[var(--color-line)] px-3.5 py-2.5 font-mono-num"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium">Método</label>
                <select
                  value={metodo}
                  onChange={(e) => setMetodo(e.target.value as 'bola-de-neve' | 'avalanche')}
                  className="rounded-lg border border-[var(--color-line)] px-3.5 py-2.5"
                >
                  <option value="bola-de-neve">Bola de neve (menor saldo primeiro)</option>
                  <option value="avalanche">Avalanche (maior juros primeiro)</option>
                </select>
              </div>
            </div>
            {simulacao && (
              <div className="grid sm:grid-cols-2 gap-3">
                <IndicadorCard label="Meses até quitação total" valor={`${simulacao.meses} meses`} />
                <IndicadorCard label="Total de juros pago" valor={moeda(simulacao.totalJurosPago)} destaque="negativo" />
                <div className="sm:col-span-2 rounded-lg bg-[var(--color-primary-light)] px-4 py-3">
                  <p className="text-xs text-[var(--color-primary)] mb-1 font-medium">Ordem de quitação sugerida</p>
                  <p className="text-sm text-[var(--color-primary)]">{simulacao.ordemQuitacao.join(' → ') || '—'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
