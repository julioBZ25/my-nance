import { test, expect, type Page } from '@playwright/test';
import type { Store } from '../../src/entities/finance';
const userA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const userB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const month = new Date().toLocaleDateString('en-CA').slice(0, 7);
const initial = (): Store => ({
  personal: true,
  months: {
    [month]: {
      income: 3000,
      mode: 'salary',
      cats: [
        { id: 'food', name: 'Comida', budget: 500, kind: 'variable', icon: 0 },
      ],
    },
  },
  tx: [],
});
async function backend(page: Page, blank = false, google = true) {
  const records: Record<string, { state: Store; revision: number }> = blank
    ? {}
    : { [userA]: { state: initial(), revision: 1 } };
  const control = {
    fail: '',
    writes: 0,
    loadedUsers: [] as string[],
    oauthUrl: '',
    tokenBody: {} as Record<string, unknown>,
  };
  await page.route('https://mynance-test.supabase.co/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/settings')) {
      if (control.fail === 'settings') {
        await route.abort('failed');
        return;
      }
      await route.fulfill({
        json: { external: { google, email: true }, disable_signup: true },
      });
      return;
    }
    if (url.pathname.endsWith('/authorize')) {
      control.oauthUrl = url.toString();
      const target = new URL('http://127.0.0.1:4181/web.html');
      target.searchParams.set('code', 'google-test-code');
      await route.fulfill({
        status: 302,
        headers: { location: target.toString() },
      });
      return;
    }
    if (url.pathname.endsWith('/token')) {
      control.tokenBody = route.request().postDataJSON();
      const id =
        route.request().postDataJSON().email === 'b@example.invalid'
          ? userB
          : userA;
      const user = {
        id,
        email: `${id === userA ? 'a' : 'b'}@example.invalid`,
        aud: 'authenticated',
        role: 'authenticated',
        created_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: {},
      };
      const token = [
        Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString(
          'base64url',
        ),
        Buffer.from(
          JSON.stringify({
            sub: id,
            exp: Math.floor(Date.now() / 1000) + 3600,
            aud: 'authenticated',
            role: 'authenticated',
          }),
        ).toString('base64url'),
        'test',
      ].join('.');
      await route.fulfill({
        json: {
          access_token: token,
          refresh_token: 'refresh-test',
          token_type: 'bearer',
          expires_in: 3600,
          user,
        },
      });
      return;
    }
    if (url.pathname.endsWith('/logout')) {
      await route.fulfill({ status: 204 });
      return;
    }
    if (url.pathname.endsWith('/finance_workspaces')) {
      const id = (url.searchParams.get('user_id') || '').replace('eq.', '');
      control.loadedUsers.push(id);
      await route.fulfill({ json: records[id] ? [records[id]] : [] });
      return;
    }
    if (url.pathname.endsWith('/get_finance_usage')) {
      await route.fulfill({
        json: {
          user_writes: control.writes,
          user_limit: 5000,
          total_writes: control.writes,
          total_limit: 10000,
          daily_writes: 425,
          daily_limit: 500,
          state_bytes: 300,
          state_limit: 262144,
          database_bytes: 20000000,
          database_reference: 500000000,
        },
      });
      return;
    }
    if (url.pathname.endsWith('/save_finance_workspace')) {
      control.writes++;
      if (control.fail === 'offline') {
        await route.abort('failed');
        return;
      }
      if (control.fail === 'conflict') {
        await route.fulfill({
          status: 409,
          json: { code: '40001', message: 'changed' },
        });
        return;
      }
      if (control.fail === 'quota') {
        await route.fulfill({
          status: 400,
          json: { code: 'P0001', message: 'limit' },
        });
        return;
      }
      const body = route.request().postDataJSON();
      const revision = (records[userA]?.revision || 0) + 1;
      records[userA] = { state: body.new_state, revision };
      await route.fulfill({ json: revision });
      return;
    }
    await route.fulfill({
      status: 400,
      json: { message: 'Unexpected request' },
    });
  });
  return { control, records };
}
async function login(page: Page, email = 'a@example.invalid', google = true) {
  if (google) {
    await page
      .getByRole('button', { name: 'Continuar con Google', exact: true })
      .waitFor();
    await page.getByText('Usar correo y contraseña', { exact: true }).click();
  }
  await page.getByLabel('Correo', { exact: true }).fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('local-test-only');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
}
async function addIncome(page: Page) {
  await page
    .getByRole('button', { name: 'Registrar ingreso adicional', exact: true })
    .click();
  await page.getByLabel('Importe', { exact: true }).fill('100');
  await page
    .getByRole('button', { name: 'Guardar ingreso', exact: true })
    .click();
}
test('auth gates data and a new account never imports local demo records', async ({
  page,
}) => {
  const { control } = await backend(page, true);
  await page.addInitScript(() =>
    localStorage.setItem(
      'mynance-demo-v1',
      JSON.stringify({
        personal: true,
        months: { '2026-10': { income: 99999, cats: [] } },
        tx: [],
      }),
    ),
  );
  await page.goto('/web.html');
  await expect(
    page.getByRole('button', { name: 'Continuar con Google', exact: true }),
  ).toBeVisible();
  expect(control.loadedUsers).toEqual([]);
  await login(page);
  await expect(
    page.getByRole('button', {
      name: 'Configurar mi presupuesto',
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Explorar demo', exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText(/Consumo alto/)).toBeVisible();
  await expect(page.locator('.phone-frame')).toHaveCount(0);
});
test('syncs income, survives reload and isolates the next account', async ({
  page,
}) => {
  const { records, control } = await backend(page);
  await page.goto('/web.html');
  await login(page);
  await addIncome(page);
  await expect.poll(() => records[userA].state.tx.length).toBe(1);
  expect(records[userA].state.months[month].income).toBe(3000);
  await expect(
    page.getByRole('status').filter({ hasText: 'Sincronizado con tu cuenta' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator('.balance-number')).toContainText('3,100');
  await page
    .getByRole('button', { name: 'Cerrar sesión', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Continuar con Google', exact: true }),
  ).toBeVisible();
  await login(page, 'b@example.invalid');
  await expect(
    page.getByRole('button', {
      name: 'Configurar mi presupuesto',
      exact: true,
    }),
  ).toBeVisible();
  expect(control.loadedUsers.at(-1)).toBe(userB);
  await expect(page.locator('.balance-number')).toHaveCount(0);
});
test('keeps offline changes through reload and only retries on request', async ({
  page,
}) => {
  const { control, records } = await backend(page);
  control.fail = 'offline';
  await page.goto('/web.html');
  await login(page);
  await addIncome(page);
  await expect(
    page.getByRole('button', { name: 'Reintentar guardado', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Cerrar sesión', exact: true }),
  ).toBeDisabled();
  await page.reload();
  await expect(
    page.getByText(
      'Hay cambios pendientes de esta sesión. Revísalos antes de reintentar.',
    ),
  ).toBeVisible();
  control.fail = '';
  await page
    .getByRole('button', { name: 'Reintentar guardado', exact: true })
    .click();
  await expect.poll(() => records[userA].state.tx.length).toBe(1);
  await expect(
    page.getByRole('button', { name: 'Cerrar sesión', exact: true }),
  ).toBeEnabled();
});
test('conflicts block overwrites and quota errors keep export available', async ({
  page,
}) => {
  const { control } = await backend(page);
  control.fail = 'conflict';
  await page.goto('/web.html');
  await login(page);
  await addIncome(page);
  await expect(
    page.getByText(/Tu cuenta cambió en otra pestaña/),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Reintentar guardado', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Exportar pendientes', exact: true }),
  ).toBeVisible();
  const event = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Exportar pendientes', exact: true })
    .click();
  const download = await event;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  expect(JSON.parse(Buffer.concat(chunks).toString('utf8')).tx[0].amount).toBe(
    100,
  );
});

test('quota rejection preserves the local candidate and blocks logout until resolved', async ({
  page,
}) => {
  const { control, records } = await backend(page);
  control.fail = 'quota';
  await page.goto('/web.html');
  await login(page);
  await addIncome(page);
  await expect(
    page.getByText(
      'Se alcanzó un límite de uso de dev. Conservamos tus cambios pendientes.',
    ),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Exportar pendientes', exact: true }),
  ).toBeVisible();
  expect(records[userA].state.tx).toHaveLength(0);
  await expect(
    page.getByRole('button', { name: 'Cerrar sesión', exact: true }),
  ).toBeDisabled();
});
test('incorrect credentials reveal no financial data or account details', async ({
  page,
}) => {
  const { control } = await backend(page);
  await page.route(
    'https://mynance-test.supabase.co/auth/v1/token**',
    (route) =>
      route.fulfill({
        status: 400,
        json: {
          code: 'invalid_credentials',
          message: 'Invalid login credentials',
        },
      }),
  );
  await page.goto('/web.html');
  await login(page);
  await expect(page.getByRole('alert')).toContainText('No pudimos ingresar.');
  expect(control.loadedUsers).toEqual([]);
  await expect(
    page.getByRole('button', { name: 'Registrar gasto', exact: true }),
  ).toHaveCount(0);
});

test('Google uses PKCE and opens only the authenticated workspace', async ({
  page,
}) => {
  const { control } = await backend(page);
  await page.goto('/web.html');
  await expect(page.getByLabel('Contraseña', { exact: true })).toBeHidden();
  await page
    .getByRole('button', { name: 'Continuar con Google', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Registrar gasto', exact: true }),
  ).toBeVisible();
  const request = new URL(control.oauthUrl);
  expect(request.searchParams.get('provider')).toBe('google');
  expect(new URL(request.searchParams.get('redirect_to')!).origin).toBe(
    'http://127.0.0.1:4181',
  );
  expect(request.searchParams.get('scopes')!.split(' ')).toEqual([
    'openid',
    'email',
    'profile',
  ]);
  expect(request.searchParams.get('prompt')).toBe('select_account');
  expect(control.tokenBody.auth_code).toBe('google-test-code');
  const { createHash } = await import('node:crypto');
  expect(request.searchParams.get('code_challenge')).toBe(
    createHash('sha256')
      .update(String(control.tokenBody.code_verifier))
      .digest('base64url'),
  );
  expect(control.loadedUsers.at(-1)).toBe(userA);
  expect(new URL(page.url()).searchParams.has('code')).toBe(false);
});
test('a non-invited Google account gets a safe message and no workspace data', async ({
  page,
}) => {
  const { control } = await backend(page);
  await page.goto(
    '/web.html?error=access_denied&error_code=signup_disabled&error_description=private-provider-detail',
  );
  await expect(page.getByRole('alert')).toContainText(
    'Tu correo aún no tiene acceso',
  );
  await expect(page.getByText('private-provider-detail')).toHaveCount(0);
  expect(control.loadedUsers).toEqual([]);
  expect(page.url()).not.toContain('error_description');
});
test('a missing PKCE verifier offers a fresh Google attempt', async ({
  page,
}) => {
  const { control } = await backend(page);
  await page.goto('/web.html?code=expired-test-code');
  await expect(page.getByRole('alert')).toContainText(
    'El enlace de acceso venció',
  );
  expect(control.loadedUsers).toEqual([]);
  await expect(
    page.getByRole('button', { name: 'Continuar con Google', exact: true }),
  ).toBeVisible();
});
test('password access remains usable while Google is disabled', async ({
  page,
}) => {
  await backend(page, false, false);
  await page.goto('/web.html');
  await expect(
    page.getByRole('button', { name: 'Ingresar', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Continuar con Google', exact: true }),
  ).toHaveCount(0);
  await login(page, 'a@example.invalid', false);
  await expect(
    page.getByRole('button', { name: 'Registrar gasto', exact: true }),
  ).toBeVisible();
});
test('provider lookup failures are recoverable without sending credentials', async ({
  page,
}) => {
  const { control } = await backend(page);
  control.fail = 'settings';
  await page.goto('/web.html');
  await expect(page.getByRole('alert')).toContainText('No pudimos consultar');
  expect(control.loadedUsers).toEqual([]);
  control.fail = '';
  await page
    .getByRole('button', { name: 'Volver a comprobar', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Continuar con Google', exact: true }),
  ).toBeVisible();
});

test('invitation fragments are scrubbed and require a fresh Google sign-in', async ({
  page,
}) => {
  const { control } = await backend(page);
  await page.goto(
    '/web.html#access_token=invalid-invite-test&refresh_token=invalid-refresh-test&expires_in=3600&token_type=bearer&type=invite',
  );
  await expect(page.getByRole('alert')).toContainText(
    'Continúa con Google para completar',
  );
  await expect(
    page.getByRole('button', { name: 'Continuar con Google', exact: true }),
  ).toBeVisible();
  expect(page.url()).not.toContain('access_token');
  expect(page.url()).not.toContain('refresh_token');
  expect(control.loadedUsers).toEqual([]);
});
