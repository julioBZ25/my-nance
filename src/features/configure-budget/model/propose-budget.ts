import type { Cat } from '../../../entities/finance';

type ProposalStatus = 'generated' | 'insufficient';
type Template = {
  id: string;
  name: string;
  icon: number;
  weight: number;
  aliases: string[];
};
const needs: Template[] = [
  {
    id: 'food',
    name: 'Alimentación',
    icon: 0,
    weight: 60,
    aliases: ['alimentacion', 'comida', 'alimentos'],
  },
  {
    id: 'transport',
    name: 'Transporte',
    icon: 1,
    weight: 25,
    aliases: ['transporte', 'movilidad'],
  },
  { id: 'health', name: 'Salud', icon: 4, weight: 15, aliases: ['salud'] },
];
const wants: Template[] = [
  {
    id: 'leisure',
    name: 'Ocio',
    icon: 2,
    weight: 60,
    aliases: ['ocio', 'entretenimiento'],
  },
  {
    id: 'personal',
    name: 'Gastos personales',
    icon: 3,
    weight: 40,
    aliases: ['gastos personales', 'compras personales'],
  },
];
const normalize = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
const matches = (category: Cat, template: Template) =>
  category.id === template.id ||
  template.aliases.includes(normalize(category.name));
const belongsToNeeds = (category: Cat) =>
  needs.some((template) => matches(category, template));
function complete(
  categories: Cat[],
  templates: Template[],
  usedIds: Set<string>,
): Cat[] {
  const result = [...categories];
  for (const template of templates) {
    if (result.some((category) => matches(category, template))) continue;
    let id = template.id;
    while (usedIds.has(id)) id += '-proposal';
    usedIds.add(id);
    result.push({
      id,
      name: template.name,
      kind: 'variable',
      budget: 0,
      icon: template.icon,
    });
  }
  return result;
}
function distribute(
  categories: Cat[],
  pool: number,
  templates: Template[] = [],
): Cat[] {
  const weights = categories.map((category) =>
    category.budget > 0
      ? category.budget
      : (templates.find((template) => matches(category, template))?.weight ??
        1),
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const shares = weights.map((weight) => (pool * weight) / total);
  const amounts = shares.map(Math.floor);
  const order = shares
    .map((share, index) => ({ index, remainder: share - amounts[index] }))
    .sort((a, b) => b.remainder - a.remainder);
  const remainder = pool - amounts.reduce((sum, amount) => sum + amount, 0);
  for (let i = 0; i < remainder; i++) amounts[order[i].index]++;
  return categories.map((category, index) => ({
    ...category,
    budget: amounts[index] / 100,
  }));
}
export function proposeBudget(
  draft: Cat[],
  income: number,
): { categories: Cat[]; status: ProposalStatus } {
  const fixed = draft.filter((category) => category.kind === 'fixed');
  const net = Math.round(income * 100);
  const fixedTotal = fixed.reduce(
    (sum, category) => sum + Math.round(category.budget * 100),
    0,
  );
  if (!Number.isSafeInteger(net) || net <= 0 || fixedTotal >= net)
    return { categories: structuredClone(draft), status: 'insufficient' };
  const remaining = net - fixedTotal;
  // Regla de la app: del restante tras los fijos, 50% a necesidades variables, 30% a deseos y 20% a ahorro.
  const savingPool = Math.round(remaining * 0.2);
  const needPool = Math.round(remaining * 0.5);
  const wantPool = remaining - savingPool - needPool;
  const usedIds = new Set(draft.map((category) => category.id));
  const variables = complete(
    draft.filter((category) => category.kind === 'variable'),
    [...needs, ...wants],
    usedIds,
  );
  const savings = draft.filter((category) => category.kind === 'saving');
  if (!savings.length) {
    let id = 'saving';
    while (usedIds.has(id)) id += '-proposal';
    savings.push({ id, name: 'Ahorro', budget: 0, kind: 'saving', icon: 5 });
  }
  return {
    categories: [
      ...fixed,
      ...distribute(variables.filter(belongsToNeeds), needPool, needs),
      ...distribute(
        variables.filter((category) => !belongsToNeeds(category)),
        wantPool,
        wants,
      ),
      ...distribute(savings, savingPool),
    ],
    status: 'generated',
  };
}
