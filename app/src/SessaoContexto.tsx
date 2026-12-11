import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  criarSessao,
  encerrarSessao,
  normalizarUrl,
  registrarPush,
} from './api';
import { obterTokenPush } from './push';
import { apagarSessao, lerSessao, salvarSessao, type Sessao } from './sessao';
import { API_DEMO, ehDemo } from './demo/respostas';

interface ValorSessao {
  sessao: Sessao | null;
  carregando: boolean;
  pushAtivo: boolean | null;
  entrar: (apiUrl: string, chave: string, nome: string) => Promise<void>;
  sair: () => Promise<void>;
  emDemo: boolean;
  entrarDemo: () => Promise<void>;
}

const Contexto = createContext<ValorSessao | null>(null);

async function ativarPush(sessao: Sessao): Promise<boolean> {
  const tokenPush = await obterTokenPush();
  if (!tokenPush) {
    return false;
  }
  await registrarPush(sessao, tokenPush);
  return true;
}

export function SessaoProvider({ children }: { children: ReactNode }) {
  const clienteQuery = useQueryClient();
  const [carregando, setCarregando] = useState(true);
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [pushAtivo, setPushAtivo] = useState<boolean | null>(null);

  useEffect(() => {
    lerSessao()
      .then(setSessao)
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    if (!sessao || ehDemo(sessao)) {
      return;
    }
    ativarPush(sessao)
      .then(setPushAtivo)
      .catch(() => setPushAtivo(false));
  }, [sessao]);

  async function entrar(apiUrl: string, chave: string, nome: string) {
    const url = normalizarUrl(apiUrl);
    const token = await criarSessao(url, chave, nome);
    const nova = { apiUrl: url, token };
    await salvarSessao(nova);
    setPushAtivo(null);
    setSessao(nova);
  }

  async function entrarDemo() {
    const nova = { apiUrl: API_DEMO, token: 'demo' };
    await salvarSessao(nova);
    setPushAtivo(null);
    setSessao(nova);
  }

  async function sair() {
    if (sessao && !ehDemo(sessao)) {
      await encerrarSessao(sessao).catch(() => {});
    }
    await apagarSessao();
    clienteQuery.clear();
    setSessao(null);
  }

  const emDemo = sessao !== null && ehDemo(sessao);

  return (
    <Contexto.Provider
      value={{
        sessao,
        carregando,
        pushAtivo: emDemo ? false : pushAtivo,
        entrar,
        entrarDemo,
        sair,
        emDemo,
      }}
    >
      {children}
    </Contexto.Provider>
  );
}

export function useSessao(): ValorSessao {
  const valor = useContext(Contexto);
  if (!valor) {
    throw new Error('useSessao precisa estar dentro do SessaoProvider');
  }
  return valor;
}
