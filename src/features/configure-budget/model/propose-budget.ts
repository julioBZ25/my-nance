import type { Cat } from '../../../entities/finance';
export function proposeBudget(
  draft: Cat[],
  income: number,
): { categories: Cat[]; viable: boolean } {
  // 50/30/20: necesidades, deseos y ahorro. Si los fijos no encajan, reserva el 15% del restante y distribuye el resto 75/25.
  const fixed = draft.filter((c) => c.kind === 'fixed'),
    net = income,
    wants = ['netflix', 'spotify', 'icloud', 'office'];
  const needFixed = fixed
      .filter((c) => !wants.includes(c.id))
      .reduce((s, c) => s + c.budget, 0),
    wantFixed = fixed
      .filter((c) => wants.includes(c.id))
      .reduce((s, c) => s + c.budget, 0);
  const viable = needFixed <= net * 0.5 && wantFixed <= net * 0.3;
  const remaining = Math.max(0, net - needFixed - wantFixed),
    target = Math.round((viable ? net * 0.2 : remaining * 0.15) * 100) / 100;
  const vars = draft.filter((c) => c.kind === 'variable');
  const groups = [
    vars.filter((c) => ['food', 'transport', 'health'].includes(c.id)),
    vars.filter((c) => !['food', 'transport', 'health'].includes(c.id)),
  ];
  const pools = viable
    ? [net * 0.5 - needFixed, net * 0.3 - wantFixed]
    : [(remaining - target) * 0.75, (remaining - target) * 0.25];
  const proposed = groups.flatMap((group, g) => {
    const total = group.reduce((s, c) => s + c.budget, 0);
    let used = 0;
    return group.map((c, i) => {
      const n =
        i === group.length - 1
          ? Math.round((pools[g] - used) * 100) / 100
          : Math.round(
              pools[g] * (total ? c.budget / total : 1 / group.length) * 100,
            ) / 100;
      used += n;
      return { ...c, budget: n };
    });
  });
  return {
    categories: [
      ...fixed,
      ...proposed,
      { id: 'saving', name: 'Ahorro', budget: target, kind: 'saving', icon: 5 },
    ],
    viable,
  };
}
