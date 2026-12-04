import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Confirmacao } from './hud/Confirmacao';

export interface PedidoConfirmacao {
  titulo: string;
  mensagem: string;
  textoConfirmar: string;
  destrutivo?: boolean;
  semCancelar?: boolean;
}

type Confirmar = (pedido: PedidoConfirmacao) => Promise<boolean>;

const ConfirmacaoContexto = createContext<Confirmar | null>(null);

export function ConfirmacaoProvider({ children }: { children: ReactNode }) {
  const [pedido, setPedido] = useState<PedidoConfirmacao | null>(null);
  const [aberto, setAberto] = useState(false);
  const responder = useRef<((resposta: boolean) => void) | null>(null);

  const confirmar: Confirmar = (novo) =>
    new Promise((resolve) => {
      responder.current?.(false);
      responder.current = resolve;
      setPedido(novo);
      setAberto(true);
    });

  function fechar(resposta: boolean) {
    responder.current?.(resposta);
    responder.current = null;
    setAberto(false);
  }

  return (
    <ConfirmacaoContexto.Provider value={confirmar}>
      {children}
      {pedido && (
        <Confirmacao
          visivel={aberto}
          titulo={pedido.titulo}
          mensagem={pedido.mensagem}
          textoConfirmar={pedido.textoConfirmar}
          destrutivo={pedido.destrutivo}
          aoConfirmar={() => fechar(true)}
          aoCancelar={() => fechar(false)}
          semCancelar={pedido.semCancelar}
        />
      )}
    </ConfirmacaoContexto.Provider>
  );
}

export function useConfirmar() {
  const confirmar = useContext(ConfirmacaoContexto);
  if (!confirmar) {
    throw new Error('useConfirmar precisa estar dentro do ConfirmacaoProvider');
  }
  return confirmar;
}

export function useAvisar() {
  const confirmar = useConfirmar();
  return useCallback(
    async (titulo: string, mensagem: string) => {
      await confirmar({
        titulo,
        mensagem,
        textoConfirmar: 'OK',
        semCancelar: true,
      });
    },
    [confirmar],
  );
}
