import { ActivityIndicator, Pressable, Text } from 'react-native';
import { cores, fontes } from '../estilos';

interface Props {
  texto: string;
  onPress: () => void;
  variante?: 'principal' | 'secundario' | 'perigo';
  carregando?: boolean;
  desativado?: boolean;
}

export function Botao({
  texto,
  onPress,
  variante = 'principal',
  carregando = false,
  desativado = false,
}: Props) {
  const principal = variante === 'principal';
  const corTexto = principal
    ? '#000000'
    : variante === 'perigo'
      ? cores.critico
      : cores.texto;
  const inativo = desativado || carregando;

  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      style={({ pressed }) => ({
        minHeight: 48,
        borderRadius: 6,
        borderWidth: principal ? 0 : 2,
        borderColor: corTexto,
        backgroundColor: principal ? cores.texto : 'rgba(0, 0, 0, 0.55)',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: inativo ? 0.45 : pressed ? 0.75 : 1,
      })}
    >
      {carregando ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <Text style={{ color: corTexto, fontFamily: fontes.hud, fontSize: 18 }}>
          {texto}
        </Text>
      )}
    </Pressable>
  );
}
