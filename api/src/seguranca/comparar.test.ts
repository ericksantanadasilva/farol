import { describe, expect, it } from 'vitest';
import { textosIguais } from './comparar';

describe('textosIguais', () => {
  it('aceita textos iguais', () => {
    expect(textosIguais('abc123', 'abc123')).toBe(true);
  });

  it('recusa textos diferentes do mesmo tamanho', () => {
    expect(textosIguais('abc123', 'abc124')).toBe(false);
  });

  it('recusa textos de tamanhos diferentes', () => {
    expect(textosIguais('abc', 'abc123')).toBe(false);
  });
});
