import {
  focusManager,
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { buscar, ErroApi } from './api';
import { useSessao } from './SessaoContexto';
import type { Sessao } from './sessao';

export const clienteQuery = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: 1,
    },
  },
});

export function acompanharFoco() {
  const assinatura = AppState.addEventListener('change', (estado) => {
    focusManager.setFocused(estado === 'active');
  });
  return () => assinatura.remove();
}

export function useConsulta<T>(
  chave: string[],
  caminho: string,
  atualizarMs = 30_000,
) {
  const { sessao, sair } = useSessao();

  const consulta = useQuery({
    queryKey: chave,
    queryFn: () => {
      if (!sessao) {
        throw new Error('Sem sessão');
      }
      return buscar<T>(sessao, caminho);
    },
    enabled: sessao !== null,
    refetchInterval: atualizarMs,
  });

  useEffect(() => {
    if (consulta.error instanceof ErroApi && consulta.error.status === 401) {
      sair();
    }
  }, [consulta.error, sair]);

  return consulta;
}

export function useAcao<V>(
  executar: (sessao: Sessao, variaveis: V) => Promise<unknown>,
  atualizar: string[][],
) {
  const { sessao } = useSessao();
  const cliente = useQueryClient();

  return useMutation({
    mutationFn: (variaveis: V) => {
      if (!sessao) {
        throw new Error('Sem sessão');
      }
      return executar(sessao, variaveis);
    },
    onSuccess: () =>
      Promise.all(
        atualizar.map((chave) =>
          cliente.invalidateQueries({ queryKey: chave }),
        ),
      ),
  });
}
