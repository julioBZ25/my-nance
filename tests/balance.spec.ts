import { test, expect, type Page } from '@playwright/test';
import {
  copyBudget,
  monthTotals,
  remainingBalance,
  type Store,
} from '../src/entities/finance';
const cats = [
  {
    id: 'home',
    name: 'Departamento',
    kind: 'fixed' as const,
    budget: 1500,
    icon: 0,
  },
  {
    id: 'food',
    name: 'Alimentación',
    kind: 'variable' as const,
    budget: 500,
    icon: 0,
  },
];
const fixture = (): Store => ({
  months: {
    '2026-10': { mode: 'balance', income: 0, openingBalance: 12000, cats },
  },
  tx: [
    {
      id: 'one',
      date: '2026-10-25',
      category: 'food',
      description: 'Compras',
      amount: 200,
    },
  ],
});
test('starting funds are counted once and additional income increases monthly and total funds', () => {
  const data = fixture();
  expect(monthTotals(data, '2026-10')).toMatchObject({
    additional: 0,
    pending: 1500,
    balance: 11800,
    available: 300,
  });
  data.tx.push({
    id: 'extra',
    date: '2026-10-25',
    category: 'income',
    description: 'Trabajo',
    kind: 'income',
    amount: 500,
  });
  expect(monthTotals(data, '2026-10')).toMatchObject({
    additional: 500,
    pending: 1500,
    balance: 12300,
    available: 800,
  });
  data.months['2026-11'] = copyBudget(data.months['2026-10']);
  expect(data.months['2026-11'].openingBalance).toBeUndefined();
  expect(data.months['2026-11'].income).toBe(0);
  expect(monthTotals(data, '2026-11')).toMatchObject({
    balance: 12300,
    available: 500,
  });
});
test('fixed payments consume the reserve without deducting available twice', () => {
  const data = fixture();
  data.tx.push({
    id: 'rent',
    date: '2026-10-25',
    category: 'home',
    description: 'Alquiler',
    amount: 1500,
  });
  expect(monthTotals(data, '2026-10')).toMatchObject({
    balance: 10300,
    pending: 0,
    available: 300,
  });
});
test('available is limited by actual funds and historical edits recalculate later months', () => {
  const data = fixture();
  data.months['2026-10'].openingBalance = 1800;
  expect(monthTotals(data, '2026-10').available).toBe(100);
  data.months['2026-11'] = copyBudget(data.months['2026-10']);
  data.tx[0].amount = 300;
  expect(remainingBalance(data, '2026-11')).toBe(1500);
  data.tx = [];
  expect(remainingBalance(data, '2026-11')).toBe(1800);
});
test('legacy salary data keeps its available balance and mode switches preserve history', () => {
  const data = fixture();
  data.months['2026-10'] = { income: 3000, cats };
  expect(monthTotals(data, '2026-10').available).toBe(1300);
  data.months['2026-11'] = {
    mode: 'balance',
    income: 0,
    openingBalance: 5000,
    cats,
  };
  expect(remainingBalance(data, '2026-11')).toBe(5000);
  data.months['2026-12'] = { mode: 'salary', income: 3000, cats };
  expect(remainingBalance(data, '2026-12')).toBe(8000);
  expect(remainingBalance(data, '2026-10')).toBe(2800);
});
async function openBlank(page: Page) {
  await page.clock.install({ time: new Date('2026-10-25T17:00:00Z') });
  await page.goto('/');
  await page.evaluate(() =>
    localStorage.setItem(
      'mynance-demo-v1',
      JSON.stringify({
        months: {
          '2026-10': {
            income: 3000,
            cats: [
              {
                id: 'home',
                name: 'Departamento',
                kind: 'fixed',
                budget: 1500,
                icon: 0,
              },
              {
                id: 'food',
                name: 'Alimentación',
                kind: 'variable',
                budget: 500,
                icon: 0,
              },
            ],
          },
        },
        tx: [],
      }),
    ),
  );
  await page.reload();
}
async function start(page: Page) {
  await page.getByRole('button', { name: 'Mi cuenta' }).click();
  await page.getByRole('button', { name: 'Configurar mi presupuesto' }).click();
}
test('approved setup persists starting balance, review, income and month rollover', async ({
  page,
}) => {
  await openBlank(page);
  await start(page);
  await page.getByRole('radio', { name: /No tengo un sueldo fijo/ }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page
    .getByLabel('Dinero disponible en esa fecha (S/)', { exact: true })
    .fill('12000');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Primero, tus compromisos.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Generar propuesta automática' }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Revisar presupuesto' }).click();
  await expect(
    page.getByRole('heading', { name: 'Todo empieza con un plan.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
  await expect(page.locator('.balance-number')).toHaveText('S/ 500');
  await expect(page.locator('.remaining-balance b')).toHaveText('S/ 12,000');
  await page
    .getByRole('button', { name: 'Registrar ingreso adicional' })
    .click();
  await page.getByLabel('Importe', { exact: true }).fill('500');
  await page
    .getByRole('button', { name: 'Guardar ingreso', exact: true })
    .click();
  await expect(page.locator('.balance-number')).toHaveText('S/ 1,000');
  await expect(page.locator('.remaining-balance b')).toHaveText('S/ 12,500');
  await page.reload();
  await expect(page.locator('.remaining-balance b')).toHaveText('S/ 12,500');
  await page.locator('button.month').click();
  await page.getByRole('button', { name: /noviembre de 2026/ }).click();
  await page
    .getByRole('button', { name: 'Copiar presupuesto anterior' })
    .click();
  await expect(page.locator('.remaining-balance b')).toHaveText('S/ 12,500');
  await expect(page.locator('.balance-number')).toHaveText('S/ 500');
  await page.getByRole('button', { name: 'Presupuesto', exact: true }).click();
  await page.getByRole('button', { name: 'Editar distribución' }).click();
  await page.getByLabel('Presupuesto de Alimentación').fill('600');
  await page.getByRole('button', { name: 'Revisar presupuesto' }).click();
  await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
  await expect(page.locator('.remaining-balance b')).toHaveText('S/ 12,500');
  await expect(page.locator('.balance-number')).toHaveText('S/ 600');
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(data.months['2026-11'].openingBalance).toBeUndefined();
  expect(data.months['2026-10'].cats[1].budget).toBe(500);
});
test('salary route permits an explicit deficit and shows the resulting available funds', async ({
  page,
}) => {
  await openBlank(page);
  await start(page);
  await page.getByRole('radio', { name: /Sí, tengo un sueldo fijo/ }).check();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page
    .getByLabel('Sueldo neto mensual (S/)', { exact: true })
    .fill('1000');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Revisar presupuesto' }).click();
  await expect(page.getByRole('status')).toContainText('Faltan S/ 1,000');
  await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
  await expect(page.locator('.balance-number')).toHaveText('S/ -500');
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(data.months['2026-10'].income).toBe(1000);
  expect(data.months['2026-10'].openingBalance).toBeUndefined();
});
