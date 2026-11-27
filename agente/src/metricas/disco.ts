import { statfs } from 'node:fs/promises';

export interface InfoDisco {
  blocos: number;
  livres: number;
  disponiveis: number;
}

export function calcularDiscoPercentual(info: InfoDisco): number {
  const usados = info.blocos - info.livres;
  const capacidade = usados + info.disponiveis;
  if (capacidade <= 0) {
    throw new Error('Capacidade do disco inválida');
  }
  return Math.round((usados / capacidade) * 1000) / 10;
}

export async function lerDiscoPercentual(caminho = '/'): Promise<number> {
  const stats = await statfs(caminho);
  return calcularDiscoPercentual({
    blocos: stats.blocks,
    livres: stats.bfree,
    disponiveis: stats.bavail,
  });
}
