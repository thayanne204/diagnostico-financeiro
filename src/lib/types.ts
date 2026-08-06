export type Periodicidade = 'mensal' | 'semanal' | 'anual' | 'eventual';

export interface Identificacao {
  nome: string;
  email: string;
  idade: string;
  dependentes: number;
  profissao: string;
}

export interface Renda {
  id: string;
  descricao: string;
  tipo: 'fixa' | 'variavel';
  valor: number;
  periodicidade: Periodicidade;
}

export interface Despesa {
  id: string;
  descricao: string;
  categoria: string;
  tipo: 'fixa' | 'variavel';
  valor: number;
  periodicidade: Periodicidade;
  vencimento?: string;
}

export interface Divida {
  id: string;
  descricao: string;
  valorTotal: number;
  valorParcela: number;
  parcelasRestantes: number;
  taxaJurosMensal: number;
  emAtraso: boolean;
}

export interface Patrimonio {
  id: string;
  descricao: string;
  tipo: 'bem' | 'investimento' | 'reserva';
  valor: number;
}

export interface Meta {
  id: string;
  descricao: string;
  valorAlvo: number;
  valorAtual: number;
  prazoMeses: number;
}

export interface FinanceState {
  identificacao: Identificacao;
  rendas: Renda[];
  despesas: Despesa[];
  dividas: Divida[];
  patrimonios: Patrimonio[];
  metas: Meta[];
}

export type SituacaoFinanceira = 'saudavel' | 'atencao' | 'critica';

export interface Diagnostico {
  receitaTotal: number;
  despesaTotal: number;
  saldoMensal: number;
  parcelasDividasTotal: number;
  comprometimentoRenda: number;
  capacidadePagamento: number;
  patrimonioLiquido: number;
  temDividaAtraso: boolean;
  situacao: SituacaoFinanceira;
  recomendacoes: string[];
}
