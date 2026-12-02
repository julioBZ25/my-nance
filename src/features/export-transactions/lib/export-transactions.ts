import { type Store, isIncome } from '../../../entities/finance';

const formulaStart = /^[=+\-@\t\r]/;

function cell(value: string) {
  const safe = formulaStart.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function buildTransactionsCsv(data: Store) {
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
  return '﻿' + lines.map((line) => line.map(cell).join(',')).join('\r\n');
}

export function exportTransactions(data: Store) {
  const url = URL.createObjectURL(
    new Blob([buildTransactionsCsv(data)], { type: 'text/csv;charset=utf-8;' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'my-nance-movimientos.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
