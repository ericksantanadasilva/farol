import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { cores, fontes } from '../estilos';
import { Botao } from './Botao';
import { TelaHud } from './TelaHud';

interface Props {
  token: string;
  aviso: string;
  aoConcluir: () => void;
}

export function InstalarAgente({ token, aviso, aoConcluir }: Props) {
  const [copiado, setCopiado] = useState(false);
  const linha = `FAROL_API_TOKEN=${token}`;

  async function copiar() {
    await Clipboard.setStringAsync(linha);
    setCopiado(true);
  }

  const texto = { color: cores.texto, fontFamily: fontes.texto, fontSize: 15 };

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
          {aviso}
        </Text>

        <Text style={texto}>
          1. Na VPS, coloque esta linha no arquivo ~/.farol/agente.env:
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
        <Botao
          texto={copiado ? 'COPIADO' : 'COPIAR LINHA'}
          variante="secundario"
          onPress={copiar}
        />

        <Text style={texto}>
          2. Proteja o arquivo: chmod 600 ~/.farol/agente.env
        </Text>
        <Text style={texto}>
          3. Na pasta agente do repositório, rode: docker compose up -d
          --force-recreate
        </Text>
        <Text
          style={{
            color: cores.textoFraco,
            fontFamily: fontes.texto,
            fontSize: 13,
          }}
        >
          Em até um minuto a VPS aparece no Painel com os containers.
        </Text>

        <Botao texto="CONCLUÍDO" onPress={aoConcluir} />
      </ScrollView>
    </TelaHud>
  );
}
