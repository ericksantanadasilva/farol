import { afterEach, describe, expect, it, vi } from 'vitest';
import { montarRelatorio } from './relatorio';
import type { ContainerDocker } from './docker/tipos';

const metricas = { cpuPercentual: 10, ramPercentual: 20, discoPercentual: 30 };
const agora = new Date('2026-11-27T19:00:00.000Z');

const containerValido: ContainerDocker = {
  Name: '/n8n',
  State: { Status: 'running', StartedAt: '2026-11-23T12:00:00Z' },
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('montarRelatorio', () => {
  it('monta o relatório com os containers convertidos', async () => {
    const relatorio = await montarRelatorio(
      async () => [containerValido],
      metricas,
      agora,
    );

    expect(relatorio).toEqual({
      versaoContrato: 1,
      coletadoEm: '2026-11-27T19:00:00.000Z',
      coletaDockerOk: true,
      servidor: metricas,
      containers: [
        {
          nome: 'n8n',
          estado: 'running',
          saude: null,
          iniciadoEm: '2026-11-23T12:00:00.000Z',
        },
      ],
    });
  });

  it('marca a coleta como falha quando a leitura do Docker falha', async () => {
    const erroNoConsole = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const relatorio = await montarRelatorio(
      async () => {
        throw new Error('Docker indisponível');
      },
      metricas,
      agora,
    );

    expect(relatorio.coletaDockerOk).toBe(false);
    expect(relatorio.containers).toEqual([]);
    expect(erroNoConsole).toHaveBeenCalled();
  });

  it('marca a coleta como falha quando um container não pode ser convertido', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const relatorio = await montarRelatorio(
      async () => [
        containerValido,
        { Name: '/estranho', State: { Status: 'voando', StartedAt: '' } },
      ],
      metricas,
      agora,
    );

    expect(relatorio.coletaDockerOk).toBe(false);
    expect(relatorio.containers).toEqual([]);
  });

  it('deixa de fora os containers ignorados', async () => {
    const temporario: ContainerDocker = {
      ...containerValido,
      Name: '/agente-run-123',
      Config: { Labels: { 'com.docker.compose.oneoff': 'True' } },
    };

    const relatorio = await montarRelatorio(
      async () => [containerValido, temporario],
      metricas,
      agora,
    );

    expect(relatorio.containers.map((c) => c.nome)).toEqual(['n8n']);
  });
});
