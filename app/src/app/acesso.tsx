import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
} from 'react-native';
import { useBloqueio } from '../BloqueioContexto';
import { cores, fontes } from '../estilos';
import { Botao } from '../hud/Botao';
import { Campo } from '../hud/Campo';
import { TelaHud } from '../hud/TelaHud';
import { useSessao } from '../SessaoContexto';

export default function Acesso() {
  const { entrar, entrarDemo } = useSessao();
  const { liberar } = useBloqueio();
  const [apiUrl, setApiUrl] = useState('https://');
  const [chave, setChave] = useState('');
  const [nome, setNome] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function autorizar() {
    if (chave.length === 0 || nome.trim().length === 0) {
      setErro('Preencha a chave de acesso e o nome do aparelho.');
      return;
    }
    setErro(null);
    setEnviando(true);
    liberar();
    try {
      await entrar(apiUrl, chave, nome.trim());
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado');
      setEnviando(false);
    }
  }

  return (
    <TelaHud escurecer>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            gap: 12,
            paddingVertical: 24,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.hudTitulo,
              fontSize: 56,
            }}
          >
            FAROL
          </Text>
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.texto,
              fontSize: 15,
            }}
          >
            Autorize este aparelho uma única vez.
          </Text>

          <Campo
            rotulo="Endereço da API"
            value={apiUrl}
            onChangeText={setApiUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <Campo
            rotulo="Chave de acesso"
            value={chave}
            onChangeText={setChave}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Campo
            rotulo="Nome do aparelho"
            value={nome}
            onChangeText={setNome}
            placeholder="Ex.: Poco X5 Pro"
          />

          {erro && (
            <Text
              style={{
                color: cores.critico,
                fontFamily: fontes.texto,
                fontSize: 15,
              }}
            >
              {erro}
            </Text>
          )}

          <Botao
            texto="AUTORIZAR APARELHO"
            onPress={autorizar}
            carregando={enviando}
          />

          <Pressable
            onPress={() => {
              liberar();
              entrarDemo();
            }}
            style={{ alignItems: 'center', paddingVertical: 14 }}
          >
            <Text
              style={{
                color: cores.textoFraco,
                fontFamily: fontes.hud,
                fontSize: 16,
              }}
            >
              VER DEMONSTRAÇÃO
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </TelaHud>
  );
}
