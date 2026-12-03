import { afterEach, describe, expect, it, vi } from 'vitest';
import { enviarPushes } from './expo';

const mensagem = {
  titulo: 'Farol · alerta crítico',
  corpo: 'VPS Oracle: container parado',
};

function respostaExpo(data: unknown[]) {
  return new Response(JSON.stringify({ data }), { status: 200 });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('enviarPushes', () => {
  it('não chama a Expo sem envios', async () => {
    const fetchFalso = vi.fn();
    vi.stubGlobal('fetch', fetchFalso);

    expect(await enviarPushes([], 'token-de-teste')).toEqual([]);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('envia a mensagem no canal de alertas', async () => {
    const fetchFalso = vi.fn(async (_url: string, _opcoes: RequestInit) =>
      respostaExpo([{ status: 'ok' }]),
    );
    vi.stubGlobal('fetch', fetchFalso);

    await enviarPushes(
      [{ token: 'ExponentPushToken[a]', mensagem }],
      'token-de-teste',
    );

    const [, opcoes] = fetchFalso.mock.calls[0];
    const corpo = JSON.parse(String(opcoes.body));
    expect(corpo).toEqual([
      {
        to: 'ExponentPushToken[a]',
        title: 'Farol · alerta crítico',
        body: 'VPS Oracle: container parado',
        channelId: 'alertas',
        priority: 'high',
        sound: 'default',
      },
    ]);
    expect(opcoes.headers).toEqual(
      expect.objectContaining({ Authorization: 'Bearer token-de-teste' }),
    );
  });

  it('devolve os tokens que não estão mais registrados', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        respostaExpo([
          { status: 'ok' },
          { status: 'error', details: { error: 'DeviceNotRegistered' } },
        ]),
      ),
    );

    const invalidos = await enviarPushes(
      [
        { token: 'ExponentPushToken[a]', mensagem },
        { token: 'ExponentPushToken[b]', mensagem },
      ],
      'token-de-teste',
    );

    expect(invalidos).toEqual(['ExponentPushToken[b]']);
  });
});
