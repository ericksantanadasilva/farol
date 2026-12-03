import { Pressable, Text, View } from 'react-native';
import { cores, fontes } from '../estilos';
import { tempoRelativo } from '../tempo';
import type { FonteResumo } from '../tipos';
import { Barra } from './Barra';

function situacao(fonte: FonteResumo): { cor: string; texto: string } {
  if (fonte.emManutencao) {
    return { cor: cores.aviso, texto: 'em manutenção' };
  }
  if (fonte.aguardandoSinal) {
    return {
      cor: cores.textoFraco,
      texto:
        fonte.tipo === 'vps' ? 'aguardando sinal' : 'aguardando verificação',
    };
  }
  if (fonte.incidentesAbertos > 0) {
    const n = fonte.incidentesAbertos;
    return {
      cor: cores.critico,
      texto: `${n} ${n === 1 ? 'alerta' : 'alertas'}`,
    };
  }
  return {
    cor: cores.ok,
    texto: `${fonte.recursos.ok}/${fonte.recursos.total} no ar`,
  };
}

interface Props {
  fonte: FonteResumo;
  onPress: () => void;
}

export function FontePainel({ fonte, onPress }: Props) {
  const { cor, texto } = situacao(fonte);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        padding: 12,
        gap: 8,
        borderRadius: 6,
        backgroundColor: cores.painel,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: cor,
          }}
        />
        <View style={{ flex: 1 }}>
          <Text
            style={{ color: cores.texto, fontFamily: fontes.hud, fontSize: 20 }}
          >
            {fonte.nome}
          </Text>
          <Text
            style={{
              color: cores.textoFraco,
              fontFamily: fontes.texto,
              fontSize: 12,
            }}
          >
            {fonte.tipo === 'vps' ? 'VPS' : 'Site'} · {texto} ·{' '}
            {tempoRelativo(fonte.ultimoSinalEm)}
          </Text>
        </View>
        {fonte.ambiente === 'producao' && (
          <Text
            style={{ color: cores.rosa, fontFamily: fontes.hud, fontSize: 13 }}
          >
            PROD
          </Text>
        )}
      </View>

      {fonte.metricas && (
        <View style={{ gap: 5 }}>
          <Barra tipo="cpu" valor={fonte.metricas.cpuPercentual} />
          <Barra tipo="ram" valor={fonte.metricas.ramPercentual} />
          <Barra tipo="disco" valor={fonte.metricas.discoPercentual} />
        </View>
      )}
    </Pressable>
  );
}
