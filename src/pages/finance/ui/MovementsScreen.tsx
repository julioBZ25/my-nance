import { ReaderIcon, PlusIcon, DownloadIcon } from '@radix-ui/react-icons';
import { isCredit } from '../../../entities/finance';
import { money } from '../../../shared/lib';
import type { MovementsScreenProps } from '../model/screen-contracts';
import { createTransactionRenderer } from './createFinanceRenderers';
export function MovementsScreen(props: MovementsScreenProps) {
  const { filter, cats, tx, setFilter, begin, exportCSV } = props;
  const transaction = createTransactionRenderer(props);

  return (
    <>
      <div className="page-heading">
        <h1>Tus movimientos</h1>
        <p>Cada registro cuenta tu mes.</p>
      </div>
      <div className="filter-row">
        <select
          aria-label="Filtrar por categoría"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">Todas las categorías</option>
          <option value="income">Ingresos adicionales</option>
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
      <button
        className="primary"
        onClick={() => begin(filter === 'all' ? 'food' : filter)}
      >
        <PlusIcon />
        Registrar movimiento
      </button>
      {[
        ...new Set(
          tx
            .filter((t) => filter === 'all' || t.category === filter)
            .map((t) => t.date),
        ),
      ]
        .sort()
        .reverse()
        .map((d) => (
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
                  tx
                    .filter(
                      (t) =>
                        t.date === d &&
                        (filter === 'all' || t.category === filter),
                    )
                    .reduce(
                      (s, t) => s + (isCredit(t) ? t.amount : -t.amount),
                      0,
                    ),
                )}
              </span>
            </div>
            {tx
              .filter(
                (t) =>
                  t.date === d && (filter === 'all' || t.category === filter),
              )
              .map(transaction)}
          </section>
        ))}
      {!tx.filter((t) => filter === 'all' || t.category === filter).length && (
        <div className="empty">
          <ReaderIcon />
          <h2>Tu historia empieza aquí.</h2>
          <p>Registra tu primer movimiento de este mes.</p>
        </div>
      )}
    </>
  );
}
