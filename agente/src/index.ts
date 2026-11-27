import { containersExemplo } from './docker/exemplo';
import { montarRelatorio } from './relatorio';

const relatorio = await montarRelatorio(
  async () => containersExemplo,
  { cpuPercentual: 23, ramPercentual: 61, discoPercentual: 44 },
  new Date(),
);

console.log(JSON.stringify(relatorio, null, 2));
