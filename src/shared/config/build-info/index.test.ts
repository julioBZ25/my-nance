import { describe, expect, it } from 'vitest';
import { formatBuildInfo, readBuildInfo, shortCommit } from './index';

const env = {
  VITE_APP_VERSION: '0.1.0',
  VITE_APP_COMMIT: 'd035a5d1234567890abcdef',
  VITE_APP_BRANCH: 'develop-pe',
  VITE_APP_BUILT_AT: '2026-12-02T15:15:00.000Z',
};

describe('build info', () => {
  it('lee la versión inyectada', () => {
    expect(readBuildInfo(env)).toEqual({
      version: '0.1.0',
      commit: 'd035a5d1234567890abcdef',
      branch: 'develop-pe',
      builtAt: '2026-12-02T15:15:00.000Z',
    });
  });
  it('devuelve null sin datos de build (simulador)', () => {
    expect(readBuildInfo({})).toBeNull();
  });
  it('formatea en hora de Lima', () => {
    expect(formatBuildInfo(readBuildInfo(env)!)).toBe(
      'Versión 0.1.0 · d035a5d (develop-pe) · 02/12/2026, 10:15',
    );
  });
  it('acorta el commit', () => {
    expect(shortCommit('d035a5d1234567890abcdef')).toBe('d035a5d');
  });
});
