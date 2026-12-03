import { describe, expect, it } from 'vitest';
import { avaliarHttp, respostaOk, type SituacaoHttp } from './http';

const agora = new Date('2026-12-03T14:00:00.000Z');
const antes = '2026-12-03T13:57:00.000Z';

const limpo: SituacaoHttp = {
  falhasSeguidas: 0,
  sucessosSeguidos: 0,
  problemaDesde: null,
  motivoAberto: null,
};

describe('respostaOk', () => {
  it('aceita só respostas 2xx', () => {
    expect(respostaOk(200)).toBe(true);
    expect(respostaOk(204)).toBe(true);
    expect(respostaOk(301)).toBe(false);
    expect(respostaOk(401)).toBe(false);
    expect(respostaOk(503)).toBe(false);
    expect(respostaOk(null)).toBe(false);
  });
});

describe('avaliarHttp', () => {
  it('não abre incidente na primeira falha', () => {
    const decisao = avaliarHttp(limpo, false, agora);
    expect(decisao).toEqual({
      estado: 'critico',
      falhasSeguidas: 1,
      sucessosSeguidos: 0,
      problemaDesde: agora.toISOString(),
      abrir: null,
      resolver: false,
    });
  });

  it('abre o incidente na terceira falha seguida', () => {
    const decisao = avaliarHttp(
      { ...limpo, falhasSeguidas: 2, problemaDesde: antes },
      false,
      agora,
    );
    expect(decisao.abrir).toBe('http_falha');
    expect(decisao.problemaDesde).toBe(antes);
  });

  it('não abre de novo um incidente já aberto', () => {
    const decisao = avaliarHttp(
      {
        ...limpo,
        falhasSeguidas: 5,
        problemaDesde: antes,
        motivoAberto: 'http_falha',
      },
      false,
      agora,
    );
    expect(decisao.abrir).toBeNull();
  });

  it('zera as falhas quando o site responde', () => {
    const decisao = avaliarHttp(
      { ...limpo, falhasSeguidas: 2, problemaDesde: antes },
      true,
      agora,
    );
    expect(decisao).toEqual({
      estado: 'ok',
      falhasSeguidas: 0,
      sucessosSeguidos: 1,
      problemaDesde: null,
      abrir: null,
      resolver: false,
    });
  });

  it('espera o segundo sucesso para resolver o incidente', () => {
    const aberto = {
      ...limpo,
      falhasSeguidas: 4,
      problemaDesde: antes,
      motivoAberto: 'http_falha',
    };

    const primeiro = avaliarHttp(aberto, true, agora);
    expect(primeiro.resolver).toBe(false);
    expect(primeiro.estado).toBe('critico');

    const segundo = avaliarHttp(
      { ...aberto, falhasSeguidas: 0, sucessosSeguidos: 1 },
      true,
      agora,
    );
    expect(segundo.resolver).toBe(true);
    expect(segundo.estado).toBe('ok');
    expect(segundo.problemaDesde).toBeNull();
  });
});
