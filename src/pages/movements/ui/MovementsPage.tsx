import { useState } from 'react';
import { ReaderIcon, PlusIcon, DownloadIcon } from '@radix-ui/react-icons';
import { isCredit } from '../../../entities/finance';
import { money } from '../../../shared/lib';
import { KeyboardInput } from '../../../shared/ui/mobile';
import type { MovementsPageProps } from '../model/props';
import { matchesMovement } from '../model/filter';
import { createTransactionRenderer } from '../../../widgets/finance-workspace';
export function MovementsPage(props: MovementsPageProps) {
  const { filter, cats, tx, setFilter, begin, exportCSV } = props;
  const [query, setQuery] = useState('');
  const transaction = createTransactionRenderer(props);
  const visible = tx.filter((t) => matchesMovement(t, filter, query));
  const days = [...new Set(visible.map((t) => t.date))].sort().reverse();

  return (
    <>
      <div className="page-heading">
        <h1>Tus movimientos</h1>
        <p>Cada registro cuenta tu mes.</p>
      </div>
      <div className="filter-row">
        <select
          aria-label="Filtrar movimientos"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">Todos los movimientos</option>
          <option value="type:expense">Gastos</option>
          <option value="income">Ingresos adicionales</option>
          <option value="type:saving">Aportes de ahorro</option>
          <option value="type:withdrawal">Recuperaciones de ahorro</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          aria-label="Exportar CSV"
          className="account"
          onClick={exportCSV}
        >
          <DownloadIcon />
        </button>
      </div>
      <label className="field">
        Buscar
        <KeyboardInput
          type="search"
          placeholder="Descripción"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <button
        className="primary"
        onClick={() =>
          begin(
            filter === 'all' || filter.startsWith('type:') ? undefined : filter,
          )
        }
      >
        <PlusIcon />
        Registrar movimiento
      </button>
      {days.map((d) => {
        const items = visible.filter((t) => t.date === d);
        return (
          <section className="daily-group" key={d}>
            <div className="section-heading">
              <h3>
                {new Date(d + 'T12:00:00').toLocaleDateString('es-PE', {
                  day: 'numeric',
                  month: 'long',
                })}
              </h3>
              <span>
                {money(
                  items.reduce(
                    (s, t) => s + (isCredit(t) ? t.amount : -t.amount),
                    0,
                  ),
                )}
              </span>
            </div>
            {items.map(transaction)}
          </section>
        );
      })}
      {!visible.length && (
        <div className="empty">
          <ReaderIcon />
          <h2>
            {query || filter !== 'all'
              ? 'No hay movimientos con estos filtros.'
              : 'Tu historia empieza aquí.'}
          </h2>
          <p>
            {query || filter !== 'all'
              ? 'Cambia el filtro o la búsqueda.'
              : 'Registra tu primer movimiento de este mes.'}
          </p>
        </div>
      )}
    </>
  );
}
