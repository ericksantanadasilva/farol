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
    return (
      <TelaHud>
        <Text style={{ color: cores.texto, padding: 20 }}>
          Cadastrada: {criada.nome}
        </Text>
      </TelaHud>
    );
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
