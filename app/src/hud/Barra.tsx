import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { cores, fontes } from '../estilos';

const ICONES = {
  cpu: 'M12 21C-6 9 5-2 12 6c7-8 18 3 0 15Z',
  ram: 'M14 1L4 14h7l-1 9 10-13h-7Z',
  disco: 'M1 12C6 3 18 3 23 12 18 21 6 21 1 12Zm11-4a4 4 0 100 8 4 4 0 000-8Z',
};

interface Props {
  tipo: keyof typeof ICONES;
  valor: number | null;
}

export function Barra({ tipo, valor }: Props) {
  const cor = cores[tipo];
  const largura = valor === null ? 0 : Math.min(100, Math.max(0, valor));

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      <Svg width={14} height={14} viewBox="0 0 24 24">
        <Path d={ICONES[tipo]} fill={cor} stroke="#000000" strokeWidth={1.5} />
      </Svg>
      <View
        style={{ width: 96, height: 5, backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
      >
        <View
          style={{ width: `${largura}%`, height: 5, backgroundColor: cor }}
        />
      </View>
      <Text
        style={{ color: cores.texto, fontFamily: fontes.hud, fontSize: 13 }}
      >
        {tipo.toUpperCase()} {valor === null ? '—' : `${Math.round(valor)}%`}
      </Text>
    </View>
  );
}
