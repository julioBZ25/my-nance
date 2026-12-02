import { assertFinanceStore, type Store } from '../../../entities/finance';

type BackupFile = {
  app: 'my-nance';
  format: 1;
  exportedAt: string;
  data: Store;
};

export function createBackupFile(data: Store, now = new Date()) {
  const file: BackupFile = {
    app: 'my-nance',
    format: 1,
    exportedAt: now.toISOString(),
    data: { months: data.months, tx: data.tx, personal: true },
  };
  return JSON.stringify(file, null, 2);
}

export function parseBackupFile(text: string): Store {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un respaldo de My-nance.');
  }
  const file = value as Partial<BackupFile>;
  if (!file || file.app !== 'my-nance' || file.format !== 1)
    throw new Error('El archivo no es un respaldo de My-nance.');
  try {
    assertFinanceStore(file.data);
  } catch {
    throw new Error('El respaldo tiene datos inválidos. No se restauró.');
  }
  return { months: file.data.months, tx: file.data.tx, personal: true };
}

export function downloadBackupFile(data: Store) {
  const url = URL.createObjectURL(
    new Blob([createBackupFile(data)], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'my-nance-respaldo.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
