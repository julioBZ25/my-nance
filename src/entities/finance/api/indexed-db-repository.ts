import type { FinanceRepository, Store } from '../model/types';
import { assertFinanceStore } from '../model/validate-store';

type RecordData = { data: Store; revision: number };
export async function openLocalFinance(namespace: string) {
  // Cada cuenta tiene su propia base; la versión controla cambios de estructura.
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(`mynance:${namespace}`, 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore('finance');
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Cierra las otras pestañas de My-nance y reintenta.'));
    };
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(request.result);
    };
  });
  db.onversionchange = () => db.close();
  try {
    const record = await new Promise<RecordData | undefined>(
      (resolve, reject) => {
        const tx = db.transaction('finance', 'readonly');
        const request = tx.objectStore('finance').get('workspace');
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
        tx.onerror = () => reject(tx.error);
      },
    );
    if (
      record &&
      (!Number.isSafeInteger(record.revision) || record.revision < 0)
    )
      throw new Error(
        'No pudimos validar los datos locales. No se reemplazarán.',
      );
    let current: Store = record?.data ?? { months: {}, tx: [], personal: true };
    let revision = record?.revision ?? 0;
    assertFinanceStore(current);
    const repository: FinanceRepository = {
      load: () => current,
      save(data) {
        assertFinanceStore(data);
        return new Promise<void>((resolve, reject) => {
          // La transacción confirma el guardado completo y evita sobrescribir otra pestaña.
          const tx = db.transaction('finance', 'readwrite');
          const store = tx.objectStore('finance');
          const request = store.get('workspace');
          let conflict = false;
          request.onsuccess = () => {
            if ((request.result?.revision ?? 0) !== revision) {
              conflict = true;
              tx.abort();
              return;
            }
            store.put({ data, revision: revision + 1 }, 'workspace');
          };
          tx.oncomplete = () => {
            current = data;
            revision++;
            resolve();
          };
          tx.onabort = () =>
            reject(
              new Error(
                conflict
                  ? 'Otra pestaña modificó tus datos. Recarga antes de continuar.'
                  : tx.error?.name === 'QuotaExceededError'
                    ? 'No hay espacio para guardar. Libera espacio y reintenta.'
                    : 'No se pudo guardar en este dispositivo. Conserva esta pestaña y reintenta.',
              ),
            );
          tx.onerror = () => {};
        });
      },
    };
    return { repository, close: () => db.close() };
  } catch (error) {
    db.close();
    throw error;
  }
}
