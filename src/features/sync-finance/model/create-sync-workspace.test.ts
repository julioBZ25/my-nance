import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Store } from '../../../entities/finance';
import { createSyncWorkspace } from './create-sync-workspace';

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}
const empty: Store = { months: {}, tx: [], personal: true };
const next: Store = { months: {}, tx: [], personal: true };

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('createSyncWorkspace', () => {
  it('agrupa y guarda tras la espera', async () => {
    const storage = memoryStorage();
    const remote = { save: vi.fn().mockResolvedValue(2) };
    const sync = createSyncWorkspace(
      { data: empty, revision: 1 },
      remote,
      storage,
      'k',
    );
    sync.repository.save(next);
    expect(sync.getSnapshot().status).toBe('pending');
    await vi.advanceTimersByTimeAsync(1500);
    expect(remote.save).toHaveBeenCalledWith(next, 1);
    expect(sync.getSnapshot().status).toBe('saved');
    expect(storage.map.has('k')).toBe(false);
  });
  it('reintenta al reconectar solo tras un fallo de red', async () => {
    const remote = {
      save: vi
        .fn()
        .mockRejectedValueOnce(new Error('network'))
        .mockResolvedValue(2),
    };
    const sync = createSyncWorkspace(
      { data: empty, revision: 1 },
      remote,
      memoryStorage(),
      'k',
    );
    sync.repository.save(next);
    await vi.advanceTimersByTimeAsync(1500);
    expect(sync.getSnapshot()).toMatchObject({
      status: 'error',
      conflict: false,
    });
    sync.retryAfterReconnect();
    await vi.runAllTimersAsync();
    expect(remote.save).toHaveBeenCalledTimes(2);
    expect(sync.getSnapshot().status).toBe('saved');
  });
  it.each(['40001', 'P0001'])(
    'no reintenta al reconectar con código %s',
    async (code) => {
      const remote = { save: vi.fn().mockRejectedValue({ code }) };
      const sync = createSyncWorkspace(
        { data: empty, revision: 1 },
        remote,
        memoryStorage(),
        'k',
      );
      sync.repository.save(next);
      await vi.advanceTimersByTimeAsync(1500);
      sync.retryAfterReconnect();
      await vi.runAllTimersAsync();
      expect(remote.save).toHaveBeenCalledTimes(1);
    },
  );
  it('no reintenta pendientes restaurados', async () => {
    const storage = memoryStorage();
    storage.setItem(
      'k',
      JSON.stringify({ data: next, revision: 1, savedAt: 1 }),
    );
    const remote = { save: vi.fn() };
    const sync = createSyncWorkspace(
      { data: empty, revision: 1 },
      remote,
      storage,
      'k',
    );
    expect(sync.getSnapshot().status).toBe('error');
    sync.retryAfterReconnect();
    await vi.runAllTimersAsync();
    expect(remote.save).not.toHaveBeenCalled();
  });
});
