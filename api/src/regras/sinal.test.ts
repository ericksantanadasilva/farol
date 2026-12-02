import { describe, expect, it } from 'vitest';
import { fontesSemSinal } from './sinal';

const agora = new Date('2026-12-02T15:00:00.000Z');

describe('fontesSemSinal', () => {
  it('aponta a VPS sem sinal há 3 minutos ou mais', () => {
    const fontes = [
      {
        id: 'a',
        ultimoSinalEm: '2026-12-02T14:57:00.000Z',
        semSinalAberto: false,
      },
      {
        id: 'b',
        ultimoSinalEm: '2026-12-02T14:58:30.000Z',
        semSinalAberto: false,
      },
    ];
    expect(fontesSemSinal(fontes, agora)).toEqual(['a']);
  });

  it('ignora a VPS que nunca enviou sinal', () => {
    const fontes = [{ id: 'a', ultimoSinalEm: null, semSinalAberto: false }];
    expect(fontesSemSinal(fontes, agora)).toEqual([]);
  });

  it('não repete o incidente que já está aberto', () => {
    const fontes = [
      {
        id: 'a',
        ultimoSinalEm: '2026-12-02T14:00:00.000Z',
        semSinalAberto: true,
      },
    ];
    expect(fontesSemSinal(fontes, agora)).toEqual([]);
  });
});
