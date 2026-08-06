# Sistema de Diagnóstico e Planejamento Financeiro (MVP)

Aplicação web (otimizada para iPad/tablet) que guia o usuário por um fluxo de
cadastro financeiro e gera um diagnóstico automático com classificação,
indicadores, gráficos, simulador de dívidas e exportação em PDF/Excel.

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (geralmente http://localhost:5173).

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## O que já funciona (100% no front-end, sem backend)

- Fluxo completo: Identificação → Renda → Despesas → Dívidas → Patrimônio →
  Metas → Diagnóstico → Relatório.
- Normalização de periodicidade (mensal/semanal/anual/eventual) para base mensal.
- Cálculos: Receita Total, Despesa Total, Saldo, Comprometimento da renda,
  Patrimônio Líquido, Capacidade de poupança.
- Classificação automática (Saudável / Atenção / Crítica) com regras
  explícitas em `src/lib/calculations.ts` — fácil de ajustar os limiares.
- Motor de recomendações baseado em regras (não caixa-preta), também em
  `calculations.ts`.
- Simulador de quitação de dívidas com métodos bola-de-neve e avalanche.
- Gráficos (despesas por categoria, receita x despesa x saldo).
- Exportação real de PDF (jsPDF) e Excel (ExcelJS), geradas no navegador.
- Persistência local dos dados (localStorage) — os dados não se perdem ao
  recarregar a página.

## O que ainda depende de backend (próximos passos do roadmap)

- **Envio automático de e-mail**: hoje o botão "Enviar por e-mail" abre o
  cliente de e-mail do usuário com o resumo pronto (`mailto:`). O envio
  automático de fato (com PDF/Excel anexados) precisa de um backend
  Node.js + Express + Nodemailer, como já previsto na especificação original.
- **Persistência multiusuário / histórico**: hoje os dados ficam só no
  navegador do usuário (localStorage). Para login, histórico entre sessões e
  comparação mês a mês, é necessário integrar o Supabase (estrutura de
  tabelas: Usuários, Receitas, Despesas, Dívidas, Patrimônio, Metas — igual à
  especificação).
- **Autenticação e LGPD**: consentimento, política de privacidade, exclusão
  de dados pelo usuário — depende do backend/Supabase também.

## Estrutura do projeto

```
src/
  lib/
    types.ts          — modelos de dados
    calculations.ts   — cálculos, classificação e recomendações (lógica pura, testável)
    export.ts          — geração de PDF e Excel
  state/
    FinanceContext.tsx — estado global + persistência em localStorage
  components/          — componentes reutilizáveis (campos, cards, termômetro)
  pages/                — uma página por etapa do fluxo
```

## Ajustando os limiares de classificação

Os limites de comprometimento de renda (30% / 50%) e saldo (10% da receita)
estão no topo de `src/lib/calculations.ts`, nas constantes
`LIMIAR_COMPROMETIMENTO_ATENCAO`, `LIMIAR_COMPROMETIMENTO_CRITICO` e
`LIMIAR_SALDO_ATENCAO_PCT`. Vale validar esses números com seu orientador
antes da entrega final.
