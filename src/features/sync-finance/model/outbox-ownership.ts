export type OutboxStorage = Pick<
  Storage,
  'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'
>;
type Locks = Pick<LockManager, 'request' | 'query'>;
const tabIdKey = 'mynance:tab-id';

export function readTabId(session: Pick<Storage, 'getItem' | 'setItem'>) {
  let id = session.getItem(tabIdKey);
  if (!id) {
    id = crypto.randomUUID();
    session.setItem(tabIdKey, id);
  }
  return id;
}

export async function claimOutbox({
  prefix,
  tabId,
  storage,
  locks,
}: {
  prefix: string;
  tabId: string;
  storage: OutboxStorage;
  locks: Locks | undefined;
}) {
  const ownKey = prefix + tabId;
  if (!locks) return ownKey;
  void locks.request(ownKey, () => new Promise<void>(() => {}));
  await locks.request(prefix + 'claim', async () => {
    if (storage.getItem(ownKey)) return;
    const { held = [] } = await locks.query();
    const alive = new Set(held.map((lock) => lock.name));
    let newest: { key: string; value: string; savedAt: number } | undefined;
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (!key || !key.startsWith(prefix) || key === ownKey || alive.has(key))
        continue;
      const value = storage.getItem(key);
      if (!value) continue;
      let savedAt = 0;
      try {
        savedAt = Number(JSON.parse(value).savedAt) || 0;
      } catch {
        continue;
      }
      if (!newest || savedAt > newest.savedAt) newest = { key, value, savedAt };
    }
    if (newest) {
      storage.setItem(ownKey, newest.value);
      storage.removeItem(newest.key);
    }
  });
  return ownKey;
}
