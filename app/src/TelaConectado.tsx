import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { cores, estilos } from './estilos';

interface Props {
  apiUrl: string;
  pushAtivo: boolean | null;
  onSair: () => Promise<void>;
}

export function TelaConectado({ apiUrl, pushAtivo, onSair }: Props) {
  const [saindo, setSaindo] = useState(false);

  let textoPush = 'Verificando notificações...';
  if (pushAtivo === true) {
    textoPush = 'Notificações ativas';
  } else if (pushAtivo === false) {
    textoPush = 'Notificações desativadas';
  }

  return (
    <View style={estilos.tela}>
      <Text style={estilos.titulo}>FAROL</Text>
      <Text style={[estilos.rotulo, { color: cores.ok }]}>
        ✓ Aparelho autorizado
      </Text>
      <Text style={estilos.texto}>{apiUrl}</Text>
      <Text
        style={[estilos.texto, { color: pushAtivo ? cores.ok : cores.erro }]}
      >
        {textoPush}
      </Text>

      <Pressable
        style={[estilos.botao, saindo && estilos.botaoDesativado]}
        onPress={() => {
          setSaindo(true);
          onSair();
        }}
        disabled={saindo}
      >
        <Text style={estilos.textoBotao}>SAIR DESTE APARELHO</Text>
      </Pressable>
    </View>
  );
}
