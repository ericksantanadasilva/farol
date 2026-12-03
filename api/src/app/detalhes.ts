export function lerDetalhes(texto: string | null): unknown {
  if (texto === null) {
    return null;
  }
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}
