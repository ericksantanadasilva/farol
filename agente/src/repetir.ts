import { setTimeout as esperar } from 'node:timers/promises';

export async function repetir(
  tarefa: () => Promise<void>,
  intervaloMs: number,
  sinal: AbortSignal,
): Promise<void> {
  while (!sinal.aborted) {
    const inicio = Date.now();

    try {
      await tarefa();
    } catch (erro) {
      console.error('Falha no ciclo:', erro);
    }

    const restante = Math.max(0, intervaloMs - (Date.now() - inicio));
    try {
      await esperar(restante, undefined, { signal: sinal });
    } catch {
      break;
    }
  }
}
