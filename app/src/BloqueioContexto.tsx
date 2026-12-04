import * as LocalAuthentication from 'expo-local-authentication';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

const TEMPO_LIVRE_MS = 60_000;

interface Bloqueio {
  bloqueado: boolean;
  desbloquear: () => Promise<void>;
  liberar: () => void;
}

const BloqueioContexto = createContext<Bloqueio | null>(null);

export function BloqueioProvider({ children }: { children: ReactNode }) {
  const [bloqueado, setBloqueado] = useState(true);
  const exigir = useRef(true);
  const saiuEm = useRef<number | null>(null);

  useEffect(() => {
    LocalAuthentication.getEnrolledLevelAsync().then((nivel) => {
      if (nivel === LocalAuthentication.SecurityLevel.NONE) {
        exigir.current = false;
        setBloqueado(false);
      }
    });
  }, []);

  useEffect(() => {
    const assinatura = AppState.addEventListener('change', (estado) => {
      if (estado === 'background') {
        saiuEm.current = Date.now();
        return;
      }
      if (estado === 'active' && saiuEm.current !== null) {
        const fora = Date.now() - saiuEm.current;
        saiuEm.current = null;
        if (exigir.current && fora > TEMPO_LIVRE_MS) {
          setBloqueado(true);
        }
      }
    });
    return () => assinatura.remove();
  }, []);

  const desbloquear = useCallback(async () => {
    const resultado = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Desbloquear o Farol',
      cancelLabel: 'Cancelar',
    });
    if (resultado.success) {
      setBloqueado(false);
    }
  }, []);

  const liberar = useCallback(() => {
    setBloqueado(false);
  }, []);

  return (
    <BloqueioContexto.Provider value={{ bloqueado, desbloquear, liberar }}>
      {children}
    </BloqueioContexto.Provider>
  );
}

export function useBloqueio() {
  const bloqueio = useContext(BloqueioContexto);
  if (!bloqueio) {
    throw new Error('useBloqueio precisa estar dentro do BloqueioProvider');
  }
  return bloqueio;
}
