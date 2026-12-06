import { router, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { enviar } from '../../api';
import { useAcao, useConsulta } from '../../consulta';
import { cores, fontes } from '../../estilos';
import { Barra } from '../../hud/Barra';
import { TelaHud } from '../../hud/TelaHud';
import { descreverRecurso, rotuloEstado } from '../../recursos';
import { tempoRelativo } from '../../tempo';
import type { DetalheFonte, RecursoDetalhe } from '../../tipos';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSessao } from '../../SessaoContexto';
import { useAvisar, useConfirmar } from '../../ConfirmacaoContexto';
import { useState } from 'react';
import { InstalarAgente } from '../../hud/InstalarAgente';
import { PainelSite } from '../../hud/PainelSite';

interface PropsLinha {
  recurso: RecursoDetalhe;
  onAlternar: () => void;
  onRemover?: () => void;
}

function LinhaRecurso({ recurso, onAlternar, onRemover }: PropsLinha) {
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
        opacity: recurso.arquivado ? 0.6 : 1,
      }}
    >
      <View
        style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: cor }}
      />
      <View style={{ flex: 1 }}>
        <Text
          numberOfLines={1}
          ellipsizeMode="middle"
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
            ? ` · com problema ${tempoRelativo(recurso.problemaDesde)}`
            : ''}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        {!recurso.arquivado && (
          <Text style={{ color: cor, fontFamily: fontes.hud, fontSize: 16 }}>
            {texto}
          </Text>
        )}
        <Pressable onPress={onAlternar} hitSlop={10}>
          <Text
            style={{
              color: cores.textoFraco,
              fontFamily: fontes.texto,
              fontSize: 12,
            }}
          >
            {recurso.arquivado ? 'Reativar' : 'Arquivar'}
          </Text>
        </Pressable>

        {recurso.arquivado && onRemover && (
          <Pressable onPress={onRemover} hitSlop={10}>
            <Text
              style={{
                color: cores.critico,
                fontFamily: fontes.texto,
                fontSize: 12,
              }}
            >
              Remover
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function daquiAUmaHora() {
  return new Date(Date.now() + 60 * 60 * 1000).toISOString();
}

export default function Fonte() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, error } = useConsulta<DetalheFonte>(
    ['fonte', id],
    `/fontes/${id}`,
  );

  const clienteQuery = useQueryClient();
  const { sessao } = useSessao();
  const confirmar = useConfirmar();
  const avisar = useAvisar();

  const arquivarFonte = useMutation({
    mutationFn: () =>
      enviar(sessao!, 'PATCH', `/fontes/${id}`, { arquivar: true }),
    onSuccess: () => {
      clienteQuery.removeQueries({ queryKey: ['fonte', id] });
      clienteQuery.invalidateQueries({ queryKey: ['status'] });
      router.back();
    },
  });

  const [novoToken, setNovoToken] = useState<string | null>(null);

  const gerarToken = useMutation({
    mutationFn: () =>
      enviar<{ token: string }>(sessao!, 'POST', `/fontes/${id}/token`),
    onSuccess: (resposta) => setNovoToken(resposta.token),
    onError: mostrarErro,
  });

  const atualizar = [['fonte', id], ['status']];

  const pausar = useAcao<string | null>(
    (sessao, ate) =>
      enviar(sessao, 'PATCH', `/fontes/${id}`, { manutencaoAte: ate }),
    atualizar,
  );

  const alternarRecurso = useAcao<RecursoDetalhe>(
    (sessao, recurso) =>
      enviar(sessao, 'PATCH', `/recursos/${recurso.id}`, {
        arquivado: !recurso.arquivado,
      }),
    atualizar,
  );

  const removerRecurso = useAcao<RecursoDetalhe>(
    (sessao, recurso) => enviar(sessao, 'DELETE', `/recursos/${recurso.id}`),
    atualizar,
  );

  async function confirmarRemocaoRecurso(recurso: RecursoDetalhe) {
    const confirmou = await confirmar({
      titulo: `Remover ${recurso.nome}?`,
      mensagem:
        'Ele sai da lista de vez, e os alertas antigos dele continuam no Histórico. Se o container ainda existir na VPS, ele volta como novo no próximo relatório.',
      textoConfirmar: 'Remover',
      destrutivo: true,
    });
    if (confirmou) {
      removerRecurso.mutate(recurso, { onError: mostrarErro });
    }
  }

  function mostrarErro(erro: Error) {
    avisar('Não deu certo', erro.message);
  }

  async function confirmarAlternancia(recurso: RecursoDetalhe) {
    const acao = recurso.arquivado ? 'Reativar' : 'Arquivar';
    const explicacao = recurso.arquivado
      ? 'Ele volta a ser vigiado no próximo relatório.'
      : 'Ele deixa de ser vigiado, e os alertas abertos dele são encerrados sem aviso.';
    const confirmou = await confirmar({
      titulo: `${acao} ${recurso.nome}?`,
      mensagem: explicacao,
      textoConfirmar: acao,
      destrutivo: !recurso.arquivado,
    });
    if (confirmou) {
      alternarRecurso.mutate(recurso, { onError: mostrarErro });
    }
  }

  function alternarManutencao() {
    if (data?.fonte.emManutencao) {
      pausar.mutate(null, { onError: mostrarErro });
      return;
    }
    pausar.mutate(daquiAUmaHora(), { onError: mostrarErro });
  }

  const ativos = data?.recursos.filter((r) => !r.arquivado) ?? [];
  const arquivados = data?.recursos.filter((r) => r.arquivado) ?? [];

  if (novoToken) {
    return (
      <InstalarAgente
        token={novoToken}
        aviso="O token antigo parou de valer. O agente desta VPS só volta a enviar dados depois que você trocar a linha abaixo."
        aoConcluir={() => setNovoToken(null)}
      />
    );
  }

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

      {isError && (
        <Text
          style={{
            color: cores.critico,
            fontFamily: fontes.texto,
            fontSize: 15,
          }}
        >
          Não foi possível carregar: {error.message}
        </Text>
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

          {data.fonte.tipo === 'http' && ativos[0] ? (
            <PainelSite recurso={ativos[0]} />
          ) : (
            <>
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
                <LinhaRecurso
                  key={r.id}
                  recurso={r}
                  onAlternar={() => confirmarAlternancia(r)}
                />
              ))}
            </>
          )}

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
                <LinhaRecurso
                  key={r.id}
                  recurso={r}
                  onAlternar={() => confirmarAlternancia(r)}
                  onRemover={() => confirmarRemocaoRecurso(r)}
                />
              ))}
            </>
          )}
          <Pressable
            onPress={alternarManutencao}
            disabled={pausar.isPending}
            style={{
              minHeight: 48,
              marginTop: 8,
              borderRadius: 6,
              borderWidth: 2,
              borderColor: cores.texto,
              backgroundColor: 'rgba(0, 0, 0, 0.55)',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pausar.isPending ? 0.5 : 1,
            }}
          >
            <Text
              style={{
                color: cores.texto,
                fontFamily: fontes.hud,
                fontSize: 18,
              }}
            >
              {data.fonte.emManutencao
                ? 'ENCERRAR MANUTENÇÃO'
                : 'PAUSAR ALERTAS POR 1 H'}
            </Text>
          </Pressable>

          {data.fonte.tipo === 'vps' && (
            <Pressable
              disabled={gerarToken.isPending}
              onPress={async () => {
                const confirmou = await confirmar({
                  titulo: 'Gerar novo token?',
                  mensagem: `O token atual de ${data.fonte.nome} para de valer na hora. O agente só volta a enviar dados depois que você atualizar o agente.env na VPS.`,
                  textoConfirmar: 'Gerar',
                  destrutivo: true,
                });
                if (confirmou) {
                  gerarToken.mutate();
                }
              }}
              style={{ alignItems: 'center', paddingVertical: 14 }}
            >
              <Text
                style={{
                  color: cores.aviso,
                  fontFamily: fontes.hud,
                  fontSize: 18,
                }}
              >
                {gerarToken.isPending ? 'GERANDO...' : 'GERAR NOVO TOKEN'}
              </Text>
            </Pressable>
          )}

          <Pressable
            disabled={arquivarFonte.isPending}
            onPress={async () => {
              const confirmou = await confirmar({
                titulo: 'Remover fonte?',
                mensagem: `${data.fonte.nome} sai do Mapa e deixa de gerar alertas. Os alertas abertos são resolvidos sem notificação.`,
                textoConfirmar: 'Remover',
                destrutivo: true,
              });
              if (confirmou) {
                arquivarFonte.mutate();
              }
            }}
            style={{ alignItems: 'center', paddingVertical: 14 }}
          >
            <Text
              style={{
                color: cores.critico,
                fontFamily: fontes.hud,
                fontSize: 18,
              }}
            >
              {arquivarFonte.isPending ? 'REMOVENDO...' : 'REMOVER FONTE'}
            </Text>
          </Pressable>

          {arquivarFonte.isError && (
            <Text
              style={{
                color: cores.critico,
                fontFamily: fontes.texto,
                fontSize: 15,
              }}
            >
              {arquivarFonte.error.message}
            </Text>
          )}
        </ScrollView>
      )}
    </TelaHud>
  );
}
