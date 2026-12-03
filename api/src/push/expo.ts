import type { Mensagem } from '../regras/mensagens';

const URL_EXPO = 'https://exp.host/--/api/v2/push/send';
const TAMANHO_LOTE = 100;

export interface EnvioPush {
  token: string;
  mensagem: Mensagem;
}

interface TicketExpo {
  status: 'ok' | 'error';
  details?: { error?: string };
}

export async function enviarPushes(envios: EnvioPush[]): Promise<string[]> {
  const invalidos: string[] = [];

  for (let inicio = 0; inicio < envios.length; inicio += TAMANHO_LOTE) {
    const lote = envios.slice(inicio, inicio + TAMANHO_LOTE);

    const resposta = await fetch(URL_EXPO, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(
        lote.map((envio) => ({
          to: envio.token,
          title: envio.mensagem.titulo,
          body: envio.mensagem.corpo,
          channelId: 'alertas',
          priority: 'high',
          sound: 'default',
        })),
      ),
    });

    if (!resposta.ok) {
      throw new Error(`O serviço de push respondeu ${resposta.status}`);
    }

    const { data } = (await resposta.json()) as { data: TicketExpo[] };
    data.forEach((ticket, indice) => {
      if (
        ticket.status === 'error' &&
        ticket.details?.error === 'DeviceNotRegistered'
      ) {
        invalidos.push(lote[indice].token);
      }
    });
  }

  return invalidos;
}
