import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { cores, estilos } from './estilos';

interface Props {
  onEntrar: (apiUrl: string, chave: string, nome: string) => Promise<void>;
}

export function TelaAcesso({ onEntrar }: Props) {
  const [apiUrl, setApiUrl] = useState('https://');
  const [chave, setChave] = useState('');
  const [nome, setNome] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const podeEnviar = !enviando && chave.length > 0 && nome.trim().length > 0;

  async function enviar() {
    setErro(null);
    setEnviando(true);
    try {
      await onEntrar(apiUrl, chave, nome.trim());
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado');
      setEnviando(false);
    }
  }

  return (
    <View style={estilos.tela}>
      <Text style={estilos.titulo}>FAROL</Text>
      <Text style={estilos.texto}>Autorize este aparelho uma única vez.</Text>

      <Text style={estilos.rotulo}>Endereço da API</Text>
      <TextInput
        style={estilos.campo}
        value={apiUrl}
        onChangeText={setApiUrl}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />

      <Text style={estilos.rotulo}>Chave de acesso</Text>
      <TextInput
        style={estilos.campo}
        value={chave}
        onChangeText={setChave}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={estilos.rotulo}>Nome do aparelho</Text>
      <TextInput
        style={estilos.campo}
        value={nome}
        onChangeText={setNome}
        placeholder="Ex.: Poco X5 Pro"
        placeholderTextColor={cores.textoFraco}
      />

      {erro && (
        <Text style={[estilos.texto, { color: cores.erro }]}>{erro}</Text>
      )}

      <Pressable
        style={[estilos.botao, !podeEnviar && estilos.botaoDesativado]}
        onPress={enviar}
        disabled={!podeEnviar}
      >
        {enviando ? (
          <ActivityIndicator color="#000000" />
        ) : (
          <Text style={estilos.textoBotao}>AUTORIZAR APARELHO</Text>
        )}
      </Pressable>
    </View>
  );
}
