export type FonteContainers =
  | { tipo: 'exemplo' }
  | { tipo: 'docker'; url: string };

export interface DestinoApi {
  url: string;
  token: string;
}

export interface Config {
  fonteContainers: FonteContainers;
  caminhoDisco: string;
  intervaloMs: number;
  destino: DestinoApi;
}

function lerFonteContainers(env: NodeJS.ProcessEnv): FonteContainers {
  if (env.FAROL_USAR_EXEMPLO === 'true') {
    return { tipo: 'exemplo' };
  }

  const url = env.FAROL_DOCKER_URL;
  if (!url) {
    throw new Error('Defina FAROL_DOCKER_URL ou FAROL_USAR_EXEMPLO=true');
  }
  try {
    new URL(url);
  } catch {
    throw new Error(`FAROL_DOCKER_URL inválida: ${url}`);
  }
  return { tipo: 'docker', url: url.replace(/\/$/, '') };
}

function lerIntervaloMs(env: NodeJS.ProcessEnv): number {
  const texto = env.FAROL_INTERVALO_SEGUNDOS;
  if (!texto) {
    return 60_000;
  }
  const segundos = Number(texto);
  if (!Number.isInteger(segundos) || segundos < 5) {
    throw new Error(`FAROL_INTERVALO_SEGUNDOS inválido: ${texto}`);
  }
  return segundos * 1000;
}

function lerDestino(env: NodeJS.ProcessEnv): DestinoApi {
  const url = env.FAROL_API_URL;
  const token = env.FAROL_API_TOKEN;
  if (!url || !token) {
    throw new Error('Defina FAROL_API_URL e FAROL_API_TOKEN');
  }

  let endereco: URL;
  try {
    endereco = new URL(url);
  } catch {
    throw new Error(`FAROL_API_URL inválida: ${url}`);
  }

  const local =
    endereco.hostname === 'localhost' || endereco.hostname === '127.0.0.1';
  if (endereco.protocol !== 'https:' && !local) {
    throw new Error('FAROL_API_URL precisa usar HTTPS');
  }

  return { url: url.replace(/\/$/, ''), token };
}

export function lerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    fonteContainers: lerFonteContainers(env),
    caminhoDisco: env.FAROL_CAMINHO_DISCO || '/',
    intervaloMs: lerIntervaloMs(env),
    destino: lerDestino(env),
  };
}
