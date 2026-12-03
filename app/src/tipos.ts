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
