export type FonteContainers =
  | { tipo: 'exemplo' }
  | { tipo: 'docker'; url: string };

export interface Config {
  fonteContainers: FonteContainers;
  caminhoDisco: string;
}

export interface Config {
  fonteContainers: FonteContainers;
  caminhoDisco: string;
  intervaloMs: number;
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

export function lerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    fonteContainers: lerFonteContainers(env),
    caminhoDisco: env.FAROL_CAMINHO_DISCO || '/',
    intervaloMs: lerIntervaloMs(env),
  };
}
