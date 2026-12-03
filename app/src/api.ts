import type { Sessao } from './sessao';

const TIMEOUT_MS = 10_000;

export function normalizarUrl(url: string): string {
  const limpa = url.trim().replace(/\/+$/, '');
  if (!limpa.startsWith('https://')) {
    throw new Error('Use um endereço HTTPS');
  }
  return limpa;
}

async function requisitar(url: string, opcoes: RequestInit): Promise<Response> {
  const controle = new AbortController();
  const temporizador = setTimeout(() => controle.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...opcoes, signal: controle.signal });
  } finally {
    clearTimeout(temporizador);
  }
}

export async function criarSessao(
  apiUrl: string,
  chave: string,
  nomeAparelho: string,
): Promise<string> {
  const resposta = await requisitar(`${apiUrl}/sessoes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chave, nomeAparelho }),
  });
  if (resposta.status === 401) {
    throw new Error('Chave de acesso inválida');
  }
  if (!resposta.ok) {
    throw new Error(`A API respondeu ${resposta.status}`);
  }
  const dados = (await resposta.json()) as { token: string };
  return dados.token;
}

export async function registrarPush(
  sessao: Sessao,
  tokenPush: string,
): Promise<void> {
  const resposta = await requisitar(`${sessao.apiUrl}/aparelhos/atual/push`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessao.token}`,
    },
    body: JSON.stringify({ tokenPush }),
  });
  if (!resposta.ok) {
    throw new Error(`Falha ao registrar o push (${resposta.status})`);
  }
}

export async function encerrarSessao(sessao: Sessao): Promise<void> {
  await requisitar(`${sessao.apiUrl}/sessoes/atual`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${sessao.token}` },
  });
}

export class ErroApi extends Error {
  status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

export async function buscar<T>(sessao: Sessao, caminho: string): Promise<T> {
  const resposta = await requisitar(`${sessao.apiUrl}${caminho}`, {
    headers: { Authorization: `Bearer ${sessao.token}` },
  });
  if (!resposta.ok) {
    throw new ErroApi(resposta.status, `A API respondeu ${resposta.status}`);
  }
  return (await resposta.json()) as T;
}
