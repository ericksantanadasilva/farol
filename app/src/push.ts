import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { AndroidImportance } from 'expo-notifications';

export const CANAL_ALERTAS = 'alertas';

export async function obterTokenPush(): Promise<string | null> {
  if (!Device.isDevice) {
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL_ALERTAS, {
      name: 'Alertas',
      importance: AndroidImportance.MAX,
    });
  }

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== 'granted') {
    return null;
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) {
    throw new Error('projectId do EAS não encontrado no app.json');
  }

  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
}
