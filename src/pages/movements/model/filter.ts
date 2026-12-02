import type { Tx } from '../../../entities/finance';

export function matchesMovement(t: Tx, filter: string, query: string) {
  const byFilter =
    filter === 'all' ||
    (filter === 'type:expense' &&
      (t.kind === undefined || t.kind === 'expense')) ||
    (filter === 'type:saving' && t.kind === 'saving') ||
    (filter === 'type:withdrawal' && t.kind === 'withdrawal') ||
    t.category === filter;
  const text = query.trim().toLocaleLowerCase('es-PE');
  return (
    byFilter &&
    (!text || t.description.toLocaleLowerCase('es-PE').includes(text))
  );
}
