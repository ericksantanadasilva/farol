import { describe, expect, it } from 'vitest';
import { paginar } from './paginar';

function itens(quantidade: number) {
  return Array.from({ length: quantidade }, (_, i) => ({
    id: `i${i}`,
    abertoEm: `2026-12-03T10:0${i}:00.000Z`,
  }));
}

describe('paginar', () => {
  it('não indica próxima página quando cabe tudo', () => {
    expect(paginar(itens(3), 3)).toEqual({ itens: itens(3), proximo: null });
  });

  it('corta no limite e aponta o cursor para o último item', () => {
    const resultado = paginar(itens(4), 3);
    expect(resultado.itens).toHaveLength(3);
    expect(resultado.proximo).toEqual({
      antesEm: '2026-12-03T10:02:00.000Z',
      antesId: 'i2',
    });
  });
});
