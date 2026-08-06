import { useMemo, useState } from 'react';
import PageShell from '../components/PageShell';
import { useFinance } from '../state/FinanceContext';
import { calcularDiagnostico, rotuloSituacao } from '../lib/calculations';
import { gerarExcel, gerarPDF } from '../lib/export';

export default function RelatorioPage() {
  const { state, resetState } = useFinance();
  const diag = useMemo(() => calcularDiagnostico(state), [state]);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  function enviarPorEmail() {
    setEnviando(true);
    // TODO: integrar com backend (Nodemailer) para envio automático real.
    // Por ora, abre o cliente de e-mail padrão com o resumo pré-preenchido.
    const assunto = encodeURIComponent('Seu Diagnóstico Financeiro');
    const corpo = encodeURIComponent(
      `Olá ${state.identificacao.nome || ''},\n\n` +
        `Situação: ${rotuloSituacao(diag.situacao)}\n` +
        `Receita total: ${diag.receitaTotal.toFixed(2)}\n` +
        `Despesa total: ${diag.despesaTotal.toFixed(2)}\n` +
        `Saldo mensal: ${diag.saldoMensal.toFixed(2)}\n` +
        `Comprometimento da renda: ${diag.comprometimentoRenda.toFixed(1)}%\n\n` +
        `Baixe o PDF e a planilha completos em anexo.`
    );
    window.location.href = `mailto:${state.identificacao.email}?subject=${assunto}&body=${corpo}`;
    setTimeout(() => {
      setEnviando(false);
      setEnviado(true);
    }, 600);
  }

  return (
    <PageShell
      numero="08"
      titulo="Relatório"
      descricao="Baixe seu diagnóstico completo em PDF ou Excel, ou envie por e-mail."
    >
      <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-6 mb-6">
        <p className="font-display text-2xl text-[var(--color-primary)] mb-1">
          {state.identificacao.nome || 'Seu diagnóstico'}
        </p>
        <p className="text-sm text-[var(--color-ink-soft)] mb-4">{new Date().toLocaleDateString('pt-BR')}</p>
        <p className="text-sm">
          Situação classificada como{' '}
          <strong style={{ color: 'var(--color-primary)' }}>{rotuloSituacao(diag.situacao)}</strong>, com saldo
          mensal de{' '}
          <strong>{diag.saldoMensal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong> e
          comprometimento de renda de <strong>{diag.comprometimentoRenda.toFixed(1)}%</strong>.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <button
          onClick={() => gerarPDF(state, diag)}
          className="rounded-xl border-2 border-[var(--color-primary)] text-[var(--color-primary)] font-medium py-4 hover:bg-[var(--color-primary-light)] transition-colors"
        >
          ↓ Baixar PDF
        </button>
        <button
          onClick={() => gerarExcel(state, diag)}
          className="rounded-xl border-2 border-[var(--color-gold)] text-[var(--color-gold)] font-medium py-4 hover:bg-[var(--color-gold-light)] transition-colors"
        >
          ↓ Baixar Excel
        </button>
      </div>

      <div className="rounded-xl bg-[var(--color-primary-light)] p-5 mb-6">
        <p className="text-sm font-medium text-[var(--color-primary)] mb-3">Enviar por e-mail</p>
        <button
          onClick={enviarPorEmail}
          disabled={!state.identificacao.email || enviando}
          className="rounded-lg bg-[var(--color-primary)] text-white px-5 py-2.5 text-sm font-medium disabled:opacity-40 hover:bg-[var(--color-primary)]/90 transition-colors"
        >
          {enviando ? 'Abrindo...' : enviado ? 'E-mail aberto ✓' : `Enviar para ${state.identificacao.email || '—'}`}
        </button>
        {!state.identificacao.email && (
          <p className="text-xs text-[var(--color-critica)] mt-2">
            Cadastre um e-mail na etapa de Identificação para habilitar o envio.
          </p>
        )}
        <p className="text-xs text-[var(--color-ink-soft)] mt-2">
          No MVP o envio abre seu cliente de e-mail com o resumo pronto. O envio 100% automático via servidor
          (Nodemailer) entra na próxima etapa do roadmap.
        </p>
      </div>

      <button
        onClick={() => {
          if (confirm('Isso vai apagar todos os dados cadastrados. Deseja continuar?')) resetState();
        }}
        className="text-sm text-[var(--color-critica)] hover:underline"
      >
        Limpar todos os dados e começar de novo
      </button>
    </PageShell>
  );
}
