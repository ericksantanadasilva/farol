import { afterEach, describe, expect, it, vi } from 'vitest';
import { repetir } from './repetir';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('repetir', () => {
  it('repete a tarefa até o sinal de parada', async () => {
    const controle = new AbortController();
    let chamadas = 0;

    await repetir(
      async () => {
        chamadas++;
        if (chamadas === 3) {
          controle.abort();
        }
      },
      0,
      controle.signal,
    );

    expect(chamadas).toBe(3);
  });

  it('continua repetindo depois de um ciclo com erro', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const controle = new AbortController();
    let chamadas = 0;

    await repetir(
      async () => {
        chamadas++;
        if (chamadas === 1) {
          throw new Error('falhou');
        }
        controle.abort();
      },
      0,
      controle.signal,
    );

    expect(chamadas).toBe(2);
  });
});
