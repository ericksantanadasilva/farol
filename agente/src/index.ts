import { lerConfig } from './config';
import { lerContainersDocker } from './docker/cliente';
import { containersExemplo } from './docker/exemplo';
import { coletarMetricas } from './metricas/coletar';
import { montarRelatorio } from './relatorio';

const config = lerConfig();
const fonte = config.fonteContainers;

const lerContainers =
  fonte.tipo === 'docker'
    ? () => lerContainersDocker(fonte.url)
    : async () => containersExemplo;

const relatorio = await montarRelatorio(
  lerContainers,
  await coletarMetricas(config.caminhoDisco),
  new Date(),
);

console.log(JSON.stringify(relatorio, null, 2));
