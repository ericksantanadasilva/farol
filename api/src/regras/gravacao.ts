export const INTERVALO_MINIMO_MS = 10 * 60 * 1000;

export function precisaGravar(
  mudou: boolean,
  atualizadoEm: string | null,
  agora: Date,
): boolean {
  if (mudou || atualizadoEm === null) {
    return true;
  }
  const desde = agora.getTime() - new Date(atualizadoEm).getTime();
  return desde >= INTERVALO_MINIMO_MS;
}
