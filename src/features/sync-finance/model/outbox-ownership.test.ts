import { describe, expect, it, vi } from 'vitest';
import { claimOutbox } from './outbox-ownership';

function storageWith(entries: Record<string, string>) {
  const map = new Map(Object.entries(entries));
  return {
    map,
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    clear: () => map.clear(),
  };
}
function fakeLocks(held: string[]) {
  return {
    request: vi.fn((_name: string, callback: () => unknown) =>
      Promise.resolve(callback()),
    ),
    query: vi.fn().mockResolvedValue({ held: held.map((name) => ({ name })) }),
  } as unknown as LockManager;
}

describe('claimOutbox', () => {
  it('adopta el huérfano más reciente', async () => {
    const storage = storageWith({
      'p:B': JSON.stringify({ savedAt: 9 }),
      'p:C': JSON.stringify({ savedAt: 2 }),
      'p:D': JSON.stringify({ savedAt: 5 }),
    });
    const key = await claimOutbox({
      prefix: 'p:',
      tabId: 'A',
      storage,
      locks: fakeLocks(['p:B']),
    });
    expect(key).toBe('p:A');
    expect(storage.map.get('p:A')).toBe(JSON.stringify({ savedAt: 5 }));
    expect(storage.map.has('p:D')).toBe(false);
    expect(storage.map.has('p:C')).toBe(true);
    expect(storage.map.has('p:B')).toBe(true);
  });
  it('no adopta si la pestaña ya tiene pendientes', async () => {
    const storage = storageWith({
      'p:A': '{"savedAt":1}',
      'p:C': '{"savedAt":7}',
    });
    await claimOutbox({
      prefix: 'p:',
      tabId: 'A',
      storage,
      locks: fakeLocks([]),
    });
    expect(storage.map.get('p:A')).toBe('{"savedAt":1}');
    expect(storage.map.has('p:C')).toBe(true);
  });
  it('sin Web Locks usa solo su propia clave', async () => {
    const storage = storageWith({ 'p:C': '{"savedAt":7}' });
    expect(
      await claimOutbox({
        prefix: 'p:',
        tabId: 'A',
        storage,
        locks: undefined,
      }),
    ).toBe('p:A');
    expect(storage.map.has('p:A')).toBe(false);
  });
});
