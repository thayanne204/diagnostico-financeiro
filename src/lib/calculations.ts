import type {
  Despesa,
  Divida,
  Diagnostico,
  FinanceState,
  Patrimonio,
  Periodicidade,
  Renda,
  SituacaoFinanceira,
} from './types';

/** Normaliza qualquer periodicidade para valor mensal equivalente. */
export function paraMensal(valor: number, periodicidade: Periodicidade): number {
  switch (periodicidade) {
    case 'mensal':
      return valor;
    case 'semanal':
      return valor * 4.345; // média de semanas por mês
    case 'anual':
      return valor / 12;
    case 'eventual':
      return valor / 12; // dilui gasto eventual ao longo do ano
    default:
      return valor;
  }
}

export function somaRendas(rendas: Renda[]): number {
  return rendas.reduce((acc, r) => acc + paraMensal(r.valor, r.periodicidade), 0);
}

export function somaDespesas(despesas: Despesa[]): number {
  return despesas.reduce((acc, d) => acc + paraMensal(d.valor, d.periodicidade), 0);
}

export function somaParcelasDividas(dividas: Divida[]): number {
  return dividas.reduce((acc, d) => acc + d.valorParcela, 0);
}

export function patrimonioLiquido(patrimonios: Patrimonio[], dividas: Divida[]): number {
  const bensEInvestimentos = patrimonios.reduce((acc, p) => acc + p.valor, 0);
  const dividasTotal = dividas.reduce((acc, d) => acc + d.valorTotal, 0);
  return bensEInvestimentos - dividasTotal;
}

const LIMIAR_COMPROMETIMENTO_ATENCAO = 30; // %
const LIMIAR_COMPROMETIMENTO_CRITICO = 50; // %
const LIMIAR_SALDO_ATENCAO_PCT = 10; // % da receita

function classificar(params: {
  receitaTotal: number;
  saldoMensal: number;
  comprometimentoRenda: number;
  temDividaAtraso: boolean;
}): SituacaoFinanceira {
  const { receitaTotal, saldoMensal, comprometimentoRenda, temDividaAtraso } = params;

  if (saldoMensal < 0 || temDividaAtraso || comprometimentoRenda > LIMIAR_COMPROMETIMENTO_CRITICO) {
    return 'critica';
  }

  const saldoPctReceita = receitaTotal > 0 ? (saldoMensal / receitaTotal) * 100 : 0;
  if (saldoPctReceita < LIMIAR_SALDO_ATENCAO_PCT || comprometimentoRenda > LIMIAR_COMPROMETIMENTO_ATENCAO) {
    return 'atencao';
  }

  return 'saudavel';
}

function gerarRecomendacoes(params: {
  situacao: SituacaoFinanceira;
  saldoMensal: number;
  comprometimentoRenda: number;
  temDividaAtraso: boolean;
  despesas: Despesa[];
  receitaTotal: number;
  dividas: Divida[];
  patrimonios: Patrimonio[];
}): string[] {
  const { situacao, comprometimentoRenda, temDividaAtraso, despesas, receitaTotal, dividas, patrimonios } = params;
  const recs: string[] = [];

  if (temDividaAtraso) {
    recs.push('Priorize a regularização das dívidas em atraso antes de qualquer outro compromisso — juros e multas por atraso crescem rápido.');
  }

  if (comprometimentoRenda > LIMIAR_COMPROMETIMENTO_CRITICO) {
    recs.push('O comprometimento da renda com dívidas está acima de 50%. Considere renegociar prazos ou taxas para reduzir o valor das parcelas.');
  } else if (comprometimentoRenda > LIMIAR_COMPROMETIMENTO_ATENCAO) {
    recs.push('O comprometimento da renda com dívidas está entre 30% e 50%. Avalie priorizar a quitação das dívidas com maior taxa de juros (método avalanche).');
  }

  if (dividas.length > 1) {
    recs.push('Com mais de uma dívida ativa, simule os métodos bola de neve e avalanche para decidir a ordem de quitação mais eficiente para o seu caso.');
  }

  // Maior categoria de despesa variável
  const porCategoria = new Map<string, number>();
  despesas.forEach((d) => {
    const atual = porCategoria.get(d.categoria) ?? 0;
    porCategoria.set(d.categoria, atual + paraMensal(d.valor, d.periodicidade));
  });
  let maiorCategoria = '';
  let maiorValor = 0;
  porCategoria.forEach((valor, categoria) => {
    if (valor > maiorValor) {
      maiorValor = valor;
      maiorCategoria = categoria;
    }
  });
  if (maiorCategoria && receitaTotal > 0 && maiorValor / receitaTotal > 0.3) {
    recs.push(`A categoria "${maiorCategoria}" representa mais de 30% da sua renda mensal. Vale revisar esse gasto com atenção.`);
  }

  const temReserva = patrimonios.some((p) => p.tipo === 'reserva' && p.valor > 0);
  if (!temReserva) {
    recs.push('Você ainda não tem reserva de emergência cadastrada. Comece com um valor pequeno e recorrente até atingir de 3 a 6 meses de despesas.');
  }

  if (situacao === 'saudavel' && recs.length === 0) {
    recs.push('Sua situação financeira está saudável. Considere direcionar o saldo mensal para investimentos ou metas de médio e longo prazo.');
  }

  if (situacao === 'saudavel') {
    recs.push('Defina um limite máximo de gastos mensais por categoria para manter o controle mesmo em meses de receita maior.');
  }

  return recs;
}

