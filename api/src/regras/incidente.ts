import type { Avaliacao } from './tipos';

export const TOLERANCIA_MS = 3 * 60 * 1000;

export interface SituacaoAnterior {
  problemaDesde: string | null;
  motivoAberto: string | null;
}

export interface Decisao {
  problemaDesde: string | null;
  abrir: string | null;
  resolver: boolean;
}

export function decidirIncidente(
  anterior: SituacaoAnterior,
  avaliacao: Avaliacao,
  agora: Date,
  toleranciaMs = TOLERANCIA_MS,
): Decisao {
  if (avaliacao.estado === 'sem_informacao') {
    return {
      problemaDesde: anterior.problemaDesde,
      abrir: null,
      resolver: false,
    };
  }

  if (avaliacao.motivo === null) {
    return {
      problemaDesde: null,
      abrir: null,
      resolver: anterior.motivoAberto !== null,
    };
  }

  const problemaDesde = anterior.problemaDesde ?? agora.toISOString();

  if (anterior.motivoAberto === avaliacao.motivo) {
    return { problemaDesde, abrir: null, resolver: false };
  }

  const duracao = agora.getTime() - new Date(problemaDesde).getTime();
  return {
    problemaDesde,
    abrir: duracao >= toleranciaMs ? avaliacao.motivo : null,
    resolver: anterior.motivoAberto !== null,
  };
}
