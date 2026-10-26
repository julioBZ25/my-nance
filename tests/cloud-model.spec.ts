import { test, expect } from '@playwright/test';
import { createSyncWorkspace } from '../src/features/sync-finance';
import { usageLevel } from '../src/features/monitor-usage';
import { assertFinanceStore, type Store } from '../src/entities/finance';
const empty = (): Store => ({ months: {}, tx: [], personal: true });
const changed = (amount = 10): Store => ({
  ...empty(),
  tx: [
    {
      id: 'income',
      date: '2026-10-25',
      kind: 'income',
      category: 'income',
      description: 'Extra',
      amount,
    },
  ],
});
function storage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}
test('coalesces edits and clears recovery data only after a successful save', async () => {
  const saved: Store[] = [];
  const cache = storage();
  const sync = createSyncWorkspace(
    { data: empty(), revision: 0 },
    {
      save: async (data) => {
        saved.push(data);
        return 1;
      },
    },
    cache,
    'a',
    100000,
  );
  sync.repository.save(changed(10));
  sync.repository.save(changed(20));
  expect(sync.hasPending()).toBe(true);
  expect(cache.getItem('a')).not.toBeNull();
  await sync.flush();
  expect(saved.map((data) => data.tx[0].amount)).toEqual([20]);
  expect(cache.getItem('a')).toBeNull();
  expect(sync.hasPending()).toBe(false);
  sync.dispose();
});
test('serializes in-flight edits with the next confirmed revision', async () => {
  let finish: ((revision: number) => void) | undefined;
  const revisions: number[] = [];
  const sync = createSyncWorkspace(
    { data: empty(), revision: 4 },
    {
      save: async (_, revision) => {
        revisions.push(revision);
        if (revisions.length === 1)
          return new Promise<number>((resolve) => {
            finish = resolve;
          });
        return 6;
      },
    },
    storage(),
    'a',
    100000,
  );
  sync.repository.save(changed(10));
  const saving = sync.flush();
  sync.repository.save(changed(20));
  finish!(5);
  await saving;
  await sync.flush();
  expect(revisions).toEqual([4, 5]);
  expect(sync.getRevision()).toBe(6);
  sync.dispose();
});
test('keeps a failed write recoverable across reload without retry loops', async () => {
  const cache = storage();
  let calls = 0;
  const remote = {
    save: async () => {
      calls++;
      throw new Error('offline');
    },
  };
  const sync = createSyncWorkspace(
    { data: empty(), revision: 1 },
    remote,
    cache,
    'a',
    100000,
  );
  sync.repository.save(changed());
  await sync.flush();
  sync.repository.save(changed(25));
  expect(calls).toBe(1);
  expect(sync.getSnapshot().status).toBe('error');
  sync.dispose();
  const recovered = createSyncWorkspace(
    { data: empty(), revision: 1 },
    { save: async () => 2 },
    cache,
    'a',
  );
  expect(recovered.repository.load().tx[0].amount).toBe(25);
  expect(recovered.getSnapshot().status).toBe('error');
  await recovered.flush();
  expect(recovered.hasPending()).toBe(false);
  recovered.dispose();
});
test('refuses automatic writes after a conflict, including a recovered outbox', async () => {
  const cache = storage();
  let calls = 0;
  const sync = createSyncWorkspace(
    { data: empty(), revision: 1 },
    {
      save: async () => {
        calls++;
        throw { code: '40001' };
      },
    },
    cache,
    'a',
    100000,
  );
  sync.repository.save(changed());
  await sync.flush();
  await sync.flush();
  expect(calls).toBe(1);
  expect(sync.getSnapshot().conflict).toBe(true);
  sync.dispose();
  const recovered = createSyncWorkspace(
    { data: empty(), revision: 2 },
    {
      save: async () => {
        calls++;
        return 3;
      },
    },
    cache,
    'a',
  );
  await recovered.flush();
  expect(calls).toBe(1);
  expect(JSON.parse(recovered.exportPending()).tx[0].amount).toBe(10);
  recovered.dispose();
});
test('recovery is scoped to the user and keeps quota failures exportable', async () => {
  const cache = storage();
  const a = createSyncWorkspace(
    { data: empty(), revision: 0 },
    {
      save: async () => {
        throw { code: 'P0001' };
      },
    },
    cache,
    'user-a',
    100000,
  );
  a.repository.save(changed());
  await a.flush();
  const b = createSyncWorkspace(
    { data: empty(), revision: 0 },
    { save: async () => 1 },
    cache,
    'user-b',
  );
  expect(b.repository.load().tx).toEqual([]);
  expect(a.getSnapshot().message).toContain('límite');
  expect(JSON.parse(a.exportPending()).tx).toHaveLength(1);
  a.dispose();
  b.dispose();
});
test('rejects invalid remote financial records', () => {
  expect(() =>
    assertFinanceStore({ months: {}, tx: [{ amount: -1 }] }),
  ).toThrow();
  expect(() =>
    assertFinanceStore({
      months: { invalid: { income: 1, cats: [] } },
      tx: [],
    }),
  ).toThrow();
  expect(() => assertFinanceStore(empty())).not.toThrow();
});
test('consumption warning boundaries include 70, 85, 95 and 100 percent', () => {
  expect(
    [69, 70, 84, 85, 94, 95, 100].map((used) => usageLevel(used, 100).level),
  ).toEqual([
    'normal',
    'warning',
    'warning',
    'high',
    'high',
    'critical',
    'blocked',
  ]);
});

test('Google requests basic identity and never accepts an arbitrary redirect target', async () => {
  const { googleSignInOptions, authCallbackMessage } =
    await import('../src/features/authenticate');
  const request = googleSignInOptions({
    origin: 'https://my-nance-dev.jbzuloaga.workers.dev',
    pathname: '/',
  });
  expect(request.options.redirectTo).toBe(
    'https://my-nance-dev.jbzuloaga.workers.dev/',
  );
  expect(request.options.scopes).toBe('openid email profile');
  expect(
    authCallbackMessage(
      'https://app.invalid/?error_code=signup_disabled&error_description=private',
    ),
  ).toContain('Pide al administrador');
  expect(
    authCallbackMessage(
      'https://app.invalid/#error=access_denied&error_description=private',
    ),
  ).not.toContain('private');
});
