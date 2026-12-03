import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { cores, fontes } from '../../estilos';
import { TelaHud } from '../../hud/TelaHud';

export default function Fonte() {
  const { id } = useLocalSearchParams<{ id: string }>();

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
      <Text
        style={{ color: cores.texto, fontFamily: fontes.hud, fontSize: 20 }}
      >
        {id}
      </Text>
    </TelaHud>
  );
}
