import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import {
  criarSessao,
  encerrarSessao,
  normalizarUrl,
  registrarPush,
} from './src/api';
import { cores, estilos } from './src/estilos';
import { obterTokenPush } from './src/push';
import {
  apagarSessao,
  lerSessao,
  salvarSessao,
  type Sessao,
} from './src/sessao';
import { TelaAcesso } from './src/telaAcesso';
import { TelaConectado } from './src/TelaConectado';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ativarPush(sessao: Sessao): Promise<boolean> {
  const tokenPush = await obterTokenPush();
  if (!tokenPush) {
    return false;
  }
  await registrarPush(sessao, tokenPush);
  return true;
}

export default function App() {
  const [carregando, setCarregando] = useState(true);
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [pushAtivo, setPushAtivo] = useState<boolean | null>(null);

  useEffect(() => {
    lerSessao()
      .then(setSessao)
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    if (!sessao) {
      return;
    }
    ativarPush(sessao)
      .then(setPushAtivo)
      .catch(() => setPushAtivo(false));
  }, [sessao]);

  async function entrar(apiUrl: string, chave: string, nome: string) {
    const url = normalizarUrl(apiUrl);
    const token = await criarSessao(url, chave, nome);
    const nova = { apiUrl: url, token };
    await salvarSessao(nova);
    setPushAtivo(null);
    setSessao(nova);
  }

  async function sair() {
    if (sessao) {
      await encerrarSessao(sessao).catch(() => {});
    }
    await apagarSessao();
    setSessao(null);
  }

  if (carregando) {
    return (
      <View style={estilos.tela}>
        <ActivityIndicator color={cores.texto} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      {sessao ? (
        <TelaConectado
          apiUrl={sessao.apiUrl}
          pushAtivo={pushAtivo}
          onSair={sair}
        />
      ) : (
        <TelaAcesso onEntrar={entrar} />
      )}
    </>
  );
}
