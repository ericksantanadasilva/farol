import type {
  ContainerRelatorio,
  MetricasServidor,
  Relatorio,
} from './contrato';
import type { ContainerDocker } from './docker/tipos';
import { converterContainer } from './docker/converter';
import { deveIgnorar } from './docker/filtro';

export async function montarRelatorio(
  lerContainers: () => Promise<ContainerDocker[]>,
  metricas: MetricasServidor,
  agora: Date,
): Promise<Relatorio> {
  let containers: ContainerRelatorio[] = [];
  let coletaDockerOk = true;

  try {
    const lidos = await lerContainers();
    containers = lidos.filter((c) => !deveIgnorar(c)).map(converterContainer);
  } catch (erro) {
    coletaDockerOk = false;
    console.error('Falha ao coletar os containers:', erro);
  }

  return {
    versaoContrato: 1,
    coletadoEm: agora.toISOString(),
    coletaDockerOk,
    servidor: metricas,
    containers,
  };
}
