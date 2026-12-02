import type { DestinoApi } from './config';
import type { Relatorio } from './contrato';

export async function enviarRelatorio(
  destino: DestinoApi,
  relatorio: Relatorio,
  timeoutMs = 10_000,
): Promise<void> {
  const resposta = await fetch(`${destino.url}/agente/relatorios`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${destino.token}`,
    },
    body: JSON.stringify(relatorio),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!resposta.ok) {
    throw new Error(`API respondeu ${resposta.status} ao receber o relatório`);
  }
}
