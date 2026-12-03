import { describe, expect, it } from 'vitest';
import { lerDetalhes } from './detalhes';

describe('lerDetalhes', () => {
  it('converte o JSON guardado', () => {
    expect(lerDetalhes('{"percentual":42}')).toEqual({ percentual: 42 });
  });

  it('devolve null sem detalhes', () => {
    expect(lerDetalhes(null)).toBeNull();
  });

  it('devolve null para um texto corrompido', () => {
    expect(lerDetalhes('{quebrado')).toBeNull();
  });
});
