import { describe, expect, it } from 'vitest';
import { calcularCpuPercentual, lerAmostraCpu } from './cpu';

describe('lerAmostraCpu', () => {
  it('soma o tempo ocioso e o total da linha cpu', () => {
    const stat = `cpu  100 0 50 800 50 0 0 0 0 0
cpu0 50 0 25 400 25 0 0 0 0 0`;
    expect(lerAmostraCpu(stat)).toEqual({ ocioso: 850, total: 1000 });
  });

  it('lança erro quando não encontra a linha cpu', () => {
    expect(() => lerAmostraCpu('intr 12345')).toThrow(
      'Linha cpu não encontrada no stat',
    );
  });
});

describe('calcularCpuPercentual', () => {
  it('calcula o uso pela diferença entre duas amostras', () => {
    const antes = { ocioso: 850, total: 1000 };
    const depois = { ocioso: 1600, total: 1900 };
    expect(calcularCpuPercentual(antes, depois)).toBe(16.7);
  });

  it('lança erro quando os contadores não mudaram', () => {
    const amostra = { ocioso: 850, total: 1000 };
    expect(() => calcularCpuPercentual(amostra, amostra)).toThrow(
      'Sem variação nos contadores de CPU',
    );
  });
});
