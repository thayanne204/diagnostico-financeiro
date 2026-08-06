import type { SituacaoFinanceira } from '../lib/types';
import { rotuloSituacao } from '../lib/calculations';

const CORES: Record<SituacaoFinanceira, string> = {
  saudavel: 'var(--color-saudavel)',
  atencao: 'var(--color-atencao)',
  critica: 'var(--color-critica)',
};

export default function Termometro({
  comprometimento,
  situacao,
}: {
  comprometimento: number;
  situacao: SituacaoFinanceira;
}) {
  const pct = Math.max(0, Math.min(comprometimento, 100));
  const tuboAltura = 220;
  const nivel = (pct / 100) * tuboAltura;
  const cor = CORES[situacao];

  return (
    <div className="flex items-center gap-6">
      <svg width="72" height="300" viewBox="0 0 72 300" role="img" aria-label={`Comprometimento da renda: ${pct.toFixed(0)}%`}>
        {/* Marcações de fundo (zonas) */}
        <rect x="26" y="20" width="20" height="220" rx="10" fill="var(--color-line)" opacity="0.4" />
        {/* zona crítica (topo) */}
        <rect x="26" y="20" width="20" height="66" fill="var(--color-critica-light)" />
        {/* zona atenção (meio) */}
        <rect x="26" y="86" width="20" height="44" fill="var(--color-atencao-light)" />
        {/* zona saudável (base) */}
        <rect x="26" y="130" width="20" height="110" fill="var(--color-saudavel-light)" />

        {/* Mercúrio */}
        <rect
          x="28"
          y={240 - nivel}
          width="16"
          height={nivel}
          rx="8"
          fill={cor}
          style={{ transition: 'height 0.6s ease, y 0.6s ease' }}
        />

        {/* Bulbo */}
        <circle cx="36" cy="264" r="24" fill={cor} />
        <circle cx="36" cy="264" r="24" fill="none" stroke="var(--color-paper-raised)" strokeWidth="3" />

        {/* Escala */}
        <text x="52" y="26" className="font-mono-num" fontSize="9" fill="var(--color-ink-soft)">100%</text>
        <text x="52" y="90" className="font-mono-num" fontSize="9" fill="var(--color-ink-soft)">50%</text>
        <text x="52" y="134" className="font-mono-num" fontSize="9" fill="var(--color-ink-soft)">30%</text>
        <text x="52" y="244" className="font-mono-num" fontSize="9" fill="var(--color-ink-soft)">0%</text>
      </svg>

      <div>
        <p className="text-sm text-[var(--color-ink-soft)] mb-1">Comprometimento da renda</p>
        <p className="font-mono-num text-3xl font-semibold" style={{ color: cor }}>
          {pct.toFixed(1)}%
        </p>
        <p
          className="inline-block mt-3 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide"
          style={{ backgroundColor: `${cor}1A`, color: cor }}
        >
          {rotuloSituacao(situacao)}
        </p>
      </div>
    </div>
  );
}
