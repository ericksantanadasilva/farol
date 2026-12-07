export async function avisarVigia(
  url: string | undefined,
  falhou = false,
): Promise<void> {
  if (!url) {
    return;
  }
  try {
    await fetch(falhou ? `${url}/fail` : url, {
      signal: AbortSignal.timeout(5000),
    });
  } catch (erro) {
    console.error('Não foi possível avisar o vigia', erro);
  }
}
