import { Text } from 'react-native';
import { TelaHud } from '../../hud/TelaHud';
import { cores, fontes } from '../../estilos';

export default function Mapa() {
  return (
    <TelaHud>
      <Text
        style={{
          color: cores.texto,
          fontFamily: fontes.hudTitulo,
          fontSize: 40,
        }}
      >
        FAROL
      </Text>
    </TelaHud>
  );
}
