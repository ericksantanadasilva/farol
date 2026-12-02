import { describe, expect, it } from 'vitest';
import { classificarContainer } from './container';

function container(estado: string, saude: string | null = null) {
  return {
    nome: 'n8n',
    estado,
    saude,
    iniciadoEm: '2026-12-01T10:00:00.000Z',
  } as Parameters<typeof classificarContainer>[0];
}

describe('classificarContainer', () => {
  it('considera ok um container rodando sem healthcheck', () => {
    expect(classificarContainer(container('running'), true)).toEqual({
      estado: 'ok',
      motivo: null,
    });
  });

  it('considera ok um container rodando e iniciando o healthcheck', () => {
    expect(
      classificarContainer(container('running', 'starting'), true).estado,
    ).toBe('ok');
  });

  it('marca como crítico um container parado', () => {
    expect(classificarContainer(container('exited'), true)).toEqual({
      estado: 'critico',
      motivo: 'container_parado',
    });
  });

  it('ignora a saúde de um container parado', () => {
    expect(
      classificarContainer(container('exited', 'unhealthy'), true).motivo,
    ).toBe('container_parado');
  });

  it('marca como crítico um container rodando unhealthy', () => {
    expect(
      classificarContainer(container('running', 'unhealthy'), true),
    ).toEqual({
      estado: 'critico',
      motivo: 'container_unhealthy',
    });
  });

  it('marca como ausente um container que não veio no relatório', () => {
    expect(classificarContainer(undefined, true)).toEqual({
      estado: 'ausente',
      motivo: 'container_ausente',
    });
  });

  it('fica sem informação quando a coleta do Docker falhou', () => {
    expect(classificarContainer(undefined, false)).toEqual({
      estado: 'sem_informacao',
      motivo: null,
    });
  });
});
