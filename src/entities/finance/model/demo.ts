import type { Cat, Store } from './types';
export const base: Cat[] = [
  ['home', 'Departamento', 1300, 0],
  ['internet', 'Internet', 107, 3],
  ['phone', 'Celulares', 105, 3],
  ['power', 'Luz', 100, 3],
  ['gas', 'Gas', 20, 3],
  ['netflix', 'Netflix', 29, 2],
  ['icloud', 'iCloud', 8, 3],
  ['spotify', 'Spotify', 11, 2],
  ['onco', 'Oncosalud madre', 162.5, 4],
  ['office', 'Microsoft Office', 31, 3],
].map(([id, name, budget, icon]) => ({
  id: String(id),
  name: String(name),
  budget: Number(budget),
  icon: Number(icon),
  kind: 'fixed',
}));
base.push(
  { id: 'food', name: 'Alimentación', budget: 400, kind: 'variable', icon: 0 },
  {
    id: 'transport',
    name: 'Transporte',
    budget: 150,
    kind: 'variable',
    icon: 1,
  },
  {
    id: 'health',
    name: 'Salud y cuidado personal',
    budget: 150,
    kind: 'variable',
    icon: 4,
  },
  { id: 'fun', name: 'Salidas', budget: 150, kind: 'variable', icon: 2 },
  { id: 'saving', name: 'Ahorro', budget: 150, kind: 'saving', icon: 5 },
  {
    id: 'other',
    name: 'Otros gastos',
    budget: 133.36,
    kind: 'variable',
    icon: 3,
  },
);
export const seed = (): Store => ({
  months: { '2026-10': { income: 3006.86, cats: base } },
  tx: [
    ...base
      .filter(
        (c) => c.kind === 'fixed' && !['internet', 'power'].includes(c.id),
      )
      .map((c) => ({
        id: 'paid-' + c.id,
        date: '2026-10-02',
        category: c.id,
        description: 'Pago mensual',
        amount: c.budget,
      })),
    {
      id: 'f1',
      date: '2026-10-20',
      category: 'food',
      description: 'Compras de la semana',
      amount: 265,
    },
    {
      id: 'f2',
      date: '2026-10-25',
      category: 'food',
      description: 'Desayuno',
      amount: 15,
    },
    {
      id: 'f3',
      date: '2026-10-25',
      category: 'food',
      description: 'Compras para la cena',
      amount: 20,
    },
    {
      id: 't1',
      date: '2026-10-23',
      category: 'transport',
      description: 'Movilidad de la semana',
      amount: 60,
    },
    {
      id: 's1',
      date: '2026-10-24',
      category: 'fun',
      description: 'Salida del fin de semana',
      amount: 165,
    },
    {
      id: 'a1',
      date: '2026-10-15',
      category: 'saving',
      description: 'Aporte del mes',
      amount: 140,
    },
  ],
});
