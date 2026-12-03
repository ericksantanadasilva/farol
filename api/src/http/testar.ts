import { validarDestino } from './destino';

export const TIMEOUT_MS = 10_000;
export const MAX_REDIRECIONAMENTOS = 3;

export interface ResultadoTeste {
  status: number | null;
  tempoMs: number;
  erro: string | null;
}

function descreverErro(erro: unknown): string {
  if (erro instanceof Error && erro.name === 'TimeoutError') {
    return 'Tempo esgotado';
  }
  return 'Falha de conexão';
}

export async function testarUrl(
  url: string,
  timeoutMs = TIMEOUT_MS,
): Promise<ResultadoTeste> {
  const inicio = Date.now();
  const sinal = AbortSignal.timeout(timeoutMs);
  const resultado = (
    status: number | null,
    erro: string | null,
  ): ResultadoTeste => ({
    status,
    tempoMs: Date.now() - inicio,
    erro,
  });

  let atual = url;
  try {
    for (let saltos = 0; saltos <= MAX_REDIRECIONAMENTOS; saltos++) {
      const erroDestino = validarDestino(atual);
      if (erroDestino) {
        return resultado(null, erroDestino);
      }

      const resposta = await fetch(atual, {
        redirect: 'manual',
        signal: sinal,
        headers: { 'User-Agent': 'Farol/1.0' },
      });
      await resposta.body?.cancel();

      const local = resposta.headers.get('Location');
      if (resposta.status >= 300 && resposta.status < 400 && local) {
        atual = new URL(local, atual).toString();
        continue;
      }

      return resultado(resposta.status, null);
    }
    return resultado(null, 'Redirecionamentos demais');
  } catch (erro) {
    return resultado(null, descreverErro(erro));
  }
}
