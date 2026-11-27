import { describe, expect, it } from 'vitest';
import { calcularRamPercentual } from './ram';

const exemplo = `MemTotal:       1000000 kB
MemFree:         100000 kB
MemAvailable:    400000 kB
Buffers:          20000 kB`;

describe('calcularRamPercentual', () => {
  it('calcula o uso a partir da memória disponível', () => {
    expect(calcularRamPercentual(exemplo)).toBe(60);
  });

  it('lança erro quando falta o MemAvailable', () => {
    const semDisponivel = 'MemTotal:       1000000 kB';
    expect(() => calcularRamPercentual(semDisponivel)).toThrow(
      'MemAvailable não encontrado no meminfo',
    );
  });
});
