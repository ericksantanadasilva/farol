import { TelaConectado } from '../../TelaConectado';
import { useSessao } from '../../SessaoContexto';

export default function Ajustes() {
  const { sessao, pushAtivo, sair } = useSessao();
  return (
    <TelaConectado
      apiUrl={sessao?.apiUrl ?? ''}
      pushAtivo={pushAtivo}
      onSair={sair}
    />
  );
}
