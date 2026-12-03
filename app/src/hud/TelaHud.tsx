import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fundo } from './Fundo';

interface Props {
  children: ReactNode;
  escurecer?: boolean;
}

export function TelaHud({ children, escurecer }: Props) {
  return (
    <View style={estilos.tela}>
      <Fundo escurecer={escurecer} />
      <SafeAreaView style={estilos.conteudo} edges={['top']}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#0b0814',
  },
  conteudo: {
    flex: 1,
    paddingHorizontal: 14,
  },
});
