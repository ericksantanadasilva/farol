import { useEffect } from 'react';
import { Barlow_500Medium, Barlow_700Bold } from '@expo-google-fonts/barlow';
import {
  BarlowCondensed_600SemiBold,
  BarlowCondensed_800ExtraBold_Italic,
} from '@expo-google-fonts/barlow-condensed';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { acompanharFoco, clienteQuery } from '../consulta';
import { cores } from '../estilos';
import { SessaoProvider, useSessao } from '../SessaoContexto';
import { ConfirmacaoProvider } from '../ConfirmacaoContexto';
import { BloqueioProvider, useBloqueio } from '../BloqueioContexto';
import { TelaBloqueio } from '../TelaBloqueio';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function Rotas() {
  const { sessao, carregando } = useSessao();
  const { bloqueado } = useBloqueio();

  useEffect(() => {
    if (!carregando) {
      SplashScreen.hideAsync();
    }
  }, [carregando]);

  if (carregando) {
    return null;
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: cores.fundo },
        }}
      >
        <Stack.Protected guard={sessao !== null}>
          <Stack.Screen name="(abas)" />
          <Stack.Screen name="fonte/[id]" />
          <Stack.Screen name="fonte/nova" />
        </Stack.Protected>
        <Stack.Protected guard={sessao === null}>
          <Stack.Screen name="acesso" />
        </Stack.Protected>
      </Stack>
      {sessao !== null && bloqueado && <TelaBloqueio />}
    </>
  );
}

export default function Layout() {
  useEffect(acompanharFoco, []);
  const [fontesCarregadas] = useFonts({
    Barlow_500Medium,
    Barlow_700Bold,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_800ExtraBold_Italic,
  });

  if (!fontesCarregadas) {
    return null;
  }

  return (
    <QueryClientProvider client={clienteQuery}>
      <SessaoProvider>
        <BloqueioProvider>
          <ConfirmacaoProvider>
            <Rotas />
          </ConfirmacaoProvider>
        </BloqueioProvider>
      </SessaoProvider>
    </QueryClientProvider>
  );
}
