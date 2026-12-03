import { Text, TextInput, View, type TextInputProps } from 'react-native';
import { cores, fontes } from '../estilos';

interface Props extends TextInputProps {
  rotulo: string;
}

export function Campo({ rotulo, style, ...resto }: Props) {
  return (
    <View style={{ gap: 5 }}>
      <Text
        style={{
          color: cores.texto,
          fontFamily: fontes.textoForte,
          fontSize: 14,
        }}
      >
        {rotulo}
      </Text>
      <TextInput
        placeholderTextColor={cores.textoFraco}
        style={[
          {
            minHeight: 48,
            paddingHorizontal: 12,
            borderRadius: 6,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.3)',
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
            color: cores.texto,
            fontFamily: fontes.texto,
            fontSize: 15,
          },
          style,
        ]}
        {...resto}
      />
    </View>
  );
}
