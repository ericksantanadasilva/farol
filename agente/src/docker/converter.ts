import type {
  ContainerRelatorio,
  EstadoContainer,
  SaudeContainer,
} from '../contrato';
import type { ContainerDocker } from './tipos';

const estadosValidos: EstadoContainer[] = [
  'created',
  'running',
  'paused',
  'restarting',
  'removing',
  'exited',
  'dead',
];

function converterEstado(status: string): EstadoContainer {
  const estado = estadosValidos.find((valido) => valido === status);
  if (!estado) {
    throw new Error(`Estado desconhecido do Docker: ${status}`);
  }
  return estado;
}

function converterSaude(status: string | undefined): SaudeContainer {
  if (status === 'starting' || status === 'healthy' || status === 'unhealthy') {
    return status;
  }
  return null;
}

function converterInicio(startedAt: string): string | null {
  if (startedAt.startsWith('0001-01-01')) {
    return null;
  }
  const data = new Date(startedAt);
  if (Number.isNaN(data.getTime())) {
    return null;
  }
  return data.toISOString();
}

export function converterContainer(
  container: ContainerDocker,
): ContainerRelatorio {
  return {
    nome: container.Name.replace(/^\//, ''),
    estado: converterEstado(container.State.Status),
    saude: converterSaude(container.State.Health?.Status),
    iniciadoEm: converterInicio(container.State.StartedAt),
  };
}
