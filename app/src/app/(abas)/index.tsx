import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useConsulta } from '../../consulta';
import { cores, fontes } from '../../estilos';
import { Estrelas } from '../../hud/Estrelas';
import { FontePainel } from '../../hud/FontePainel';
import { TelaHud } from '../../hud/TelaHud';
import { tempoRelativo } from '../../tempo';
import type { Resumo } from '../../tipos';
import { FaixaObjetivo } from '../../hud/FaixaObjetivo';

const sombra = {
  textShadowColor: '#000000',
  textShadowRadius: 4,
  textShadowOffset: { width: 0, height: 1 },
};

export default function Mapa() {
  const { data, isPending, isError, isRefetching, refetch, dataUpdatedAt } =
    useConsulta<Resumo>(['status'], '/status');

  if (isPending) {
    return (
      <TelaHud>
        <ActivityIndicator color={cores.texto} style={{ flex: 1 }} />
      </TelaHud>
    );
  }

  if (!data) {
    return (
      <TelaHud escurecer>
        <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
          <Text
            style={[
              {
                color: cores.aviso,
                fontFamily: fontes.hudTitulo,
                fontSize: 34,
              },
              sombra,
            ]}
          >
            SEM CONEXÃO
          </Text>
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.texto,
              fontSize: 15,
            }}
          >
            Não foi possível falar com a API.
          </Text>
          <Pressable
            onPress={() => refetch()}
            style={{
              minHeight: 48,
              borderRadius: 6,
              backgroundColor: cores.texto,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{ color: '#000000', fontFamily: fontes.hud, fontSize: 19 }}
            >
              TENTAR DE NOVO
            </Text>
          </Pressable>
        </View>
      </TelaHud>
    );
  }

  const total = data.fontes.reduce((soma, f) => soma + f.recursos.total, 0);
  const noAr = data.fontes.reduce((soma, f) => soma + f.recursos.ok, 0);

  return (
    <TelaHud>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingTop: 8, paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={cores.texto}
            colors={[cores.rosa]}
          />
        }
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Text
              style={[
                {
                  color: cores.texto,
                  fontFamily: fontes.hudTitulo,
                  fontSize: 36,
                },
                sombra,
              ]}
            >
              FAROL
            </Text>
            <Text
              style={[
                { color: cores.texto, fontFamily: fontes.texto, fontSize: 12 },
                sombra,
              ]}
            >
              {isError ? 'sem conexão · dados de ' : 'atualizado '}
              {tempoRelativo(dataUpdatedAt)}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Estrelas nivel={data.incidentesAbertos} />
            <Text
              style={[
                { color: cores.texto, fontFamily: fontes.hud, fontSize: 30 },
                sombra,
              ]}
            >
              {noAr}
              <Text style={{ fontSize: 19, color: cores.textoFraco }}>
                {' '}
                / {total}
              </Text>
            </Text>
            <Text
              style={[
                { color: cores.texto, fontFamily: fontes.hud, fontSize: 13 },
                sombra,
              ]}
            >
              NO AR
            </Text>
          </View>
        </View>

        <FaixaObjetivo
          alertas={data.alertas}
          ultimoResolvidoEm={data.ultimoAlertaResolvidoEm}
        />

        {isError && (
          <View
            style={{
              padding: 12,
              borderRadius: 6,
              borderWidth: 2,
              borderStyle: 'dashed',
              borderColor: cores.aviso,
              backgroundColor: cores.painel,
            }}
          >
            <Text
              style={{
                color: cores.aviso,
                fontFamily: fontes.hudTitulo,
                fontSize: 26,
              }}
            >
              SEM INFORMAÇÃO
            </Text>
            <Text
              style={{
                color: cores.texto,
                fontFamily: fontes.texto,
                fontSize: 13,
              }}
            >
              A última atualização falhou. Os dados abaixo podem estar
              desatualizados.
            </Text>
          </View>
        )}

        {data.fontes.length === 0 && (
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.texto,
              fontSize: 15,
            }}
          >
            Nenhuma fonte cadastrada ainda.
          </Text>
        )}

        {data.fontes.map((fonte) => (
          <FontePainel
            key={fonte.id}
            fonte={fonte}
            onPress={() => router.push(`/fonte/${fonte.id}`)}
          />
        ))}
        <Pressable
          onPress={() => router.push('/fonte/nova')}
          style={{
            alignItems: 'center',
            paddingVertical: 20,
            borderWidth: 2,
            borderStyle: 'dashed',
            borderColor: cores.borda,
            borderRadius: 12,
          }}
        >
          <Text
            style={{
              color: cores.textoFraco,
              fontFamily: fontes.hud,
              fontSize: 20,
            }}
          >
            + NOVA FONTE
          </Text>
        </Pressable>
      </ScrollView>
    </TelaHud>
  );
}
