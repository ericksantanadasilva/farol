import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { cores, fontes } from '../estilos';
import { descreverMotivo } from '../recursos';
import { tempoRelativo } from '../tempo';
import type { AlertaAberto } from '../tipos';

interface Props {
  alertas: AlertaAberto[];
  ultimoResolvidoEm: string | null;
}

export function FaixaObjetivo({ alertas, ultimoResolvidoEm }: Props) {
  const principal = alertas[0];

  if (!principal) {
    return (
      <Pressable
        style={{
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderLeftWidth: 3,
          borderLeftColor: cores.ok,
          backgroundColor: 'rgba(0, 0, 0, 0.55)',
        }}
      >
        <Text
          style={{ color: cores.texto, fontFamily: fontes.texto, fontSize: 14 }}
        >
          Tudo no ar.
          {ultimoResolvidoEm &&
            ` Último alerta resolvido ${tempoRelativo(ultimoResolvidoEm)}.`}
        </Text>
      </Pressable>
    );
  }

  const cor = principal.gravidade === 'critico' ? cores.critico : cores.aviso;
  const outros = alertas.length - 1;

  return (
    <Pressable
      onPress={() => router.push(`/fonte/${principal.fonte.id}`)}
      style={{
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderLeftWidth: 3,
        borderLeftColor: cor,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
      }}
    >
      <Text
        style={{ color: cores.texto, fontFamily: fontes.texto, fontSize: 14 }}
      >
        Verifique{' '}
        <Text style={{ color: cor, fontFamily: fontes.textoForte }}>
          {principal.fonte.nome}
        </Text>
        : {principal.recursoNome && `${principal.recursoNome} · `}
        {descreverMotivo(principal.motivo)} {tempoRelativo(principal.abertoEm)}.
        {outros > 0 && ` +${outros} ${outros === 1 ? 'alerta' : 'alertas'}`}
      </Text>
    </Pressable>
  );
}
