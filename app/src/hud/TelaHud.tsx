import type { ReactNode } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fundo } from './Fundo';
import { cores, fontes } from '../estilos';
import { useSessao } from '../SessaoContexto';

interface Props {
  children: ReactNode;
  escurecer?: boolean;
}

export function TelaHud({ children, escurecer }: Props) {
  const { emDemo } = useSessao();

  return (
    <View style={estilos.tela}>
      <Fundo escurecer={escurecer} />
      <SafeAreaView style={estilos.conteudo} edges={['top']}>
        {emDemo && (
          <View
            style={{
              alignSelf: 'flex-start',
              paddingVertical: 4,
              paddingHorizontal: 10,
              marginBottom: 6,
              borderRadius: 4,
              backgroundColor: cores.aviso,
            }}
          >
            <Text
              style={{ color: '#000000', fontFamily: fontes.hud, fontSize: 13 }}
            >
              DEMONSTRAÇÃO · DADOS DE EXEMPLO
            </Text>
          </View>
        )}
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
