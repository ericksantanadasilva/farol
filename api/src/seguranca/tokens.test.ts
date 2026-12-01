import { describe, expect, it } from 'vitest';
import { gerarToken, hashToken } from './tokens';

describe('gerarToken', () => {
  it('gera 43 caracteres seguros para URL', () => {
    const token = gerarToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('gera um token diferente a cada vez', () => {
    expect(gerarToken()).not.toBe(gerarToken());
  });
});

describe('hashToken', () => {
  it('calcula o SHA-256 em hexadecimal', async () => {
    expect(await hashToken('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});
