import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const PREDIOS =
  'M0 560V505h22v-40h18v-30h14v30h20v52h26v-88h12v-18h16v18h12v106h24v-64h30v40h18v-120h10v-22h14v22h10v142h22v-58h26v36h22v-80h20v80h24v-48h30v98Z';

interface Props {
  escurecer?: boolean;
}

export function Fundo({ escurecer = false }: Props) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        style={StyleSheet.absoluteFill}
        colors={[
          '#1b1640',
          '#5a2a6e',
          '#d9667e',
          '#ffab73',
          '#2a1638',
          '#0b0814',
        ]}
        locations={[0, 0.38, 0.56, 0.64, 0.66, 1]}
      />
      <Svg
        style={StyleSheet.absoluteFill}
        viewBox="0 0 390 844"
        preserveAspectRatio="xMidYMid slice"
      >
        <Path d={PREDIOS} fill="#1a1030" opacity={0.9} />
      </Svg>
      {escurecer && (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: 'rgba(8, 6, 16, 0.45)' },
          ]}
        />
      )}
    </View>
  );
}