export function calcularDiagnostico(state: FinanceState): Diagnostico {
  const receitaTotal = somaRendas(state.rendas);
  const despesaTotal = somaDespesas(state.despesas);
  const saldoMensal = receitaTotal - despesaTotal;
  const parcelasDividasTotal = somaParcelasDividas(state.dividas);
  const comprometimentoRenda = receitaTotal > 0 ? (parcelasDividasTotal / receitaTotal) * 100 : 0;
  const capacidadePagamento = Math.max(saldoMensal, 0);
  const patrLiquido = patrimonioLiquido(state.patrimonios, state.dividas);
  const temDividaAtraso = state.dividas.some((d) => d.emAtraso);

  const situacao = classificar({ receitaTotal, saldoMensal, comprometimentoRenda, temDividaAtraso });
  const recomendacoes = gerarRecomendacoes({
    situacao,
    saldoMensal,
    comprometimentoRenda,
    temDividaAtraso,
    despesas: state.despesas,
    receitaTotal,
    dividas: state.dividas,
    patrimonios: state.patrimonios,
  });

  return {
    receitaTotal,
    despesaTotal,
    saldoMensal,
    parcelasDividasTotal,
    comprometimentoRenda,
    capacidadePagamento,
    patrimonioLiquido: patrLiquido,
    temDividaAtraso,
    situacao,
    recomendacoes,
  };
}

// --- Simulador de pagamento de dívidas ---

export interface PassoSimulacao {
  mes: number;
  dividaId: string;
  descricao: string;
  saldoRestante: number;
}

export interface ResultadoSimulacao {
  meses: number;
  totalJurosPago: number;
  ordemQuitacao: string[];
}

/**
 * Simula quitação de dívidas aplicando um valor extra mensal, usando o método
 * "bola de neve" (menor saldo primeiro) ou "avalanche" (maior juros primeiro).
 */
export function simularQuitacao(
  dividasIniciais: Divida[],
  valorExtraMensal: number,
  metodo: 'bola-de-neve' | 'avalanche'
): ResultadoSimulacao {
  let dividas = dividasIniciais.map((d) => ({ ...d, saldo: d.valorTotal }));
  const ordenar = () =>
    dividas.sort((a, b) =>
      metodo === 'bola-de-neve' ? a.saldo - b.saldo : b.taxaJurosMensal - a.taxaJurosMensal
    );

  let mes = 0;
  let totalJuros = 0;
  const ordemQuitacao: string[] = [];
  const maxMeses = 600; // trava de segurança

  while (dividas.some((d) => d.saldo > 0) && mes < maxMeses) {
    mes += 1;
    ordenar();
    let extraDisponivel = valorExtraMensal;

    for (const d of dividas) {
      if (d.saldo <= 0) continue;
      const juros = d.saldo * (d.taxaJurosMensal / 100);
      totalJuros += juros;
      d.saldo += juros;
      const pagamento = Math.min(d.valorParcela, d.saldo);
      d.saldo -= pagamento;

      if (d.saldo > 0 && extraDisponivel > 0) {
        const pagamentoExtra = Math.min(extraDisponivel, d.saldo);
        d.saldo -= pagamentoExtra;
        extraDisponivel -= pagamentoExtra;
      }

      if (d.saldo <= 0 && !ordemQuitacao.includes(d.descricao)) {
        ordemQuitacao.push(d.descricao);
      }
    }
  }

  return { meses: mes, totalJurosPago: totalJuros, ordemQuitacao };
}

export function rotuloSituacao(situacao: SituacaoFinanceira): string {
  return { saudavel: 'Saudável', atencao: 'Atenção', critica: 'Crítica' }[situacao];
}
