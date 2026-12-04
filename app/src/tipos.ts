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
  alertas: AlertaAberto[];
  ultimoAlertaResolvidoEm: string | null;
}

export type EstadoRecurso =
  | 'ok'
  | 'aviso'
  | 'critico'
  | 'ausente'
  | 'sem_informacao';

export interface RecursoDetalhe {
  id: string;
  tipo: 'container' | 'disco' | 'url';
  nome: string;
  estado: EstadoRecurso;
  detalhes: unknown;
  problemaDesde: string | null;
  atualizadoEm: string;
  arquivado: boolean;
}

export interface IncidenteAberto {
  id: string;
  recursoId: string | null;
  motivo: string;
  gravidade: 'aviso' | 'critico';
  abertoEm: string;
}

export interface DetalheFonte {
  fonte: {
    id: string;
    nome: string;
    tipo: 'vps' | 'http';
    ambiente: 'laboratorio' | 'producao';
    url: string | null;
    ultimoSinalEm: string | null;
    cpuPercentual: number | null;
    ramPercentual: number | null;
    manutencaoAte: string | null;
    emManutencao: boolean;
    criadaEm: string;
  };
  recursos: RecursoDetalhe[];
  incidentesAbertos: IncidenteAberto[];
}

export interface IncidenteHistorico {
  id: string;
  motivo: string;
  gravidade: 'aviso' | 'critico';
  abertoEm: string;
  resolvidoEm: string | null;
  fonte: { id: string; nome: string };
  recursoNome: string | null;
}

export interface Cursor {
  antesEm: string;
  antesId: string;
}

export interface PaginaIncidentes {
  incidentes: IncidenteHistorico[];
  proximo: Cursor | null;
}

export interface Aparelho {
  id: string;
  nome: string;
  criadoEm: string;
  ultimoAcessoEm: string;
  atual: boolean;
}

export interface Ajustes {
  discoAviso: number;
  discoCritico: number;
}

export type Ambiente = 'laboratorio' | 'producao';

export type NovaFonte =
  | { tipo: 'vps'; nome: string; ambiente: Ambiente }
  | { tipo: 'http'; nome: string; ambiente: Ambiente; url: string };

export type FonteCriada =
  | { id: string; tipo: 'vps'; nome: string; token: string }
  | {
      id: string;
      tipo: 'http';
      nome: string;
      teste: { ok: boolean; status: number | null };
    };

export interface AlertaAberto {
  id: string;
  motivo: string;
  gravidade: 'aviso' | 'critico';
  abertoEm: string;
  fonte: { id: string; nome: string };
  recursoNome: string | null;
}
