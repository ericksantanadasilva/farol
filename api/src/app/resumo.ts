export interface LinhaFonte {
  id: string;
  nome: string;
  tipo: 'vps' | 'http';
  ambiente: 'laboratorio' | 'producao';
  ultimo_sinal_em: string | null;
  cpu_percentual: number | null;
  ram_percentual: number | null;
  disco_percentual: number | null;
  manutencao_ate: string | null;
  total: number;
  ok: number;
  incidentes_abertos: number;
}

export interface FonteResumo {
  id: string;
  nome: string;
  tipo: 'vps' | 'http';
  ambiente: 'laboratorio' | 'producao';
  ultimoSinalEm: string | null;
  aguardandoSinal: boolean;
  emManutencao: boolean;
  metricas: {
    cpuPercentual: number | null;
    ramPercentual: number | null;
    discoPercentual: number | null;
  } | null;
  recursos: { total: number; ok: number };
  incidentesAbertos: number;
}

export interface Resumo {
  verificadoEm: string;
  incidentesAbertos: number;
  fontes: FonteResumo[];
}

export function montarResumo(linhas: LinhaFonte[], agora: Date): Resumo {
  const fontes = linhas.map((linha) => ({
    id: linha.id,
    nome: linha.nome,
    tipo: linha.tipo,
    ambiente: linha.ambiente,
    ultimoSinalEm: linha.ultimo_sinal_em,
    aguardandoSinal: linha.ultimo_sinal_em === null,
    emManutencao:
      linha.manutencao_ate !== null && new Date(linha.manutencao_ate) > agora,
    metricas:
      linha.tipo === 'vps'
        ? {
            cpuPercentual: linha.cpu_percentual,
            ramPercentual: linha.ram_percentual,
            discoPercentual: linha.disco_percentual,
          }
        : null,
    recursos: { total: linha.total, ok: linha.ok },
    incidentesAbertos: linha.incidentes_abertos,
  }));

  return {
    verificadoEm: agora.toISOString(),
    incidentesAbertos: fontes.reduce(
      (soma, f) => soma + f.incidentesAbertos,
      0,
    ),
    fontes,
  };
}
