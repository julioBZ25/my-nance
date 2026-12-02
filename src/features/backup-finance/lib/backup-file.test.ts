import { describe, expect, it } from 'vitest';
import { seed } from '../../../entities/finance';
import { createBackupFile, parseBackupFile } from './backup-file';

describe('backup file', () => {
  it('ida y vuelta', () => {
    const data = seed();
    expect(parseBackupFile(createBackupFile(data))).toEqual({
      ...data,
      personal: true,
    });
  });
  it('rechaza archivos ajenos', () => {
    expect(() => parseBackupFile('{"a":1}')).toThrow(
      'El archivo no es un respaldo de My-nance.',
    );
    expect(() => parseBackupFile('no json')).toThrow(
      'El archivo no es un respaldo de My-nance.',
    );
  });
  it('rechaza datos inválidos', () => {
    const text = JSON.stringify({
      app: 'my-nance',
      format: 1,
      data: { months: 1, tx: [] },
    });
    expect(() => parseBackupFile(text)).toThrow(
      'El respaldo tiene datos inválidos. No se restauró.',
    );
  });
});
