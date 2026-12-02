import type { EstadoRecurso } from './tipos';

export const MARGEM_RECUPERACAO = 5;

export interface LimitesDisco {
  aviso: number;
  critico: number;
}

export interface DecisaoDisco {
  estado: EstadoRecurso;
  abrir: string[];
  resolver: string[];
}

export function avaliarDisco(
  percentual: number | null,
  abertos: string[],
  limites: LimitesDisco,
): DecisaoDisco {
  if (percentual === null) {
    return { estado: 'sem_informacao', abrir: [], resolver: [] };
  }

  const niveis = [
    { motivo: 'disco_aviso', limite: limites.aviso },
    { motivo: 'disco_critico', limite: limites.critico },
  ];

  const abrir: string[] = [];
  const resolver: string[] = [];
  const ativos: string[] = [];

  for (const nivel of niveis) {
    const aberto = abertos.includes(nivel.motivo);

    if (!aberto && percentual >= nivel.limite) {
      abrir.push(nivel.motivo);
      ativos.push(nivel.motivo);
    } else if (aberto && percentual < nivel.limite - MARGEM_RECUPERACAO) {
      resolver.push(nivel.motivo);
    } else if (aberto) {
      ativos.push(nivel.motivo);
    }
  }

  let estado: EstadoRecurso = 'ok';
  if (ativos.includes('disco_critico')) {
    estado = 'critico';
  } else if (ativos.includes('disco_aviso')) {
    estado = 'aviso';
  }

  return { estado, abrir, resolver };
}
