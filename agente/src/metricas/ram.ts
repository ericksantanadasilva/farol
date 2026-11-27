import { readFile } from 'node:fs/promises';

function lerValor(meminfo: string, chave: string): number {
  const linha = meminfo.split('\n').find((l) => l.startsWith(`${chave}:`));
  if (!linha) {
    throw new Error(`${chave} não encontrado no meminfo`);
  }
  const valor = Number(linha.split(/\s+/)[1]);
  if (Number.isNaN(valor)) {
    throw new Error(`Valor inválido para ${chave}`);
  }
  return valor;
}

export function calcularRamPercentual(meminfo: string): number {
  const total = lerValor(meminfo, 'MemTotal');
  const disponivel = lerValor(meminfo, 'MemAvailable');
  if (total <= 0) {
    throw new Error('MemTotal inválido');
  }
  const usado = ((total - disponivel) / total) * 100;
  return Math.round(usado * 10) / 10;
}

export async function lerRamPercentual(
  caminho = '/proc/meminfo',
): Promise<number> {
  const conteudo = await readFile(caminho, 'utf8');
  return calcularRamPercentual(conteudo);
}
