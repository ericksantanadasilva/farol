import { afterEach, describe, expect, it, vi } from 'vitest';
import { testarUrl } from './testar';

function resposta(status: number, location?: string): Response {
  return new Response(null, {
    status,
    headers: location ? { Location: location } : {},
  });
}

function simular(respostas: Record<string, Response | Error>) {
  const fetchFalso = vi.fn(async (url: string) => {
    const r = respostas[url];
    if (!r) {
      throw new Error(`URL inesperada: ${url}`);
    }
    if (r instanceof Error) {
      throw r;
    }
    return r;
  });
  vi.stubGlobal('fetch', fetchFalso);
  return fetchFalso;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('testarUrl', () => {
  it('devolve o status de uma resposta direta', async () => {
    simular({ 'https://site.com.br/': resposta(200) });
    const r = await testarUrl('https://site.com.br/');
    expect(r.status).toBe(200);
    expect(r.erro).toBeNull();
  });

  it('segue um redirecionamento relativo', async () => {
    const fetchFalso = simular({
      'https://site.com.br/': resposta(301, '/inicio'),
      'https://site.com.br/inicio': resposta(200),
    });
    const r = await testarUrl('https://site.com.br/');
    expect(r.status).toBe(200);
    expect(fetchFalso).toHaveBeenCalledTimes(2);
  });

  it('recusa redirecionamento para HTTP', async () => {
    simular({ 'https://site.com.br/': resposta(302, 'http://site.com.br/') });
    const r = await testarUrl('https://site.com.br/');
    expect(r).toEqual(
      expect.objectContaining({ status: null, erro: 'Use um endereço HTTPS' }),
    );
  });

  it('desiste depois de redirecionamentos demais', async () => {
    simular({
      'https://a.com.br/': resposta(302, 'https://b.com.br/'),
      'https://b.com.br/': resposta(302, 'https://c.com.br/'),
      'https://c.com.br/': resposta(302, 'https://d.com.br/'),
      'https://d.com.br/': resposta(302, 'https://e.com.br/'),
    });
    const r = await testarUrl('https://a.com.br/');
    expect(r.erro).toBe('Redirecionamentos demais');
  });

  it('descreve o tempo esgotado', async () => {
    simular({
      'https://site.com.br/': new DOMException('timeout', 'TimeoutError'),
    });
    const r = await testarUrl('https://site.com.br/');
    expect(r).toEqual(
      expect.objectContaining({ status: null, erro: 'Tempo esgotado' }),
    );
  });

  it('descreve outras falhas de conexão', async () => {
    simular({ 'https://site.com.br/': new Error('ECONNREFUSED') });
    const r = await testarUrl('https://site.com.br/');
    expect(r.erro).toBe('Falha de conexão');
  });
});
