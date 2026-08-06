import PageShell from '../components/PageShell';
import { NumberField, TextField } from '../components/Field';
import { useFinance } from '../state/FinanceContext';

export default function Identificacao() {
  const { state, setState } = useFinance();
  const { identificacao } = state;

  function atualizar<K extends keyof typeof identificacao>(campo: K, valor: (typeof identificacao)[K]) {
    setState((s) => ({ ...s, identificacao: { ...s.identificacao, [campo]: valor } }));
  }

  return (
    <PageShell
      numero="01"
      titulo="Identificação"
      descricao="Vamos começar com alguns dados básicos para personalizar o seu diagnóstico."
    >
      <div className="grid sm:grid-cols-2 gap-5">
        <TextField
          label="Nome completo"
          value={identificacao.nome}
          onChange={(e) => atualizar('nome', e.target.value)}
          placeholder="Seu nome"
        />
        <TextField
          label="E-mail"
          type="email"
          value={identificacao.email}
          onChange={(e) => atualizar('email', e.target.value)}
          placeholder="voce@email.com"
          hint="Usaremos para enviar o relatório final"
        />
        <NumberField
          label="Idade"
          value={identificacao.idade}
          onChange={(e) => atualizar('idade', e.target.value)}
          placeholder="Ex.: 34"
        />
        <TextField
          label="Profissão"
          value={identificacao.profissao}
          onChange={(e) => atualizar('profissao', e.target.value)}
          placeholder="Sua ocupação"
        />
        <NumberField
          label="Número de dependentes"
          value={identificacao.dependentes}
          min={0}
          onChange={(e) => atualizar('dependentes', Number(e.target.value))}
        />
      </div>
    </PageShell>
  );
}
