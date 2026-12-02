import { describe, expect, it } from 'vitest';
import { cents } from './format';

describe('cents', () => {
  it('redondea a dos decimales', () => {
    expect(cents(0.1 + 0.2)).toBe(0.3);
    expect(cents(1.005)).toBe(1.01);
  });
});
