import { Text } from 'react-native';

const MAXIMO = 6;

interface Props {
  nivel: number;
}

export function Estrelas({ nivel }: Props) {
  const cheias = Math.min(MAXIMO, Math.max(0, nivel));
  return (
    <Text
      accessibilityLabel={`Alerta nível ${cheias} de ${MAXIMO}`}
      style={{ fontSize: 22, letterSpacing: 1 }}
    >
      <Text style={{ color: '#ffffff' }}>{'★'.repeat(cheias)}</Text>
      <Text style={{ color: 'rgba(255, 255, 255, 0.35)' }}>
        {'★'.repeat(MAXIMO - cheias)}
      </Text>
    </Text>
  );
}
