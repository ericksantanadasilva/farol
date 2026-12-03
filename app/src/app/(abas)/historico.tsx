import { useInfiniteQuery } from '@tanstack/react-query';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { buscar } from '../../api';
import { cores, fontes } from '../../estilos';
import { TelaHud } from '../../hud/TelaHud';
import { descreverMotivo } from '../../recursos';
import { useSessao } from '../../SessaoContexto';
import { dataCurta, duracao } from '../../tempo';
import type { Cursor, IncidenteHistorico, PaginaIncidentes } from '../../tipos';

function caminho(cursor: Cursor | null): string {
  if (!cursor) {
    return '/incidentes';
  }
  const parametros = new URLSearchParams({
    antesEm: cursor.antesEm,
    antesId: cursor.antesId,
  });
  return `/incidentes?${parametros.toString()}`;
}

function ItemIncidente({ incidente }: { incidente: IncidenteHistorico }) {
  const aberto = incidente.resolvidoEm === null;
  const alvo =
    incidente.recursoNome && incidente.recursoNome !== 'principal'
      ? ` · ${incidente.recursoNome}`
      : '';

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 12,
        borderRadius: 6,
        backgroundColor: cores.painel,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: cores.texto,
            fontFamily: fontes.textoForte,
            fontSize: 15,
          }}
        >
          {incidente.fonte.nome}: {descreverMotivo(incidente.motivo)}
        </Text>
        <Text
          style={{
            color: cores.textoFraco,
            fontFamily: fontes.texto,
            fontSize: 12,
          }}
        >
          {dataCurta(incidente.abertoEm)}
          {alvo}
          {incidente.resolvidoEm
            ? ` · durou ${duracao(incidente.abertoEm, incidente.resolvidoEm)}`
            : ''}
        </Text>
      </View>
      <Text
        style={{
          color: aberto ? cores.critico : cores.ok,
          fontFamily: fontes.hud,
          fontSize: 15,
        }}
      >
        {aberto ? 'ABERTO' : 'RESOLVIDO'}
      </Text>
    </View>
  );
}

export default function Historico() {
  const { sessao } = useSessao();

  const consulta = useInfiniteQuery({
    queryKey: ['incidentes'],
    queryFn: ({ pageParam }) => {
      if (!sessao) {
        throw new Error('Sem sessão');
      }
      return buscar<PaginaIncidentes>(sessao, caminho(pageParam));
    },
    initialPageParam: null as Cursor | null,
    getNextPageParam: (ultimaPagina) => ultimaPagina.proximo,
    enabled: sessao !== null,
  });

  const incidentes =
    consulta.data?.pages.flatMap((pagina) => pagina.incidentes) ?? [];

  return (
    <TelaHud escurecer>
      <FlatList
        data={incidentes}
        keyExtractor={(incidente) => incidente.id}
        renderItem={({ item }) => <ItemIncidente incidente={item} />}
        contentContainerStyle={{ gap: 8, paddingTop: 8, paddingBottom: 24 }}
        ListHeaderComponent={
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.hudTitulo,
              fontSize: 34,
            }}
          >
            HISTÓRICO
          </Text>
        }
        ListEmptyComponent={
          consulta.isPending ? (
            <ActivityIndicator color={cores.texto} />
          ) : (
            <Text
              style={{
                color: cores.textoFraco,
                fontFamily: fontes.texto,
                fontSize: 15,
              }}
            >
              Nenhum incidente registrado.
            </Text>
          )
        }
        ListFooterComponent={
          consulta.isFetchingNextPage ? (
            <ActivityIndicator color={cores.texto} />
          ) : !consulta.hasNextPage && incidentes.length > 0 ? (
            <Text
              style={{
                color: cores.textoFraco,
                fontFamily: fontes.texto,
                fontSize: 12,
                textAlign: 'center',
              }}
            >
              Os incidentes resolvidos ficam guardados por 90 dias.
            </Text>
          ) : undefined
        }
        onEndReached={() => {
          if (consulta.hasNextPage && !consulta.isFetchingNextPage) {
            consulta.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={consulta.isRefetching && !consulta.isFetchingNextPage}
            onRefresh={() => {
              consulta.refetch();
            }}
            tintColor={cores.texto}
            colors={[cores.rosa]}
          />
        }
      />
    </TelaHud>
  );
}
