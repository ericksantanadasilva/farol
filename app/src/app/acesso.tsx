import { TelaAcesso } from '../TelaAcesso';
import { useSessao } from '../SessaoContexto';

export default function Acesso() {
  const { entrar } = useSessao();
  return <TelaAcesso onEntrar={entrar} />;
}
