import { readFile } from 'node:fs/promises';
import { setTimeout as esperar } from 'node:timers/promises';

export interface AmostraCpu {
  ocioso: number;
  total: number;
}

export function lerAmostraCpu(stat: string): AmostraCpu {
  const linha = stat.split('\n').find((l) => l.startsWith('cpu '));
  if (!linha) {
    throw new Error('Linha cpu não encontrada no stat');
  }
  const valores = linha.trim().split(/\s+/).slice(1, 9).map(Number);
  if (valores.length < 8 || valores.some(Number.isNaN)) {
    throw new Error('Linha cpu inválida no stat');
  }
  const [user, nice, system, idle, iowait, irq, softirq, steal] = valores;
  return {
    ocioso: idle + iowait,
    total: user + nice + system + idle + iowait + irq + softirq + steal,
  };
}

export function calcularCpuPercentual(
  antes: AmostraCpu,
  depois: AmostraCpu,
): number {
  const total = depois.total - antes.total;
  const ocioso = depois.ocioso - antes.ocioso;
  if (total <= 0) {
    throw new Error('Sem variação nos contadores de CPU');
  }
  const usado = ((total - ocioso) / total) * 100;
  return Math.round(usado * 10) / 10;
}

export async function lerCpuPercentual(
  caminho = '/proc/stat',
  intervaloMs = 1000,
): Promise<number> {
  const antes = lerAmostraCpu(await readFile(caminho, 'utf8'));
  await esperar(intervaloMs);
  const depois = lerAmostraCpu(await readFile(caminho, 'utf8'));
  return calcularCpuPercentual(antes, depois);
}
