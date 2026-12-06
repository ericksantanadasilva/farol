import { Text, View } from 'react-native';
import { cores, fontes } from '../estilos';
import { rotuloEstado } from '../recursos';
import { tempoRelativo } from '../tempo';
import type { RecursoDetalhe } from '../tipos';

interface DetalhesSite {
  status?: number | null;
  tempoMs?: number;
  erro?: string;
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: cores.borda,
      }}
    >
      <Text
        style={{
          color: cores.textoFraco,
          fontFamily: fontes.texto,
          fontSize: 14,
        }}
      >
        {rotulo}
      </Text>
      <Text
        style={{
          color: cores.texto,
          fontFamily: fontes.textoForte,
          fontSize: 14,
        }}
      >
        {valor}
      </Text>
    </View>
  );
}

export function PainelSite({ recurso }: { recurso: RecursoDetalhe }) {
  const { texto, cor } = rotuloEstado(recurso);
  const d = (recurso.detalhes ?? {}) as DetalhesSite;

  return (
    <View
      style={{
        padding: 16,
        borderRadius: 6,
        backgroundColor: cores.painel,
        gap: 4,
      }}
    >
      <Text style={{ color: cor, fontFamily: fontes.hudTitulo, fontSize: 40 }}>
        {texto}
      </Text>
      <Linha
        rotulo="Código HTTP"
        valor={typeof d.status === 'number' ? String(d.status) : 'sem resposta'}
      />
      <Linha
        rotulo="Tempo de resposta"
        valor={typeof d.tempoMs === 'number' ? `${d.tempoMs} ms` : '—'}
      />
      <Linha rotulo="Medido" valor={tempoRelativo(recurso.atualizadoEm)} />
      {recurso.problemaDesde && (
        <Linha
          rotulo="Com problema"
          valor={tempoRelativo(recurso.problemaDesde)}
        />
      )}
      {d.erro && (
        <Text
          style={{
            color: cores.critico,
            fontFamily: fontes.texto,
            fontSize: 14,
          }}
        >
          {d.erro}
        </Text>
      )}
    </View>
  );
}
