import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Relatorio } from './contrato';
import { enviarRelatorio } from './enviar';

const destino = { url: 'https://api.exemplo.com', token: 'token-de-teste' };

const relatorio: Relatorio = {
  versaoContrato: 1,
  coletadoEm: '2026-12-01T22:00:00.000Z',
  coletaDockerOk: true,
  servidor: { cpuPercentual: 10, ramPercentual: 20, discoPercentual: 30 },
  containers: [],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('enviarRelatorio', () => {
  it('envia o relatório com o token no cabeçalho', async () => {
    const fetchFalso = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchFalso);

    await enviarRelatorio(destino, relatorio);

    expect(fetchFalso).toHaveBeenCalledWith(
      'https://api.exemplo.com/agente/relatorios',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer token-de-teste',
        },
        body: JSON.stringify(relatorio),
      }),
    );
  });

  it('lança erro quando a API recusa', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 401 })),
    );

    await expect(enviarRelatorio(destino, relatorio)).rejects.toThrow(
      'API respondeu 401 ao receber o relatório',
    );
  });
});
