import { afterEach, describe, expect, it, vi } from 'vitest';
import { lerContainersDocker } from './cliente';

const URL_BASE = 'http://proxy:2375';
const URL_LISTA = `${URL_BASE}/v1.44/containers/json?all=true`;

function urlInspect(id: string): string {
  return `${URL_BASE}/v1.44/containers/${id}/json`;
}

function respostaJson(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function simularDocker(rotas: Record<string, Response>) {
  const fetchFalso = vi.fn(async (url: string) => {
    const resposta = rotas[url];
    if (!resposta) {
      throw new Error(`URL inesperada: ${url}`);
    }
    return resposta;
  });
  vi.stubGlobal('fetch', fetchFalso);
  return fetchFalso;
}

const containerA = {
  Name: '/a',
  State: { Status: 'running', StartedAt: '2026-11-27T10:00:00Z' },
};

const containerB = {
  Name: '/b',
  State: { Status: 'exited', StartedAt: '2026-11-26T10:00:00Z' },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('lerContainersDocker', () => {
  it('lista os containers e inspeciona cada um', async () => {
    const fetchFalso = simularDocker({
      [URL_LISTA]: respostaJson([{ Id: 'a' }, { Id: 'b' }]),
      [urlInspect('a')]: respostaJson(containerA),
      [urlInspect('b')]: respostaJson(containerB),
    });

    const containers = await lerContainersDocker(URL_BASE);

    expect(containers).toEqual([containerA, containerB]);
    expect(fetchFalso).toHaveBeenCalledTimes(3);
  });

  it('ignora o container removido entre a lista e o inspect', async () => {
    simularDocker({
      [URL_LISTA]: respostaJson([{ Id: 'a' }, { Id: 'b' }]),
      [urlInspect('a')]: respostaJson(containerA),
      [urlInspect('b')]: respostaJson({ message: 'No such container' }, 404),
    });

    const containers = await lerContainersDocker(URL_BASE);

    expect(containers).toEqual([containerA]);
  });

  it('lança erro quando o Docker falha ao listar', async () => {
    simularDocker({
      [URL_LISTA]: respostaJson({ message: 'erro interno' }, 500),
    });

    await expect(lerContainersDocker(URL_BASE)).rejects.toThrow(
      'Docker respondeu 500 ao listar containers',
    );
  });
});
