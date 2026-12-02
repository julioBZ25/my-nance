import { CategoryIcon as Icon, categoryIcons } from '../../../shared/ui/icon';
import {
  type Cat,
  type Tx,
  isIncome,
  isCredit,
} from '../../../entities/finance';
import { money } from '../../../shared/lib';
type CategoryRendererProps = {
  spent: (id: string) => number;
  openCategoryMovements: (id: string) => void;
};
type TransactionRendererProps = {
  cats: Cat[];
  begin: (category?: string, transaction?: Tx) => void;
};
export function createCategoryRenderer({
  spent,
  openCategoryMovements,
}: CategoryRendererProps) {
  function row(c: Cat) {
    const actual = spent(c.id),
      pct = c.budget ? (actual / c.budget) * 100 : actual ? 101 : 0;
    const tone =
      c.kind === 'saving'
        ? 'purple'
        : pct > 100
          ? 'red'
          : pct >= 75
            ? 'amber'
            : 'green';
    return (
      <button
        className="category-row"
        key={c.id}
        onClick={() => {
          openCategoryMovements(c.id);
        }}
      >
        <span className={'cat-icon ' + tone}>
          <Icon n={c.icon} />
        </span>
        <span className="cat-main">
          <span className="cat-title">
            {c.name}
            <b>{Math.round(pct)}%</b>
          </span>
          <span className="cat-meta">
            {c.kind === 'saving'
              ? 'Ahorrado'
              : c.kind === 'fixed'
                ? 'Pagado'
                : 'Gastado'}
            : {money(actual)} · {c.kind === 'saving' ? 'Meta' : 'Presupuesto'}:{' '}
            {money(c.budget)}
          </span>
          <span className="cat-meta">
            {actual > c.budget ? 'Excedido' : 'Restante'}:{' '}
            {money(Math.abs(Math.round((c.budget - actual) * 100) / 100))}
          </span>
          <span className="track">
            <span
              className={tone}
              style={{ width: Math.min(100, pct) + '%' }}
            />
          </span>
        </span>
      </button>
    );
  }
  return row;
}
export function createTransactionRenderer({
  cats,
  begin,
}: TransactionRendererProps) {
  function transaction(t: Tx) {
    return (
      <button
        className="transaction"
        key={t.id}
        onClick={() => begin(t.category, t)}
      >
        <span
          className={
            'cat-icon ' +
            (isIncome(t)
              ? 'green'
              : t.category === 'saving'
                ? 'purple'
                : t.category === 'food'
                  ? 'amber'
                  : 'neutral')
          }
        >
          <Icon
            n={
              isIncome(t)
                ? categoryIcons.income
                : t.kind === 'withdrawal'
                  ? categoryIcons.saving
                  : cats.find((c) => c.id === t.category)?.icon
            }
          />
        </span>
        <span>
          <strong>{t.description}</strong>
          <small>
            {t.kind === 'withdrawal'
              ? 'Recuperación de ahorro'
              : t.kind === 'saving'
                ? 'Aporte de ahorro'
                : isIncome(t)
                  ? 'Ingreso adicional'
                  : cats.find((c) => c.id === t.category)?.name ||
                    'Categoría archivada'}
          </small>
        </span>
        <b className={isCredit(t) ? 'income-positive' : ''}>
          {isCredit(t) ? '+ ' : ''}
          {money(t.amount)}
        </b>
      </button>
    );
  }
  return transaction;
}
