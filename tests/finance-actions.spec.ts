import { expect, test, type Page } from '@playwright/test';
import { type Store, monthTotals, savedBalance } from '../src/entities/finance';
import {
  buildTransaction,
  removeTransaction,
} from '../src/features/manage-transaction';
import {
  createBudgetCategory,
  previewBudget,
  validateBudget,
} from '../src/features/configure-budget';

function savingsFixture(): Store {
  return {
    months: {
      '2026-10': {
        income: 3000,
        cats: [
          {
            id: 'saving',
            name: 'Ahorro',
            budget: 100,
            kind: 'saving',
            icon: 5,
          },
        ],
      },
    },
    tx: [
      {
        id: 'contribution',
        kind: 'saving',
        category: 'saving',
        date: '2026-10-25',
        description: 'Aporte protegido',
        amount: 100,
      },
      {
        id: 'recovery',
        kind: 'withdrawal',
        category: 'saving',
        date: '2026-10-25',
        description: 'Recuperación',
        amount: 40,
      },
    ],
  };
}

test('editing and deleting contributions enforce the same recovery constraint without mutating the store', () => {
  const data = savingsFixture();
  const original = structuredClone(data);
  expect(removeTransaction(data, 'contribution')).toHaveProperty('error');
  expect(
    buildTransaction(data, '2026-10', {
      amount: '20',
      date: '2026-10-25',
      category: 'saving',
      description: 'Aporte protegido',
      editId: 'contribution',
    }),
  ).toHaveProperty('error');
  const removed = removeTransaction(data, 'recovery');
  expect('transactions' in removed).toBe(true);
  if ('transactions' in removed) {
    expect(
      savedBalance({ ...data, tx: removed.transactions }, '2026-10-25'),
    ).toBe(100);
    expect(
      removeTransaction({ ...data, tx: removed.transactions }, 'contribution'),
    ).toEqual({ transactions: [] });
  }
  expect(data).toEqual(original);
});

test('category creation validates fields and produces a normalized budget category', () => {
  expect(createBudgetCategory('  ', '150', 'variable')).toHaveProperty('error');
  expect(createBudgetCategory('Transporte', '-1', 'variable')).toHaveProperty(
    'error',
  );
  expect(
    createBudgetCategory('Transporte', 'Infinity', 'variable'),
  ).toHaveProperty('error');
  const result = createBudgetCategory('  Transporte  ', '150.125', 'variable');
  expect('category' in result).toBe(true);
  if ('category' in result)
    expect(result.category).toMatchObject({
      name: 'Transporte',
      budget: 150.13,
      kind: 'variable',
    });
});

test('budget preview keeps dated cash independent from already recorded transactions', () => {
  const data = savingsFixture();
  const original = structuredClone(data);
  const projected = previewBudget(data, '2026-10', {
    mode: 'balance',
    income: '5000',
    draft: data.months['2026-10'].cats,
    fresh: false,
    rebase: true,
    balanceDate: '2026-10-25',
  });
  expect(monthTotals(projected, '2026-10').balance).toBe(5000);
  expect(data).toEqual(original);
  expect(projected.tx).toEqual(data.tx);
});

test('budget validation accepts an unfunded plan but rejects invalid dates', () => {
  const values = {
    mode: 'balance' as const,
    income: '0',
    draft: savingsFixture().months['2026-10'].cats,
    fresh: false,
    rebase: true,
    balanceDate: '2026-10-25',
  };
  expect(validateBudget(values, '2026-10', 0)).toBeNull();
  expect(
    validateBudget({ ...values, balanceDate: '2026-11-01' }, '2026-10', 0),
  ).toContain('mes seleccionado');
});

async function load(page: Page, data: Store) {
  await page.clock.install({ time: new Date('2026-10-25T17:00:00Z') });
  await page.goto('/');
  await page.evaluate(
    (d) => localStorage.setItem('mynance-demo-v1', JSON.stringify(d)),
    data,
  );
  await page.reload();
}

test('deletion screen delegates savings validation and editing can recover from the error', async ({
  page,
}) => {
  await load(page, savingsFixture());
  await page.getByRole('button', { name: 'Movimientos', exact: true }).click();
  await page.getByRole('button', { name: /Aporte protegido/ }).click();
  await page
    .getByRole('button', { name: 'Eliminar movimiento', exact: true })
    .click();
  await page.getByRole('button', { name: 'Sí, eliminar' }).click();
  await expect(page.getByRole('alert')).toContainText(
    'No puedes eliminar un aporte que ya recuperaste',
  );
  await page.getByRole('button', { name: 'Conservar movimiento' }).click();
  await page.getByLabel('Importe', { exact: true }).fill('120');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(data.tx).toHaveLength(2);
  expect(savedBalance(data, '2026-10-25')).toBe(80);
});

test('budget category actions survive review and persistence', async ({
  page,
}) => {
  await load(page, {
    months: { '2026-10': { income: 3000, cats: [] } },
    tx: [],
    personal: true,
  });
  await page.getByRole('button', { name: 'Presupuesto', exact: true }).click();
  await page.getByRole('button', { name: 'Editar distribución' }).click();
  await page.getByLabel('Nuevo concepto', { exact: true }).fill('Transporte');
  await page.getByLabel('Monto (S/)', { exact: true }).fill('150');
  await page.getByRole('button', { name: 'Agregar concepto' }).click();
  await expect(page.getByLabel('Presupuesto de Transporte')).toHaveValue('150');
  await page.getByRole('button', { name: 'Revisar presupuesto' }).click();
  await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
  await page.reload();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(data.months['2026-10'].cats).toHaveLength(1);
  expect(data.months['2026-10'].cats[0]).toMatchObject({
    name: 'Transporte',
    budget: 150,
    kind: 'variable',
  });
});

test('fixed-payment action fills the transaction without reducing available twice', async ({
  page,
}) => {
  await load(page, {
    months: {
      '2026-10': {
        income: 3000,
        cats: [
          {
            id: 'rent',
            name: 'Alquiler',
            kind: 'fixed',
            budget: 1500,
            icon: 0,
          },
        ],
      },
    },
    tx: [],
  });
  await expect(page.locator('.balance-number')).toHaveText('S/ 1,500');
  await page.getByRole('button', { name: /^Pagos pendientes/ }).click();
  await page.getByRole('button', { name: /^Pagar/ }).click();
  await expect(page.getByLabel('Importe', { exact: true })).toHaveValue('1500');
  await expect(page.getByLabel('Descripción (opcional)')).toHaveValue(
    'Pago mensual',
  );
  await page
    .getByRole('button', { name: 'Guardar movimiento', exact: true })
    .click();
  await expect(page.locator('.balance-number')).toHaveText('S/ 1,500');
});
