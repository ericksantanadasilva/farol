export type EstadoContainer =
  | 'created'
  | 'running'
  | 'paused'
  | 'restarting'
  | 'removing'
  | 'exited'
  | 'dead';

export type SaudeContainer = 'starting' | 'healthy' | 'unhealthy' | null;

export interface MetricasServidor {
  cpuPercentual: number;
  ramPercentual: number;
  discoPercentual: number;
}

export interface ContainerRelatorio {
  nome: string;
  estado: EstadoContainer;
  saude: SaudeContainer;
  iniciadoEm: string | null;
}

export interface Relatorio {
  versaoContrato: 1;
  coletadoEm: string;
  coletaDockerOk: boolean;
  servidor: MetricasServidor;
  containers: ContainerRelatorio[];
}
