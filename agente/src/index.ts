import { lerConfig } from './config';
import { lerContainersDocker } from './docker/cliente';
import { containersExemplo } from './docker/exemplo';
import { coletarMetricas } from './metricas/coletar';
import { montarRelatorio } from './relatorio';
import { repetir } from './repetir';
import { enviarRelatorio } from './enviar';

const config = lerConfig();
const fonte = config.fonteContainers;

const lerContainers =
  fonte.tipo === 'docker'
    ? () => lerContainersDocker(fonte.url)
    : async () => containersExemplo;

const controle = new AbortController();
process.on('SIGTERM', () => controle.abort());
process.on('SIGINT', () => controle.abort());

console.log(
  `Agente iniciado. Coletando a cada ${config.intervaloMs / 1000} s.`,
);

await repetir(
  async () => {
    const coletadoEm = new Date();
    const metricas = await coletarMetricas(config.caminhoDisco);
    const relatorio = await montarRelatorio(
      lerContainers,
      metricas,
      coletadoEm,
    );
    await enviarRelatorio(config.destino, relatorio);
    console.log(`Relatório enviado: ${relatorio.containers.length} containers`);
  },
  config.intervaloMs,
  controle.signal,
);

console.log('Agente encerrado.');
