import type { Relatorio } from '../agente/contrato';
import { classificarContainer } from './container';
import { decidirIncidente } from './incidente';
import type { EstadoRecurso } from './tipos';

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
