import { describe, expect, it } from 'vitest';
import { calcularDiscoPercentual } from './disco';

describe('calcularDiscoPercentual', () => {
  it('calcula o uso desconsiderando a reserva do administrador', () => {
    const resultado = calcularDiscoPercentual({
      blocos: 1000,
      livres: 300,
      disponiveis: 250,
    });
    expect(resultado).toBe(73.7);
  });

  it('lança erro quando a capacidade é zero', () => {
    expect(() =>
      calcularDiscoPercentual({ blocos: 0, livres: 0, disponiveis: 0 }),
    ).toThrow('Capacidade do disco inválida');
  });
});
