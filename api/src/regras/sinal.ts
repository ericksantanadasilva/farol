import { TOLERANCIA_MS } from './incidente';

export interface FonteSinal {
  id: string;
  ultimoSinalEm: string | null;
  semSinalAberto: boolean;
}

export function fontesSemSinal(
  fontes: FonteSinal[],
  agora: Date,
  toleranciaMs = TOLERANCIA_MS,
): string[] {
  return fontes
    .filter((fonte) => {
      if (fonte.ultimoSinalEm === null || fonte.semSinalAberto) {
        return false;
      }
      const silencio =
        agora.getTime() - new Date(fonte.ultimoSinalEm).getTime();
      return silencio >= toleranciaMs;
    })
    .map((fonte) => fonte.id);
}
