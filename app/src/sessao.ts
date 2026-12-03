import * as SecureStore from 'expo-secure-store';

export interface Sessao {
  apiUrl: string;
  token: string;
}

const CHAVE = 'farol.sessao';

export async function lerSessao(): Promise<Sessao | null> {
  const texto = await SecureStore.getItemAsync(CHAVE);
  return texto ? (JSON.parse(texto) as Sessao) : null;
}

export async function salvarSessao(sessao: Sessao): Promise<void> {
  await SecureStore.setItemAsync(CHAVE, JSON.stringify(sessao));
}

export async function apagarSessao(): Promise<void> {
  await SecureStore.deleteItemAsync(CHAVE);
}
