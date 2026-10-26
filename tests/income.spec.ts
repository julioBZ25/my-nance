import { expect, test, type Page } from '@playwright/test';
const key = 'mynance-demo-v1';
async function balance(page: Page) {
  return page.locator('.balance-number').innerText();
}
const numeric = (value: string) =>
  Number(value.replace('S/', '').replaceAll(',', '').trim());
async function register(page: Page, amount: string, date = '2026-10-25') {
  await page
    .getByRole('button', { name: 'Registrar ingreso adicional' })
    .click();
  await page.getByLabel('Importe', { exact: true }).fill(amount);
  await page.getByLabel('Descripción (opcional)').fill('Trabajo extra');
  await page.getByLabel('Fecha', { exact: true }).fill(date);
  await page
    .getByRole('button', { name: 'Guardar ingreso', exact: true })
    .click();
}
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-10-25T17:00:00Z') });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Explorar demo', exact: true })
    .click();
});
test('income persists, edits and deletes without changing salary or fixed budgets', async ({
  page,
}) => {
  const initial = await balance(page);
  await register(page, '100');
  await expect(page.locator('.balance-number')).not.toHaveText(initial);
  const stored = await page.evaluate(
    (k) => JSON.parse(localStorage.getItem(k)!),
    key,
  );
  expect(stored.months['2026-10'].income).toBe(3006.86);
  expect(
    stored.months['2026-10'].cats.find((c: any) => c.id === 'home').budget,
  ).toBe(1300);
  expect(stored.tx.at(-1)).toMatchObject({
    kind: 'income',
    amount: 100,
    date: '2026-10-25',
  });
  const increased = await balance(page);
  expect(numeric(increased)).toBeCloseTo(numeric(initial) + 100, 2);
  await page.reload();
  await expect(page.locator('.balance-number')).toHaveText(increased);
  await page.getByRole('button', { name: 'Movimientos', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Filtrar por categoría' })
    .selectOption('income');
  await page.getByRole('button', { name: /Trabajo extra/ }).click();
  await page.getByLabel('Importe', { exact: true }).fill('250');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await page.getByRole('button', { name: 'Inicio', exact: true }).click();
  expect(numeric(await balance(page))).toBeCloseTo(numeric(initial) + 250, 2);
  await page.getByRole('button', { name: 'Movimientos', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Filtrar por categoría' })
    .selectOption('income');
  await page.getByRole('button', { name: /Trabajo extra/ }).click();
  await page
    .getByRole('button', { name: 'Eliminar movimiento', exact: true })
    .click();
  await expect(
    page.getByText('El ingreso se restará del disponible de este mes.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Sí, eliminar' }).click();
  await page.getByRole('button', { name: 'Inicio', exact: true }).click();
  await expect(page.locator('.balance-number')).toHaveText(initial);
});
test('income is isolated by month and can be undone', async ({ page }) => {
  const initial = await balance(page);
  await register(page, '80');
  await page.getByRole('button', { name: 'Deshacer', exact: true }).click();
  await expect(page.locator('.balance-number')).toHaveText(initial);
  await register(page, '100');
  await page.locator('button.month').click();
  await page.getByRole('button', { name: /noviembre de 2026/ }).click();
  await page
    .getByRole('button', { name: 'Copiar presupuesto anterior' })
    .click();
  const november = await balance(page);
  await register(page, '50', '2026-11-01');
  expect(numeric(await balance(page))).toBeCloseTo(numeric(november) + 50, 2);
  await page.locator('button.month').click();
  await page.getByRole('button', { name: /octubre de 2026/ }).click();
  expect(numeric(await balance(page))).toBeCloseTo(numeric(initial) + 100, 2);
  const stored = await page.evaluate(
    (k) => JSON.parse(localStorage.getItem(k)!),
    key,
  );
  expect(
    stored.tx
      .filter((t: any) => t.kind === 'income' && t.date.startsWith('2026-10'))
      .reduce((s: number, t: any) => s + t.amount, 0),
  ).toBe(100);
  expect(stored.months['2026-11'].income).toBe(3006.86);
});
test('rejects income dates outside selected month', async ({ page }) => {
  await register(page, '20', '2026-11-01');
  await expect(page.getByRole('alert')).toHaveText(
    'La fecha debe pertenecer al mes seleccionado.',
  );
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
});
test('income export has an explicit type and expenses still subtract', async ({
  page,
}) => {
  const initial = numeric(await balance(page));
  await register(page, '25.75');
  await page
    .getByRole('button', { name: 'Registrar gasto', exact: true })
    .click();
  await page.getByLabel('Importe', { exact: true }).fill('10');
  await page
    .getByRole('button', { name: 'Guardar movimiento', exact: true })
    .click();
  expect(numeric(await balance(page))).toBeCloseTo(initial + 15.75, 2);
  await page.getByRole('button', { name: 'Movimientos', exact: true }).click();
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar CSV', exact: true }).click();
  const download = await downloadEvent;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(chunk);
  const csv = Buffer.concat(chunks).toString('utf8');
  expect(csv).toContain('"Fecha","Tipo","Categoría","Descripción","Importe"');
  expect(csv).toContain(
    '"Ingreso adicional","Ingresos adicionales","Trabajo extra","25.75"',
  );
});
test('zero and negative income cannot be saved', async ({ page }) => {
  await page
    .getByRole('button', { name: 'Registrar ingreso adicional' })
    .click();
  for (const value of ['0', '-10']) {
    await page.getByLabel('Importe', { exact: true }).fill(value);
    await page
      .getByRole('button', { name: 'Guardar ingreso', exact: true })
      .click();
    await expect(
      page.getByRole('button', { name: 'Guardar ingreso', exact: true }),
    ).toBeVisible();
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
  }
});
