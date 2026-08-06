import jsPDF from 'jspdf';
import ExcelJS from 'exceljs';
import type { FinanceState, Diagnostico } from './types';
import { rotuloSituacao } from './calculations';

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function gerarPDF(state: FinanceState, diag: Diagnostico) {
  const doc = new jsPDF();
  const margem = 16;
  let y = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Diagnóstico Financeiro', margem, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`${state.identificacao.nome || 'Não informado'} — ${new Date().toLocaleDateString('pt-BR')}`, margem, y);
  y += 10;

  doc.setDrawColor(200);
  doc.line(margem, y, 194, y);
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Situação: ${rotuloSituacao(diag.situacao)}`, margem, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const linhas = [
    `Receita total: ${moeda(diag.receitaTotal)}`,
    `Despesa total: ${moeda(diag.despesaTotal)}`,
    `Saldo mensal: ${moeda(diag.saldoMensal)}`,
    `Comprometimento da renda: ${diag.comprometimentoRenda.toFixed(1)}%`,
    `Patrimônio líquido: ${moeda(diag.patrimonioLiquido)}`,
  ];
  linhas.forEach((linha) => {
    doc.text(linha, margem, y);
    y += 7;
  });

  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Recomendações', margem, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  diag.recomendacoes.forEach((rec) => {
    const texto = doc.splitTextToSize(`• ${rec}`, 178);
    doc.text(texto, margem, y);
    y += texto.length * 5.5 + 2;
  });

  if (state.dividas.length > 0) {
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Dívidas cadastradas', margem, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    state.dividas.forEach((d) => {
      doc.text(
        `• ${d.descricao || 'Sem descrição'} — parcela ${moeda(d.valorParcela)} ${d.emAtraso ? '(EM ATRASO)' : ''}`,
        margem,
        y
      );
      y += 6;
    });
  }

  doc.save('diagnostico-financeiro.pdf');
}

export async function gerarExcel(state: FinanceState, diag: Diagnostico) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Sistema de Diagnóstico Financeiro';

  const resumo = wb.addWorksheet('Resumo');
  resumo.columns = [
    { header: 'Indicador', key: 'k', width: 30 },
    { header: 'Valor', key: 'v', width: 20 },
  ];
  resumo.addRows([
    { k: 'Situação', v: rotuloSituacao(diag.situacao) },
    { k: 'Receita total', v: diag.receitaTotal },
    { k: 'Despesa total', v: diag.despesaTotal },
    { k: 'Saldo mensal', v: diag.saldoMensal },
    { k: 'Comprometimento da renda (%)', v: Number(diag.comprometimentoRenda.toFixed(1)) },
    { k: 'Patrimônio líquido', v: diag.patrimonioLiquido },
  ]);
  resumo.getRow(1).font = { bold: true };

  const rendas = wb.addWorksheet('Rendas');
  rendas.columns = [
    { header: 'Descrição', key: 'descricao', width: 25 },
    { header: 'Tipo', key: 'tipo', width: 12 },
    { header: 'Valor', key: 'valor', width: 15 },
    { header: 'Periodicidade', key: 'periodicidade', width: 15 },
  ];
  rendas.addRows(state.rendas);
  rendas.getRow(1).font = { bold: true };

  const despesas = wb.addWorksheet('Despesas');
  despesas.columns = [
    { header: 'Descrição', key: 'descricao', width: 25 },
    { header: 'Categoria', key: 'categoria', width: 16 },
    { header: 'Tipo', key: 'tipo', width: 12 },
    { header: 'Valor', key: 'valor', width: 15 },
    { header: 'Periodicidade', key: 'periodicidade', width: 15 },
  ];
  despesas.addRows(state.despesas);
  despesas.getRow(1).font = { bold: true };

  const dividas = wb.addWorksheet('Dívidas');
  dividas.columns = [
    { header: 'Descrição', key: 'descricao', width: 25 },
    { header: 'Valor total', key: 'valorTotal', width: 15 },
    { header: 'Parcela', key: 'valorParcela', width: 15 },
    { header: 'Parcelas restantes', key: 'parcelasRestantes', width: 18 },
    { header: 'Juros mensal (%)', key: 'taxaJurosMensal', width: 16 },
    { header: 'Em atraso', key: 'emAtraso', width: 12 },
  ];
  dividas.addRows(state.dividas.map((d) => ({ ...d, emAtraso: d.emAtraso ? 'Sim' : 'Não' })));
  dividas.getRow(1).font = { bold: true };

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'diagnostico-financeiro.xlsx';
  a.click();
  URL.revokeObjectURL(url);
}
