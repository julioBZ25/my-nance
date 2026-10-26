import { expect, test, type Page } from '@playwright/test';
import {
  checkpoint,
  monthTotals,
  remainingBalance,
  savedBalance,
  copyBudget,
  type Store,
} from '../src/entities/finance';
const key = 'mynance-demo-v1';
const fixture = (): Store => ({
  months: {
    '2026-10': {
      income: 3000,
      cats: [
        {
          id: 'food',
          name: 'Alimentación',
          kind: 'variable',
          budget: 500,
          icon: 0,
        },
        { id: 'rent', name: 'Alquiler', kind: 'fixed', budget: 1500, icon: 0 },
        { id: 'saving', name: 'Ahorro', kind: 'saving', budget: 100, icon: 5 },
      ],
    },
  },
  tx: [
    {
      id: 'old',
      date: '2026-10-20',
      category: 'food',
      description: 'Anterior',
      amount: 100,
    },
    {
      id: 'today',
      date: '2026-10-25',
      category: 'food',
      description: 'Incluido',
      amount: 50,
    },
  ],
});
test('dated funds include prior and existing same-day records exactly once', () => {
  const data = fixture();
  Object.assign(
    data.months['2026-10'],
    { mode: 'balance', income: 0 },
    checkpoint(data, '2026-10-25', 5000),
  );
  expect(remainingBalance(data, '2026-10')).toBe(5000);
  data.tx.push({
    id: 'later',
    date: '2026-10-25',
    category: 'food',
    description: 'Nuevo',
    amount: 20,
  });
  expect(remainingBalance(data, '2026-10')).toBe(4980);
  data.tx[0].amount = 200;
  expect(remainingBalance(data, '2026-10')).toBe(4980);
  data.months['2026-11'] = copyBudget(data.months['2026-10']);
  expect(remainingBalance(data, '2026-11')).toBe(4980);
  expect(data.months['2026-11'].coveredTxIds).toBeUndefined();
  expect(data.months['2026-11'].balanceDate).toBeUndefined();
});
test('savings recovery is a transfer and not additional income', () => {
  const data = fixture();
  data.tx.push({
    id: 'save',
    date: '2026-10-25',
    category: 'saving',
    kind: 'saving',
    description: 'Aporte',
    amount: 100,
  });
  const before = monthTotals(data, '2026-10');
  expect(savedBalance(data, '2026-10-25')).toBe(100);
  data.tx.push({
    id: 'recover',
    date: '2026-10-25',
    category: 'saving',
    kind: 'withdrawal',
    description: 'Recuperar',
    amount: 40,
  });
  expect(savedBalance(data, '2026-10-25')).toBe(60);
  const after = monthTotals(data, '2026-10');
  expect(after.additional).toBe(0);
  expect(after.available - before.available).toBe(40);
  expect(after.balance - before.balance).toBe(40);
});
async function persisted(page: Page) {
  await page.clock.install({ time: new Date('2026-10-25T17:00:00Z') });
  await page.goto('/');
  await page.evaluate(
    ({ key, data }) => localStorage.setItem(key, JSON.stringify(data)),
    { key, data: fixture() },
  );
  await page.reload();
}
async function setup(page: Page) {
  await page.getByRole('button', { name: 'Presupuesto', exact: true }).click();
  await page.getByRole('button', { name: 'Cambiar mi situación' }).click();
}
async function continueSetup(page: Page) {
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
}
for (const platform of ['iPhone', 'Pixel 10']) {
  test(`${platform}: snapshot review matches saved funds, keyboard closes and draft survives reload`, async ({
    page,
  }) => {
    await persisted(page);
    if (platform === 'Pixel 10') {
      await page.getByTestId('device-picker').click();
      await page.getByTestId('device-option-pixel-10').click();
    }
    await setup(page);
    await page.getByRole('radio', { name: /No tengo un sueldo fijo/ }).check();
    await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    await page
      .getByLabel('Dinero disponible en esa fecha (S/)', { exact: true })
      .fill('5000');
    await page
      .getByLabel('Fecha del saldo', { exact: true })
      .fill('2026-10-25');
    await page.reload();
    await expect(
      page.getByRole('heading', { name: 'Tu presupuesto sigue aquí.' }),
    ).toBeVisible();
    await page
      .getByRole('button', { name: 'Retomar borrador', exact: true })
      .click();
    await expect(
      page.getByLabel('Dinero disponible en esa fecha (S/)', { exact: true }),
    ).toHaveValue('5000');
    await continueSetup(page);
    await page.getByRole('button', { name: 'Revisar presupuesto' }).click();
    await expect(
      page.getByRole('heading', { name: 'Todo empieza con un plan.' }),
    ).toBeInViewport();
    expect(
      await page.evaluate(() =>
        ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || ''),
      ),
    ).toBe(false);
    await expect(page.getByTestId('keyboard-dock')).toHaveAttribute(
      'data-visible',
      'false',
    );
    await expect(
      page
        .locator('.income-summary')
        .filter({ hasText: 'Saldo restante al guardar' }),
    ).toContainText('S/ 5,000');
    await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
    await expect(page.locator('.remaining-balance b')).toHaveText('S/ 5,000');
    expect(
      await page.evaluate(() =>
        localStorage.getItem('mynance-budget-draft-v2'),
      ),
    ).toBeNull();
  });
}
test('first use starts blank and only replaces the demo on reviewed save', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-10-25T17:00:00Z') });
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: 'Explorar demo' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Configurar mi presupuesto', exact: true })
    .click();
  await page.getByRole('radio', { name: /No tengo un sueldo fijo/ }).check();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(
    page.getByLabel('Dinero disponible en esa fecha (S/)', { exact: true }),
  ).toHaveValue('0');
  await continueSetup(page);
  await expect(page.locator('.budget-edit-row')).toHaveCount(0);
  await page.getByRole('button', { name: 'Revisar presupuesto' }).click();
  await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(stored.personal).toBe(true);
  expect(stored.tx).toEqual([]);
  expect(stored.months['2026-10'].cats).toEqual([]);
});
test('discard asks before deleting the draft and keeping it does not change financial data', async ({
  page,
}) => {
  await persisted(page);
  await setup(page);
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: '¿Qué hacemos con tu borrador?' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Guardar borrador y salir' }).click();
  await page
    .getByRole('button', { name: 'Retomar borrador de presupuesto' })
    .click();
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await page.getByRole('button', { name: 'Descartar cambios' }).click();
  expect(
    await page.evaluate(() => localStorage.getItem('mynance-budget-draft-v2')),
  ).toBeNull();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(data).toEqual(fixture());
});
test('recovering savings cannot exceed recorded funds or become additional income', async ({
  page,
}) => {
  await persisted(page);
  await page.getByRole('button', { name: 'Presupuesto', exact: true }).click();
  await page.getByRole('button', { name: 'Recuperar ahorro' }).click();
  await page.getByLabel('Importe', { exact: true }).fill('10');
  await page.getByRole('button', { name: 'Guardar recuperación' }).click();
  await expect(page.getByRole('alert')).toContainText('Solo puedes recuperar');
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await page.getByRole('button', { name: 'Inicio', exact: true }).click();
  await page
    .getByRole('button', { name: 'Registrar gasto', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Categoría', exact: true })
    .selectOption('saving');
  await page.getByLabel('Importe', { exact: true }).fill('100');
  await page
    .getByRole('button', { name: 'Guardar movimiento', exact: true })
    .click();
  await page.getByRole('button', { name: 'Presupuesto', exact: true }).click();
  await page.getByRole('button', { name: 'Recuperar ahorro' }).click();
  await page.getByLabel('Importe', { exact: true }).fill('40');
  await page.getByRole('button', { name: 'Guardar recuperación' }).click();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(monthTotals(data, '2026-10').additional).toBe(0);
  expect(savedBalance(data, '2026-10-25')).toBe(60);
});
test('starting a later month from scratch preserves history and its balance checkpoint', async ({
  page,
}) => {
  await persisted(page);
  await page.getByRole('button', { name: /Octubre de 2026/i }).click();
  await page.getByRole('button', { name: /Noviembre de 2026/i }).click();
  await page.getByRole('button', { name: 'Preparar desde cero' }).click();
  await page.getByRole('radio', { name: /No tengo un sueldo fijo/ }).check();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page
    .getByLabel('Dinero disponible en esa fecha (S/)', { exact: true })
    .fill('2000');
  await page.getByLabel('Fecha del saldo', { exact: true }).fill('2026-11-01');
  await continueSetup(page);
  await page.getByRole('button', { name: 'Revisar presupuesto' }).click();
  await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(data.tx).toEqual(fixture().tx);
  expect(data.months['2026-10']).toEqual(fixture().months['2026-10']);
  expect(data.months['2026-11'].cats).toEqual([]);
});
test('an empty plan for a later savings month reuses the existing funds without asking for another opening amount', async ({
  page,
}) => {
  await persisted(page);
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('mynance-demo-v1')!);
    Object.assign(d.months['2026-10'], {
      mode: 'balance',
      income: 0,
      openingBalance: 5000,
      balanceDate: '2026-10-25',
      coveredTxIds: ['old', 'today'],
    });
    localStorage.setItem('mynance-demo-v1', JSON.stringify(d));
  });
  await page.reload();
  await page.getByRole('button', { name: /Octubre de 2026/i }).click();
  await page.getByRole('button', { name: /Noviembre de 2026/i }).click();
  await page.getByRole('button', { name: 'Preparar desde cero' }).click();
  await expect(
    page.getByRole('radio', { name: /No tengo un sueldo fijo/ }),
  ).toBeChecked();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(
    page.getByLabel('Dinero disponible en esa fecha (S/)', { exact: true }),
  ).toHaveCount(0);
  await continueSetup(page);
  await page.getByRole('button', { name: 'Revisar presupuesto' }).click();
  await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
  await expect(page.locator('.remaining-balance b')).toHaveText('S/ 5,000');
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mynance-demo-v1')!),
  );
  expect(data.months['2026-11'].openingBalance).toBeUndefined();
  expect(data.months['2026-10'].openingBalance).toBe(5000);
});
