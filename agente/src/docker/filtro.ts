import type { ContainerDocker } from './tipos';

export function deveIgnorar(container: ContainerDocker): boolean {
  const etiquetas = container.Config?.Labels ?? {};
  return (
    etiquetas['com.docker.compose.oneoff'] === 'True' ||
    etiquetas['farol.ignorar'] === 'true'
  );
}
