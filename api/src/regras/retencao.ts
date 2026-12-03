export const RETENCAO_DIAS = 90;

export function inicioDaRetencao(agora: Date): string {
  const dias = RETENCAO_DIAS * 24 * 60 * 60 * 1000;
  return new Date(agora.getTime() - dias).toISOString();
}

export function horaDeLimpar(agora: Date): boolean {
  return agora.getUTCMinutes() === 0;
}
