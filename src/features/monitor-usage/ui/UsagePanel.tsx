import { useEffect, useState } from 'react';
import type { SupabaseClient } from '../../../shared/api/supabase';
import { usageLevel, validateUsage, type FinanceUsage } from '../model/usage';
export function UsagePanel({
  client,
  refreshKey,
}: {
  client: SupabaseClient;
  refreshKey: number;
}) {
  const [usage, setUsage] = useState<FinanceUsage | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function refresh() {
    setBusy(true);
    setError('');
    try {
      const result = await client.rpc('get_finance_usage');
      if (result.error) throw result.error;
      validateUsage(result.data);
      setUsage(result.data);
    } catch {
      setError(
        'No pudimos consultar el consumo. Reintenta antes de seguir probando.',
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void refresh();
  }, [client, refreshKey]);
  const metrics = usage
    ? ([
        [
          'Guardados de tu cuenta este mes',
          usage.user_writes,
          usage.user_limit,
        ],
        [
          'Guardados de tu cuenta hoy (UTC)',
          usage.daily_writes,
          usage.daily_limit,
        ],
        ['Guardados de dev este mes', usage.total_writes, usage.total_limit],
        ['Tamaño de tus datos (bytes)', usage.state_bytes, usage.state_limit],
        [
          'Base de datos, referencia Free (bytes)',
          usage.database_bytes,
          usage.database_reference,
        ],
      ] as const)
    : [];
  const highest = Math.max(
    0,
    ...metrics.map(([, used, limit]) => usageLevel(used, limit).percent),
  );
  return (
    <section className="usage-panel">
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        Uso de dev{highest >= 70 ? ` · aviso ${highest}%` : ''}
      </button>
      {highest >= 70 && (
        <p role="alert">
          {highest >= 95
            ? 'Consumo crítico.'
            : highest >= 85
              ? 'Consumo alto.'
              : 'Te acercas a un límite.'}{' '}
          Revisa el consumo antes de continuar.
        </p>
      )}
      {open && (
        <div>
          <p>
            Los guardados tienen topes en el servidor. Avisos al 70%, 85% y 95%.
            Al 100% se detienen nuevas escrituras.
          </p>
          {metrics.map(([label, used, limit]) => (
            <p key={label}>
              {label}: {used.toLocaleString('es-PE')} /{' '}
              {limit.toLocaleString('es-PE')} ({usageLevel(used, limit).percent}
              %)
            </p>
          ))}
          <p>
            La referencia de base de datos es estimada. No mide transferencia,
            usuarios activos ni facturación. Revisa también el panel de
            Supabase. El plan confirmado durante la configuración es Free; esta
            pantalla no consulta tu suscripción.
          </p>
          <button disabled={busy} onClick={() => void refresh()}>
            {busy ? 'Consultando…' : 'Actualizar consumo'}
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
