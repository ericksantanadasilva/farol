import { Modal, Pressable, Text, View } from 'react-native';
import { cores, fontes } from '../estilos';

interface Props {
  visivel: boolean;
  titulo: string;
  mensagem: string;
  textoConfirmar: string;
  destrutivo?: boolean;
  aoConfirmar: () => void;
  aoCancelar: () => void;
  semCancelar?: boolean;
}

export function Confirmacao(props: Props) {
  const corConfirmar = props.destrutivo ? cores.critico : cores.texto;

  return (
    <Modal
      transparent
      visible={props.visivel}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={props.aoCancelar}
    >
      <Pressable
        onPress={props.aoCancelar}
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: 24,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
        }}
      >
        <Pressable
          style={{
            gap: 14,
            padding: 20,
            borderRadius: 12,
            borderWidth: 2,
            borderColor: cores.borda,
            backgroundColor: cores.painel,
          }}
        >
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.hudTitulo,
              fontSize: 30,
            }}
          >
            {props.titulo.toUpperCase()}
          </Text>
          <Text
            style={{
              color: cores.texto,
              fontFamily: fontes.texto,
              fontSize: 15,
              lineHeight: 21,
            }}
          >
            {props.mensagem}
          </Text>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
            {!props.semCancelar && (
              <Pressable
                onPress={props.aoCancelar}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: 12,
                  borderRadius: 6,
                  borderWidth: 2,
                  borderColor: cores.borda,
                }}
              >
                <Text
                  style={{
                    color: cores.textoFraco,
                    fontFamily: fontes.hud,
                    fontSize: 18,
                  }}
                >
                  CANCELAR
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={props.aoConfirmar}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 12,
                borderRadius: 6,
                backgroundColor: corConfirmar,
              }}
            >
              <Text
                style={{
                  color: '#000000',
                  fontFamily: fontes.hud,
                  fontSize: 18,
                }}
              >
                {props.textoConfirmar.toUpperCase()}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
