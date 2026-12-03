import { router, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useConsulta } from '../../consulta';
import { cores, fontes } from '../../estilos';
import { Barra } from '../../hud/Barra';
import { TelaHud } from '../../hud/TelaHud';
import { descreverRecurso, rotuloEstado } from '../../recursos';
import { tempoRelativo } from '../../tempo';
import type { DetalheFonte, RecursoDetalhe } from '../../tipos';

function LinhaRecurso({ recurso }: { recurso: RecursoDetalhe }) {
  const { texto, cor } = rotuloEstado(recurso);
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 10,
        borderRadius: 6,
        backgroundColor: cores.painel,
      }}
    >
      <View
        style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: cor }}
      />
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: cores.texto,
            fontFamily: fontes.textoForte,
            fontSize: 15,
          }}
        >
          {recurso.nome}
        </Text>
        <Text
          style={{
            color: cores.textoFraco,
            fontFamily: fontes.texto,
            fontSize: 12,
          }}
        >
          {descreverRecurso(recurso)}
          {recurso.problemaDesde
            ? ` · desde ${tempoRelativo(recurso.problemaDesde)}`
            : ''}
        </Text>
      </View>
      <Text style={{ color: cor, fontFamily: fontes.hud, fontSize: 16 }}>
        {texto}
      </Text>
    </View>
  );
}

export default function Fonte() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending } = useConsulta<DetalheFonte>(
    ['fonte', id],
    `/fontes/${id}`,
  );

  const ativos = data?.recursos.filter((r) => !r.arquivado) ?? [];
  const arquivados = data?.recursos.filter((r) => r.arquivado) ?? [];

  return (
    <TelaHud escurecer>
      <Pressable
        onPress={() => router.back()}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text
          style={{ color: cores.texto, fontFamily: fontes.texto, fontSize: 15 }}
        >
          ‹ Voltar
        </Text>
      </Pressable>

      {isPending && (
        <ActivityIndicator color={cores.texto} style={{ flex: 1 }} />
      )}

      {data && (
        <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 24 }}>
          <View>
            <Text
              style={{
                color: cores.texto,
                fontFamily: fontes.hudTitulo,
                fontSize: 34,
              }}
            >
              {data.fonte.nome.toUpperCase()}
            </Text>
            <Text
              style={{
                color: cores.textoFraco,
                fontFamily: fontes.texto,
                fontSize: 13,
              }}
            >
              {data.fonte.tipo === 'vps' ? 'VPS' : data.fonte.url} ·{' '}
              {data.fonte.ambiente === 'producao' ? 'produção' : 'laboratório'}{' '}
              · {data.fonte.tipo === 'vps' ? 'último sinal' : 'verificado'}{' '}
              {tempoRelativo(data.fonte.ultimoSinalEm)}
            </Text>
          </View>

          {data.fonte.emManutencao && data.fonte.manutencaoAte && (
            <View
              style={{
                padding: 10,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: cores.aviso,
              }}
            >
              <Text
                style={{
                  color: cores.aviso,
                  fontFamily: fontes.hud,
                  fontSize: 16,
                }}
              >
                EM MANUTENÇÃO ATÉ{' '}
                {new Date(data.fonte.manutencaoAte).toLocaleTimeString(
                  'pt-BR',
                  {
                    hour: '2-digit',
                    minute: '2-digit',
                  },
                )}
              </Text>
            </View>
          )}

          {data.fonte.tipo === 'vps' && (
            <View style={{ gap: 5 }}>
              <Barra tipo="cpu" valor={data.fonte.cpuPercentual} />
              <Barra tipo="ram" valor={data.fonte.ramPercentual} />
            </View>
          )}

          <Text
            style={{
              color: cores.textoFraco,
              fontFamily: fontes.hud,
              fontSize: 16,
            }}
          >
            RECURSOS · {data.incidentesAbertos.length} ALERTAS ABERTOS
          </Text>
          {ativos.map((r) => (
            <LinhaRecurso key={r.id} recurso={r} />
          ))}

          {arquivados.length > 0 && (
            <>
              <Text
                style={{
                  color: cores.textoFraco,
                  fontFamily: fontes.hud,
                  fontSize: 16,
                }}
              >
                ARQUIVADOS
              </Text>
              {arquivados.map((r) => (
                <LinhaRecurso key={r.id} recurso={r} />
              ))}
            </>
          )}
        </ScrollView>
      )}
    </TelaHud>
  );
}
