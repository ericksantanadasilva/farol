import { describe, expect, it } from 'vitest';
import { relatorioSchema } from './contrato';

const relatorioValido = {
  versaoContrato: 1,
  coletadoEm: '2026-12-01T22:00:00.000Z',
  coletaDockerOk: true,
  servidor: { cpuPercentual: 12.5, ramPercentual: null, discoPercentual: 42 },
  containers: [
    {
      nome: 'n8n',
      estado: 'running',
      saude: null,
      iniciadoEm: '2026-11-23T12:00:00.000Z',
    },
  ],
};

describe('relatorioSchema', () => {
  it('aceita um relatório válido', () => {
    expect(relatorioSchema.safeParse(relatorioValido).success).toBe(true);
  });

  it('recusa um estado desconhecido', () => {
    const relatorio = {
      ...relatorioValido,
      containers: [{ ...relatorioValido.containers[0], estado: 'voando' }],
    };
    expect(relatorioSchema.safeParse(relatorio).success).toBe(false);
  });

  it('recusa percentual acima de 100', () => {
    const relatorio = {
      ...relatorioValido,
      servidor: { ...relatorioValido.servidor, cpuPercentual: 150 },
    };
    expect(relatorioSchema.safeParse(relatorio).success).toBe(false);
  });

  it('recusa outra versão do contrato', () => {
    const relatorio = { ...relatorioValido, versaoContrato: 2 };
    expect(relatorioSchema.safeParse(relatorio).success).toBe(false);
  });
});
