import type { MetricasServidor } from '../contrato';
import { lerCpuPercentual } from './cpu';
import { lerDiscoPercentual } from './disco';
import { lerRamPercentual } from './ram';

export async function medir(
  nome: string,
  leitura: () => Promise<number>,
): Promise<number | null> {
  try {
    return await leitura();
  } catch (erro) {
    console.error(`Falha ao medir ${nome}:`, erro);
    return null;
  }
}

export async function coletarMetricas(
  caminhoDisco = '/',
): Promise<MetricasServidor> {
  const [cpuPercentual, ramPercentual, discoPercentual] = await Promise.all([
    medir('CPU', () => lerCpuPercentual()),
    medir('RAM', () => lerRamPercentual()),
    medir('disco', () => lerDiscoPercentual(caminhoDisco)),
  ]);

  return { cpuPercentual, ramPercentual, discoPercentual };
}
