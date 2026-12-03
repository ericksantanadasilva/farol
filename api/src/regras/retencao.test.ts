import { describe, expect, it } from 'vitest';
import { horaDeLimpar, inicioDaRetencao } from './retencao';

describe('inicioDaRetencao', () => {
  it('volta 90 dias no tempo', () => {
    expect(inicioDaRetencao(new Date('2026-12-03T15:00:00.000Z'))).toBe(
      '2026-09-04T15:00:00.000Z',
    );
  });
});

describe('horaDeLimpar', () => {
  it('limpa só no minuto zero de cada hora', () => {
    expect(horaDeLimpar(new Date('2026-12-03T15:00:30.000Z'))).toBe(true);
    expect(horaDeLimpar(new Date('2026-12-03T15:01:00.000Z'))).toBe(false);
  });
});
