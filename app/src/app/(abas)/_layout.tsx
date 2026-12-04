import { Tabs } from 'expo-router';
import { cores, fontes } from '../../estilos';

export default function LayoutAbas() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#000000',
          borderTopColor: cores.borda,
        },
        tabBarActiveTintColor: cores.texto,
        tabBarInactiveTintColor: cores.textoFraco,
        tabBarIconStyle: { display: 'none' },
        tabBarLabelStyle: { fontFamily: fontes.hud, fontSize: 17 },
        tabBarItemStyle: { justifyContent: 'center' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'PAINEL' }} />
      <Tabs.Screen name="historico" options={{ title: 'HISTÓRICO' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'AJUSTES' }} />
    </Tabs>
  );
}
