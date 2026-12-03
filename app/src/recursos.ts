import { cores } from './estilos';
import type { RecursoDetalhe } from './tipos';

export function rotuloEstado(recurso: RecursoDetalhe): {
  texto: string;
  cor: string;
} {
  switch (recurso.estado) {
    case 'ok':
      return { texto: 'NO AR', cor: cores.ok };
    case 'aviso':
      return { texto: 'AVISO', cor: cores.aviso };
    case 'ausente':
      return { texto: 'SUMIU', cor: cores.critico };
    case 'sem_informacao':
      return { texto: 'SEM INFO', cor: cores.textoFraco };
    case 'critico':
      if (recurso.tipo === 'container') {
        return { texto: 'CAIU', cor: cores.critico };
      }
      if (recurso.tipo === 'url') {
        return { texto: 'FORA', cor: cores.critico };
      }
      return { texto: 'CRÍTICO', cor: cores.critico };
  }
}

export function descreverRecurso(recurso: RecursoDetalhe): string {
  const d =
    typeof recurso.detalhes === 'object' && recurso.detalhes !== null
      ? (recurso.detalhes as Record<string, unknown>)
      : {};

  if (recurso.tipo === 'container') {
    const estado =
      typeof d.estadoDocker === 'string' ? d.estadoDocker : 'desconhecido';
    return typeof d.saude === 'string' ? `${estado} · ${d.saude}` : estado;
  }
  if (recurso.tipo === 'disco') {
    return typeof d.percentual === 'number'
      ? `${Math.round(d.percentual)}% usado`
      : 'sem leitura';
  }
  if (typeof d.status === 'number') {
    return `HTTP ${d.status} · ${d.tempoMs} ms`;
  }
  return typeof d.erro === 'string' ? d.erro : 'sem leitura';
}

const DESCRICOES: Record<string, string> = {
  container_parado: 'container parado',
  container_unhealthy: 'falha no healthcheck',
  container_ausente: 'container sumiu',
  disco_aviso: 'disco acima do aviso',
  disco_critico: 'disco acima do crítico',
  sem_sinal: 'sem sinal',
  http_falha: 'site sem resposta',
};

export function descreverMotivo(motivo: string): string {
  return DESCRICOES[motivo] ?? 'problema detectado';
}
