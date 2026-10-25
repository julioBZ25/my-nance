import { type Store, isIncome } from '../../../entities/finance';
export function exportTransactions(data: Store) {
  const lines = [
    ['Fecha', 'Tipo', 'Categoría', 'Descripción', 'Importe'],
    ...data.tx.map((t) => [
      t.date,
      t.kind === 'withdrawal'
        ? 'Recuperación de ahorro'
        : t.kind === 'saving'
          ? 'Aporte de ahorro'
          : isIncome(t)
            ? 'Ingreso adicional'
            : 'Gasto o ahorro',
      t.kind === 'withdrawal'
        ? 'Ahorro'
        : isIncome(t)
          ? 'Ingresos adicionales'
          : Object.values(data.months)
              .flatMap((m) => m.cats)
              .find((c) => c.id === t.category)?.name || t.category,
      t.description,
      String(t.amount),
    ]),
  ];
  const csv =
    '\uFEFF' +
    lines
      .map((l) => l.map((x) => '"' + x.replaceAll('"', '""') + '"').join(','))
      .join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
  );
  a.download = 'my-nance-movimientos.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}
