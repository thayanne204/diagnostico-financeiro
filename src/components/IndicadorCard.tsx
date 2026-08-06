export default function IndicadorCard({
  label,
  valor,
  destaque,
}: {
  label: string;
  valor: string;
  destaque?: 'positivo' | 'negativo' | 'neutro';
}) {
  const cor =
    destaque === 'positivo'
      ? 'var(--color-saudavel)'
      : destaque === 'negativo'
        ? 'var(--color-critica)'
        : 'var(--color-ink)';

  return (
    <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-4">
      <p className="text-xs text-[var(--color-ink-soft)] mb-1.5">{label}</p>
      <p className="font-mono-num text-xl font-semibold" style={{ color: cor }}>
        {valor}
      </p>
    </div>
  );
}
