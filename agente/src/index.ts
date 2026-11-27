import { containersExemplo } from './docker/exemplo';
import { coletarMetricas } from './metricas/coletar';
import { montarRelatorio } from './relatorio';

const relatorio = await montarRelatorio(
  async () => containersExemplo,
  await coletarMetricas(),
  new Date(),
);

console.log(JSON.stringify(relatorio, null, 2));
