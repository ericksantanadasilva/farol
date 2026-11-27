import { containersExemplo } from './docker/exemplo';
import { converterContainer } from './docker/converter';

const containers = containersExemplo.map(converterContainer);

console.log(JSON.stringify(containers, null, 2));
