import type { Relatorio } from '../agente/contrato';
import type { Avaliacao } from './tipos';

type ContainerRelatorio = Relatorio['containers'][number];

export function classificarContainer(
  container: ContainerRelatorio | undefined,
  coletaDockerOk: boolean,
): Avaliacao {
  if (!coletaDockerOk) {
    return { estado: 'sem_informacao', motivo: null };
  }
  if (!container) {
    return { estado: 'ausente', motivo: 'container_ausente' };
  }
  if (container.estado !== 'running') {
    return { estado: 'critico', motivo: 'container_parado' };
  }
  if (container.saude === 'unhealthy') {
    return { estado: 'critico', motivo: 'container_unhealthy' };
  }
  return { estado: 'ok', motivo: null };
}
