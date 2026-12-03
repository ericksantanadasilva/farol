import type { EstadoRecurso } from './tipos';

export const FALHAS_PARA_ALERTAR = 3;
export const SUCESSOS_PARA_RECUPERAR = 2;

export interface SituacaoHttp {
  falhasSeguidas: number;
  sucessosSeguidos: number;
  problemaDesde: string | null;
  motivoAberto: string | null;
}

export interface DecisaoHttp {
  estado: EstadoRecurso;
  falhasSeguidas: number;
  sucessosSeguidos: number;
  problemaDesde: string | null;
  abrir: string | null;
  resolver: boolean;
}

export function respostaOk(status: number | null): boolean {
  return status !== null && status >= 200 && status < 300;
}

export function avaliarHttp(
  anterior: SituacaoHttp,
  ok: boolean,
  agora: Date,
): DecisaoHttp {
  if (ok) {
    const sucessosSeguidos = anterior.sucessosSeguidos + 1;
    const aberto = anterior.motivoAberto !== null;
    const resolver = aberto && sucessosSeguidos >= SUCESSOS_PARA_RECUPERAR;
    const aindaEmIncidente = aberto && !resolver;

    return {
      estado: aindaEmIncidente ? 'critico' : 'ok',
      falhasSeguidas: 0,
      sucessosSeguidos,
      problemaDesde: aindaEmIncidente ? anterior.problemaDesde : null,
      abrir: null,
      resolver,
    };
  }

  const falhasSeguidas = anterior.falhasSeguidas + 1;
  return {
    estado: 'critico',
    falhasSeguidas,
    sucessosSeguidos: 0,
    problemaDesde: anterior.problemaDesde ?? agora.toISOString(),
    abrir:
      anterior.motivoAberto === null && falhasSeguidas >= FALHAS_PARA_ALERTAR
        ? 'http_falha'
        : null,
    resolver: false,
  };
}
