import type { Relatorio } from '../agente/contrato';
import { classificarContainer } from './container';
import { decidirIncidente } from './incidente';
import type { EstadoRecurso } from './tipos';
import { avaliarDisco, type LimitesDisco } from './disco';

export type TipoRecurso = 'container' | 'disco' | 'url';

export interface RecursoSalvo {
  id: string;
  tipo: TipoRecurso;
  nome: string;
  problemaDesde: string | null;
  arquivado: boolean;
}

export interface IncidenteAberto {
  id: string;
  recursoId: string | null;
  motivo: string;
}

export interface EstadoFonte {
  recursos: RecursoSalvo[];
  incidentesAbertos: IncidenteAberto[];
  limitesDisco: LimitesDisco;
}

export interface AtualizacaoRecurso {
  id: string;
  novo: boolean;
  tipo: TipoRecurso;
  nome: string;
  estado: EstadoRecurso;
  detalhes?: string;
  problemaDesde: string | null;
}

export interface NovoIncidente {
  recursoId: string | null;
  motivo: string;
  gravidade: 'aviso' | 'critico';
}

export interface Plano {
  recursos: AtualizacaoRecurso[];
  abrir: NovoIncidente[];
  resolver: string[];
}

export function processarRelatorio(
  estado: EstadoFonte,
  relatorio: Relatorio,
  agora: Date,
  novoId: () => string,
): Plano {
  const plano: Plano = { recursos: [], abrir: [], resolver: [] };
  processarContainers(estado, relatorio, agora, novoId, plano);
  processarDisco(estado, relatorio, agora, novoId, plano);
  resolverSemSinal(estado, plano);
  return plano;
}

function processarContainers(
  estado: EstadoFonte,
  relatorio: Relatorio,
  agora: Date,
  novoId: () => string,
  plano: Plano,
): void {
  const salvos = estado.recursos.filter((r) => r.tipo === 'container');
  const nomes = new Set([
    ...relatorio.containers.map((c) => c.nome),
    ...salvos.filter((r) => !r.arquivado).map((r) => r.nome),
  ]);

  for (const nome of nomes) {
    const salvo = salvos.find((r) => r.nome === nome);
    if (salvo?.arquivado) {
      continue;
    }

    const container = relatorio.containers.find((c) => c.nome === nome);
    const avaliacao = classificarContainer(container, relatorio.coletaDockerOk);
    const aberto = salvo
      ? estado.incidentesAbertos.find((i) => i.recursoId === salvo.id)
      : undefined;

    const decisao = decidirIncidente(
      {
        problemaDesde: salvo?.problemaDesde ?? null,
        motivoAberto: aberto?.motivo ?? null,
      },
      avaliacao,
      agora,
    );

    const id = salvo?.id ?? novoId();
    plano.recursos.push({
      id,
      novo: !salvo,
      tipo: 'container',
      nome,
      estado: avaliacao.estado,
      detalhes: container
        ? JSON.stringify({
            estadoDocker: container.estado,
            saude: container.saude,
            iniciadoEm: container.iniciadoEm,
          })
        : undefined,
      problemaDesde: decisao.problemaDesde,
    });

    if (decisao.resolver && aberto) {
      plano.resolver.push(aberto.id);
    }
    if (decisao.abrir) {
      plano.abrir.push({
        recursoId: id,
        motivo: decisao.abrir,
        gravidade: 'critico',
      });
    }
  }
}

const NOME_DISCO = 'raiz';

function processarDisco(
  estado: EstadoFonte,
  relatorio: Relatorio,
  agora: Date,
  novoId: () => string,
  plano: Plano,
): void {
  const salvo = estado.recursos.find(
    (r) => r.tipo === 'disco' && r.nome === NOME_DISCO,
  );
  const percentual = relatorio.servidor.discoPercentual;
  if (salvo?.arquivado || (!salvo && percentual === null)) {
    return;
  }

  const abertos = salvo
    ? estado.incidentesAbertos.filter((i) => i.recursoId === salvo.id)
    : [];
  const decisao = avaliarDisco(
    percentual,
    abertos.map((i) => i.motivo),
    estado.limitesDisco,
  );

  let problemaDesde: string | null = null;
  if (decisao.estado === 'aviso' || decisao.estado === 'critico') {
    problemaDesde = salvo?.problemaDesde ?? agora.toISOString();
  } else if (decisao.estado === 'sem_informacao') {
    problemaDesde = salvo?.problemaDesde ?? null;
  }

  const id = salvo?.id ?? novoId();
  plano.recursos.push({
    id,
    novo: !salvo,
    tipo: 'disco',
    nome: NOME_DISCO,
    estado: decisao.estado,
    detalhes: percentual !== null ? JSON.stringify({ percentual }) : undefined,
    problemaDesde,
  });

  for (const motivo of decisao.resolver) {
    const incidente = abertos.find((i) => i.motivo === motivo);
    if (incidente) {
      plano.resolver.push(incidente.id);
    }
  }
  for (const motivo of decisao.abrir) {
    plano.abrir.push({
      recursoId: id,
      motivo,
      gravidade: motivo === 'disco_critico' ? 'critico' : 'aviso',
    });
  }
}

function resolverSemSinal(estado: EstadoFonte, plano: Plano): void {
  const semSinal = estado.incidentesAbertos.find(
    (i) => i.recursoId === null && i.motivo === 'sem_sinal',
  );
  if (semSinal) {
    plano.resolver.push(semSinal.id);
  }
}
