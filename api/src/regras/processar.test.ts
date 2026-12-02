import { describe, expect, it } from 'vitest';
import type { Relatorio } from '../agente/contrato';
import { processarRelatorio, type EstadoFonte } from './processar';

const inicio = '2026-12-02T14:00:00.000Z';

function depoisDe(minutos: number): Date {
  return new Date(new Date(inicio).getTime() + minutos * 60 * 1000);
}

function relatorio(
  containers: Relatorio['containers'],
  coletaDockerOk = true,
  discoPercentual: number | null = null,
): Relatorio {
  return {
    versaoContrato: 1,
    coletadoEm: inicio,
    coletaDockerOk,
    servidor: { cpuPercentual: 10, ramPercentual: 20, discoPercentual },
    containers,
  };
}

const n8nRodando = {
  nome: 'n8n',
  estado: 'running',
  saude: null,
  iniciadoEm: inicio,
} as const;

const n8nParado = { ...n8nRodando, estado: 'exited' } as const;

function geradorDeIds() {
  let contador = 0;
  return () => `novo-${++contador}`;
}

const vazio: EstadoFonte = {
  recursos: [],
  incidentesAbertos: [],
  limitesDisco: { aviso: 80, critico: 90 },
};

function comN8n(problemaDesde: string | null, arquivado = false): EstadoFonte {
  return {
    recursos: [
      { id: 'r1', tipo: 'container', nome: 'n8n', problemaDesde, arquivado },
    ],
    incidentesAbertos: [],
    limitesDisco: { aviso: 80, critico: 90 },
  };
}

describe('processarRelatorio: containers', () => {
  it('cria um recurso para um container novo', () => {
    const plano = processarRelatorio(
      vazio,
      relatorio([n8nRodando]),
      depoisDe(0),
      geradorDeIds(),
    );
    expect(plano.recursos).toEqual([
      expect.objectContaining({
        id: 'novo-1',
        novo: true,
        nome: 'n8n',
        estado: 'ok',
      }),
    ]);
    expect(plano.abrir).toEqual([]);
  });

  it('abre incidente para um container parado há 3 minutos', () => {
    const plano = processarRelatorio(
      comN8n(inicio),
      relatorio([n8nParado]),
      depoisDe(3),
      geradorDeIds(),
    );
    expect(plano.abrir).toEqual([
      { recursoId: 'r1', motivo: 'container_parado', gravidade: 'critico' },
    ]);
  });

  it('marca como ausente um container que sumiu do relatório', () => {
    const plano = processarRelatorio(
      comN8n(null),
      relatorio([]),
      depoisDe(0),
      geradorDeIds(),
    );
    expect(plano.recursos).toEqual([
      expect.objectContaining({
        id: 'r1',
        estado: 'ausente',
        problemaDesde: inicio,
      }),
    ]);
    expect(plano.recursos[0].detalhes).toBeUndefined();
  });

  it('ignora um container arquivado', () => {
    const plano = processarRelatorio(
      comN8n(null, true),
      relatorio([n8nParado]),
      depoisDe(5),
      geradorDeIds(),
    );
    expect(plano).toEqual({ recursos: [], abrir: [], resolver: [] });
  });

  it('resolve o incidente quando o container volta', () => {
    const estado: EstadoFonte = {
      ...comN8n(inicio),
      incidentesAbertos: [
        { id: 'i1', recursoId: 'r1', motivo: 'container_parado' },
      ],
    };
    const plano = processarRelatorio(
      estado,
      relatorio([n8nRodando]),
      depoisDe(6),
      geradorDeIds(),
    );
    expect(plano.resolver).toEqual(['i1']);
  });

  it('deixa os containers sem informação quando a coleta falhou', () => {
    const plano = processarRelatorio(
      comN8n(null),
      relatorio([], false),
      depoisDe(0),
      geradorDeIds(),
    );
    expect(plano.recursos).toEqual([
      expect.objectContaining({ id: 'r1', estado: 'sem_informacao' }),
    ]);
    expect(plano.abrir).toEqual([]);
  });
});

describe('processarRelatorio: disco e sinal', () => {
  it('cria o disco e abre o aviso acima de 80%', () => {
    const plano = processarRelatorio(
      vazio,
      relatorio([], true, 82),
      depoisDe(0),
      geradorDeIds(),
    );
    expect(plano.recursos).toEqual([
      expect.objectContaining({
        id: 'novo-1',
        tipo: 'disco',
        nome: 'raiz',
        estado: 'aviso',
      }),
    ]);
    expect(plano.abrir).toEqual([
      { recursoId: 'novo-1', motivo: 'disco_aviso', gravidade: 'aviso' },
    ]);
  });

  it('resolve o aviso de disco abaixo de 75%', () => {
    const estado: EstadoFonte = {
      ...vazio,
      recursos: [
        {
          id: 'd1',
          tipo: 'disco',
          nome: 'raiz',
          problemaDesde: inicio,
          arquivado: false,
        },
      ],
      incidentesAbertos: [{ id: 'i1', recursoId: 'd1', motivo: 'disco_aviso' }],
    };
    const plano = processarRelatorio(
      estado,
      relatorio([], true, 70),
      depoisDe(30),
      geradorDeIds(),
    );
    expect(plano.resolver).toEqual(['i1']);
    expect(plano.recursos[0]).toEqual(
      expect.objectContaining({ estado: 'ok', problemaDesde: null }),
    );
  });

  it('resolve o incidente de sem sinal quando chega um relatório', () => {
    const estado: EstadoFonte = {
      ...vazio,
      incidentesAbertos: [{ id: 'i9', recursoId: null, motivo: 'sem_sinal' }],
    };
    const plano = processarRelatorio(
      estado,
      relatorio([]),
      depoisDe(0),
      geradorDeIds(),
    );
    expect(plano.resolver).toEqual(['i9']);
  });
});
