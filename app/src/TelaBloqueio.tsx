import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useBloqueio } from './BloqueioContexto';
import { cores, fontes } from './estilos';
import { Botao } from './hud/Botao';
import { TelaHud } from './hud/TelaHud';

export function TelaBloqueio() {
  const { desbloquear } = useBloqueio();

  useEffect(() => {
    desbloquear();
  }, [desbloquear]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <TelaHud escurecer>
        <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.hudTitulo,
              fontSize: 44,
            }}
          >
            FAROL
          </Text>
          <Text
            style={{ color: cores.aviso, fontFamily: fontes.hud, fontSize: 22 }}
          >
            BLOQUEADO
          </Text>
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.texto,
              fontSize: 15,
            }}
          >
            Use a digital, o rosto ou a trava do celular para continuar.
          </Text>
          <Botao texto="DESBLOQUEAR" onPress={desbloquear} />
        </View>
      </TelaHud>
    </View>
  );
}
