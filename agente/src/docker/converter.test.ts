import { describe, expect, it } from 'vitest';
import { converterContainer } from './converter';
import type { ContainerDocker } from './tipos';

function criarContainer(
  state: Partial<ContainerDocker['State']> = {},
): ContainerDocker {
  return {
    Name: '/teste',
    State: {
      Status: 'running',
      StartedAt: '2026-11-15T10:20:31.482913771Z',
      ...state,
    },
  };
}

describe('converterContainer', () => {
  it('remove a barra do começo do nome', () => {
    const resultado = converterContainer(criarContainer());
    expect(resultado.nome).toBe('teste');
  });

  it('mantém a saúde quando o container tem healthcheck', () => {
    const resultado = converterContainer(
      criarContainer({ Health: { Status: 'unhealthy' } }),
    );
    expect(resultado.saude).toBe('unhealthy');
  });

  it('usa null quando o container não tem healthcheck', () => {
    const resultado = converterContainer(criarContainer());
    expect(resultado.saude).toBeNull();
  });

  it('usa null quando o Docker informa saúde "none"', () => {
    const resultado = converterContainer(
      criarContainer({ Health: { Status: 'none' } }),
    );
    expect(resultado.saude).toBeNull();
  });

  it('converte a data de início para ISO sem nanossegundos', () => {
    const resultado = converterContainer(criarContainer());
    expect(resultado.iniciadoEm).toBe('2026-11-15T10:20:31.482Z');
  });

  it('aceita datas com menos de 9 casas decimais', () => {
    const resultado = converterContainer(
      criarContainer({ StartedAt: '2026-10-30T04:20:44.87380585Z' }),
    );
    expect(resultado.iniciadoEm).toBe('2026-10-30T04:20:44.873Z');
  });

  it('usa null quando o container nunca rodou', () => {
    const resultado = converterContainer(
      criarContainer({ Status: 'created', StartedAt: '0001-01-01T00:00:00Z' }),
    );
    expect(resultado.iniciadoEm).toBeNull();
  });

  it('lança erro para estado desconhecido', () => {
    expect(() =>
      converterContainer(criarContainer({ Status: 'voando' })),
    ).toThrow('Estado desconhecido do Docker: voando');
  });
});
