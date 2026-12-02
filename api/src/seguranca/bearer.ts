export function lerBearer(cabecalho: string | undefined): string | null {
  if (!cabecalho?.startsWith('Bearer ')) {
    return null;
  }
  const token = cabecalho.slice(7).trim();
  return token || null;
}
