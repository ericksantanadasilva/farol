import { afterEach, describe, expect, it, vi } from 'vitest';
import { medir } from './coletar';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('medir', () => {
  it('devolve o valor quando a leitura funciona', async () => {
    const resultado = await medir('teste', async () => 42.5);
    expect(resultado).toBe(42.5);
  });

  it('devolve null quando a leitura falha', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const resultado = await medir('teste', async () => {
      throw new Error('falhou');
    });

    expect(resultado).toBeNull();
  });
});
