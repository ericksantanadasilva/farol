import { describe, expect, it } from 'vitest';
import { decidirIncidente } from './incidente';
import type { Avaliacao } from './tipos';

const inicio = '2026-12-02T14:00:00.000Z';

function depoisDe(minutos: number): Date {
  return new Date(new Date(inicio).getTime() + minutos * 60 * 1000);
}

const parado: Avaliacao = { estado: 'critico', motivo: 'container_parado' };
const ok: Avaliacao = { estado: 'ok', motivo: null };
const semInfo: Avaliacao = { estado: 'sem_informacao', motivo: null };

describe('decidirIncidente', () => {
  it('marca o início de um problema novo sem abrir incidente', () => {
    const decisao = decidirIncidente(
      { problemaDesde: null, motivoAberto: null },
      parado,
      depoisDe(0),
    );
    expect(decisao).toEqual({
      problemaDesde: inicio,
      abrir: null,
      resolver: false,
    });
  });

  it('ainda não abre incidente antes de 3 minutos', () => {
    const decisao = decidirIncidente(
      { problemaDesde: inicio, motivoAberto: null },
      parado,
      depoisDe(2),
    );
    expect(decisao.abrir).toBeNull();
  });

  it('abre o incidente ao completar 3 minutos', () => {
    const decisao = decidirIncidente(
      { problemaDesde: inicio, motivoAberto: null },
      parado,
      depoisDe(3),
    );
    expect(decisao).toEqual({
      problemaDesde: inicio,
      abrir: 'container_parado',
      resolver: false,
    });
  });

  it('não abre de novo um incidente que já está aberto', () => {
    const decisao = decidirIncidente(
      { problemaDesde: inicio, motivoAberto: 'container_parado' },
      parado,
      depoisDe(10),
    );
    expect(decisao).toEqual({
      problemaDesde: inicio,
      abrir: null,
      resolver: false,
    });
  });

  it('resolve o incidente quando o recurso se recupera', () => {
    const decisao = decidirIncidente(
      { problemaDesde: inicio, motivoAberto: 'container_parado' },
      ok,
      depoisDe(5),
    );
    expect(decisao).toEqual({
      problemaDesde: null,
      abrir: null,
      resolver: true,
    });
  });

  it('não gera incidente se o problema some antes da tolerância', () => {
    const decisao = decidirIncidente(
      { problemaDesde: inicio, motivoAberto: null },
      ok,
      depoisDe(1),
    );
    expect(decisao).toEqual({
      problemaDesde: null,
      abrir: null,
      resolver: false,
    });
  });

  it('troca o incidente quando o motivo muda', () => {
    const decisao = decidirIncidente(
      { problemaDesde: inicio, motivoAberto: 'container_unhealthy' },
      parado,
      depoisDe(8),
    );
    expect(decisao).toEqual({
      problemaDesde: inicio,
      abrir: 'container_parado',
      resolver: true,
    });
  });

  it('não muda nada quando está sem informação', () => {
    const decisao = decidirIncidente(
      { problemaDesde: inicio, motivoAberto: 'container_parado' },
      semInfo,
      depoisDe(5),
    );
    expect(decisao).toEqual({
      problemaDesde: inicio,
      abrir: null,
      resolver: false,
    });
  });
});
