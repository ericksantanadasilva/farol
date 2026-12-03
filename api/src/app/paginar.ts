export interface Cursor {
  antesEm: string;
  antesId: string;
}

export function paginar<T extends { id: string; abertoEm: string }>(
  linhas: T[],
  limite: number,
): { itens: T[]; proximo: Cursor | null } {
  if (linhas.length <= limite) {
    return { itens: linhas, proximo: null };
  }
  const itens = linhas.slice(0, limite);
  const ultimo = itens[itens.length - 1];
  return {
    itens,
    proximo: { antesEm: ultimo.abertoEm, antesId: ultimo.id },
  };
}
