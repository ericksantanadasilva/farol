import { describe, expect, it } from 'vitest';
import { montarResumo, type LinhaFonte } from './resumo';

const agora = new Date('2026-12-03T15:00:00.000Z');

const vps: LinhaFonte = {
  id: 'f1',
  nome: 'VPS Oracle',
  tipo: 'vps',
  ambiente: 'laboratorio',
  ultimo_sinal_em: '2026-12-03T14:59:30.000Z',
  cpu_percentual: 12,
  ram_percentual: 40,
  disco_percentual: 42,
  manutencao_ate: null,
  total: 19,
  ok: 18,
  incidentes_abertos: 1,
};

const site: LinhaFonte = {
  ...vps,
  id: 'f2',
  nome: 'Portfólio',
  tipo: 'http',
  ambiente: 'producao',
  cpu_percentual: null,
  ram_percentual: null,
  disco_percentual: null,
  total: 1,
  ok: 1,
  incidentes_abertos: 0,
};

describe('montarResumo', () => {
  it('soma os incidentes abertos de todas as fontes', () => {
    const resumo = montarResumo([vps, site], agora);
    expect(resumo.incidentesAbertos).toBe(1);
    expect(resumo.verificadoEm).toBe(agora.toISOString());
  });

  it('traz as métricas só para VPS', () => {
    const [primeira, segunda] = montarResumo([vps, site], agora).fontes;
    expect(primeira.metricas).toEqual({
      cpuPercentual: 12,
      ramPercentual: 40,
      discoPercentual: 42,
    });
    expect(segunda.metricas).toBeNull();
  });

  it('indica a VPS que ainda não enviou sinal', () => {
    const [fonte] = montarResumo(
      [{ ...vps, ultimo_sinal_em: null }],
      agora,
    ).fontes;
    expect(fonte.aguardandoSinal).toBe(true);
  });

  it('considera em manutenção só até o horário definido', () => {
    const futura = montarResumo(
      [{ ...vps, manutencao_ate: '2026-12-03T16:00:00.000Z' }],
      agora,
    );
    const passada = montarResumo(
      [{ ...vps, manutencao_ate: '2026-12-03T14:00:00.000Z' }],
      agora,
    );
    expect(futura.fontes[0].emManutencao).toBe(true);
    expect(passada.fontes[0].emManutencao).toBe(false);
  });
});
