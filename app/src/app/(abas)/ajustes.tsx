import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { enviar } from '../../api';
import { useAcao, useConsulta } from '../../consulta';
import { cores, fontes } from '../../estilos';
import { Botao } from '../../hud/Botao';
import { Campo } from '../../hud/Campo';
import { TelaHud } from '../../hud/TelaHud';
import { useSessao } from '../../SessaoContexto';
import { useAvisar, useConfirmar } from '../../ConfirmacaoContexto';
import { tempoRelativo } from '../../tempo';
import type { Ajustes as AjustesApi, Aparelho } from '../../tipos';
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';

function Secao({ titulo }: { titulo: string }) {
  return (
    <Text
      style={{
        color: cores.textoFraco,
        fontFamily: fontes.hud,
        fontSize: 16,
        marginTop: 8,
      }}
    >
      {titulo}
    </Text>
  );
}

export default function Ajustes() {
  const { pushAtivo, sair } = useSessao();
  const avisar = useAvisar();
  const confirmar = useConfirmar();
  const ajustes = useConsulta<AjustesApi>(['ajustes'], '/ajustes', 0);
  const aparelhos = useConsulta<Aparelho[]>(['aparelhos'], '/aparelhos', 0);

  const [avisoEditado, setAviso] = useState<string | null>(null);
  const [criticoEditado, setCritico] = useState<string | null>(null);

  const aviso = avisoEditado ?? String(ajustes.data?.discoAviso ?? '');
  const critico = criticoEditado ?? String(ajustes.data?.discoCritico ?? '');

  const salvarLimites = useAcao<AjustesApi>(
    (sessao, limites) => enviar(sessao, 'PATCH', '/ajustes', limites),
    [['ajustes']],
  );

  const removerAparelho = useAcao<string>(
    (sessao, id) => enviar(sessao, 'DELETE', `/aparelhos/${id}`),
    [['aparelhos']],
  );

  function salvar() {
    salvarLimites.mutate(
      { discoAviso: Number(aviso), discoCritico: Number(critico) },
      {
        onSuccess: () => {
          setAviso(null);
          setCritico(null);
          avisar(
            'Limites salvos',
            'Os novos limites valem a partir do próximo relatório',
          );
        },
        onError: (erro) => avisar('Não deu certo', erro.message),
      },
    );
  }

  async function confirmarRemocao(aparelho: Aparelho) {
    const confirmou = await confirmar({
      titulo: `Remover ${aparelho.nome}?`,
      mensagem: 'Ele perde o acesso e para de receber alertas.',
      textoConfirmar: 'Remover',
      destrutivo: true,
    });
    if (confirmou) {
      removerAparelho.mutate(aparelho.id, {
        onError: (erro) => avisar('Não deu certo', erro.message),
      });
    }
  }

  async function confirmarSaida() {
    const confirmou = await confirmar({
      titulo: 'Sair deste aparelho?',
      mensagem: 'Para voltar, será preciso a chave de acesso.',
      textoConfirmar: 'Sair',
      destrutivo: true,
    });
    if (confirmou) {
      sair();
    }
  }

  return (
    <TelaHud escurecer>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ gap: 10, paddingTop: 8, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.hudTitulo,
              fontSize: 34,
            }}
          >
            AJUSTES
          </Text>

          <Secao titulo="ALERTAS DE DISCO" />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Campo
                rotulo="Aviso (%)"
                value={aviso}
                onChangeText={setAviso}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Campo
                rotulo="Crítico (%)"
                value={critico}
                onChangeText={setCritico}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
          </View>
          <Botao
            texto="SALVAR LIMITES"
            variante="secundario"
            onPress={salvar}
            carregando={salvarLimites.isPending}
          />

          <Secao titulo="APARELHOS" />
          <Text
            style={{
              color: pushAtivo ? cores.ok : cores.aviso,
              fontFamily: fontes.texto,
              fontSize: 13,
            }}
          >
            {pushAtivo
              ? 'Notificações ativas neste aparelho'
              : 'Notificações desativadas neste aparelho'}
          </Text>
          {aparelhos.data?.map((aparelho) => (
            <View
              key={aparelho.id}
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
                  {aparelho.nome}
                </Text>
                <Text
                  style={{
                    color: cores.textoFraco,
                    fontFamily: fontes.texto,
                    fontSize: 12,
                  }}
                >
                  {aparelho.atual
                    ? 'este aparelho'
                    : `último acesso ${tempoRelativo(aparelho.ultimoAcessoEm)}`}
                </Text>
              </View>
              {aparelho.atual ? (
                <Text
                  style={{
                    color: cores.ok,
                    fontFamily: fontes.hud,
                    fontSize: 15,
                  }}
                >
                  ATUAL
                </Text>
              ) : (
                <Text
                  onPress={() => confirmarRemocao(aparelho)}
                  suppressHighlighting
                  style={{
                    color: cores.critico,
                    fontFamily: fontes.texto,
                    fontSize: 14,
                    padding: 6,
                  }}
                >
                  Remover
                </Text>
              )}
            </View>
          ))}

          <View style={{ marginTop: 16 }}>
            <Botao
              texto="SAIR DESTE APARELHO"
              variante="perigo"
              onPress={confirmarSaida}
            />
          </View>

          <Text
            style={{
              color: cores.textoFraco,
              fontFamily: fontes.texto,
              fontSize: 12,
              textAlign: 'center',
              marginTop: 16,
            }}
          >
            Farol {Constants.expoConfig?.version} ·{' '}
            {Updates.updateId
              ? `atualização ${Updates.updateId.slice(0, 8)}`
              : 'código do build'}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </TelaHud>
  );
}
