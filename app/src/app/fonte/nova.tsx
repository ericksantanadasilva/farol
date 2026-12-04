import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enviar } from '../../api';
import { useSessao } from '../../SessaoContexto';
import { cores, fontes } from '../../estilos';
import { TelaHud } from '../../hud/TelaHud';
import { Campo } from '../../hud/Campo';
import { Botao } from '../../hud/Botao';
import type { Ambiente, FonteCriada, NovaFonte } from '../../tipos';

interface Opcao<T> {
  valor: T;
  rotulo: string;
}

function Opcoes<T extends string>(props: {
  valor: T;
  opcoes: Opcao<T>[];
  aoEscolher: (valor: T) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {props.opcoes.map((opcao) => {
        const ativa = opcao.valor === props.valor;
        return (
          <Pressable
            key={opcao.valor}
            onPress={() => props.aoEscolher(opcao.valor)}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 12,
              borderWidth: 2,
              borderColor: ativa ? cores.texto : cores.borda,
              backgroundColor: ativa ? cores.painel : 'transparent',
            }}
          >
            <Text
              style={{
                color: ativa ? cores.texto : cores.textoFraco,
                fontFamily: fontes.hud,
                fontSize: 18,
              }}
            >
              {opcao.rotulo}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Resultado({ criada }: { criada: FonteCriada }) {
  if (criada.tipo === 'http') {
    const { ok, status } = criada.teste;
    return (
      <TelaHud>
        <View
          style={{ flex: 1, justifyContent: 'center', padding: 20, gap: 16 }}
        >
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.hudTitulo,
              fontSize: 40,
            }}
          >
            {criada.nome.toUpperCase()}
          </Text>
          <Text
            style={{
              color: ok ? cores.ok : cores.aviso,
              fontFamily: fontes.hud,
              fontSize: 24,
            }}
          >
            {ok ? 'NO AR' : 'FORA DO AR'}
          </Text>
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.texto,
              fontSize: 15,
            }}
          >
            {ok
              ? `A primeira verificação respondeu ${status}.`
              : `A primeira verificação falhou (${status ?? 'sem resposta'}). O site foi cadastrado mesmo assim e continua sendo verificado a cada minuto.`}
          </Text>
          <Botao texto="VOLTAR AO MAPA" onPress={() => router.back()} />
        </View>
      </TelaHud>
    );
  }

  const linha = `FAROL_API_TOKEN=${criada.token}`;

  return (
    <TelaHud>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Text
          style={{
            color: cores.texto,
            fontFamily: fontes.hudTitulo,
            fontSize: 40,
          }}
        >
          INSTALAR AGENTE
        </Text>
        <Text
          style={{
            color: cores.aviso,
            fontFamily: fontes.textoForte,
            fontSize: 15,
          }}
        >
          A VPS {criada.nome} foi cadastrada. O token abaixo aparece só agora:
          copie antes de sair desta tela.
        </Text>

        <Text
          style={{ color: cores.texto, fontFamily: fontes.texto, fontSize: 15 }}
        >
          1. Na VPS, crie o arquivo ~/.farol/agente.env com esta linha (toque e
          segure para copiar):
        </Text>
        <Text
          selectable
          style={{
            color: cores.texto,
            backgroundColor: cores.campo,
            fontFamily: 'monospace',
            fontSize: 13,
            padding: 12,
          }}
        >
          {linha}
        </Text>

        <Text
          style={{ color: cores.texto, fontFamily: fontes.texto, fontSize: 15 }}
        >
          2. Proteja o arquivo: chmod 600 ~/.farol/agente.env
        </Text>
        <Text
          style={{ color: cores.texto, fontFamily: fontes.texto, fontSize: 15 }}
        >
          3. Na pasta agente do repositório, rode: docker compose up -d
        </Text>
        <Text
          style={{
            color: cores.textoFraco,
            fontFamily: fontes.texto,
            fontSize: 13,
          }}
        >
          Em até um minuto a VPS aparece no Mapa com os containers.
        </Text>

        <Botao texto="CONCLUÍDO" onPress={() => router.back()} />
      </ScrollView>
    </TelaHud>
  );
}

export default function TelaNovaFonte() {
  const { sessao } = useSessao();
  const clienteQuery = useQueryClient();
  const [tipo, setTipo] = useState<NovaFonte['tipo']>('vps');
  const [nome, setNome] = useState('');
  const [ambiente, setAmbiente] = useState<Ambiente>('laboratorio');
  const [url, setUrl] = useState('');
  const [criada, setCriada] = useState<FonteCriada | null>(null);

  const cadastrar = useMutation({
    mutationFn: (dados: NovaFonte) =>
      enviar<FonteCriada>(sessao!, 'POST', '/fontes', dados),
    onSuccess: (resultado) => {
      clienteQuery.invalidateQueries({ queryKey: ['status'] });
      setCriada(resultado);
    },
  });

  if (criada) {
    return <Resultado criada={criada} />;
  }

  const dados: NovaFonte =
    tipo === 'vps' ? { tipo, nome, ambiente } : { tipo, nome, ambiente, url };
  const podeEnviar =
    nome.trim() !== '' && (tipo === 'vps' || url.trim() !== '');

  return (
    <TelaHud>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={() => router.back()}>
            <Text
              style={{
                color: cores.texto,
                fontFamily: fontes.texto,
                fontSize: 20,
              }}
            >
              ‹ Voltar
            </Text>
          </Pressable>

          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.hudTitulo,
              fontSize: 44,
            }}
          >
            NOVA FONTE
          </Text>

          <Opcoes
            valor={tipo}
            aoEscolher={setTipo}
            opcoes={[
              { valor: 'vps', rotulo: 'VPS' },
              { valor: 'http', rotulo: 'SITE' },
            ]}
          />

          <Campo rotulo="Nome" value={nome} onChangeText={setNome} />

          {tipo === 'http' && (
            <Campo
              rotulo="URL"
              value={url}
              onChangeText={setUrl}
              placeholder="https://exemplo.com.br"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
          )}

          <Opcoes
            valor={ambiente}
            aoEscolher={setAmbiente}
            opcoes={[
              { valor: 'laboratorio', rotulo: 'LABORATÓRIO' },
              { valor: 'producao', rotulo: 'PRODUÇÃO' },
            ]}
          />

          {cadastrar.isError && (
            <Text
              style={{
                color: cores.critico,
                fontFamily: fontes.texto,
                fontSize: 15,
              }}
            >
              {cadastrar.error.message}
            </Text>
          )}

          <Botao
            texto={cadastrar.isPending ? 'CADASTRANDO...' : 'CADASTRAR'}
            desativado={!podeEnviar || cadastrar.isPending}
            onPress={() => cadastrar.mutate(dados)}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </TelaHud>
  );
}
