import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { createNotification } from './firestore.service';
import type { AppNotification } from '../types/card.types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const registerForPushNotifications = async (): Promise<string | null> => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Predefinido',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#C8A84E',
    });
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  return token;
};

export const sendLocalNotification = async (title: string, body: string, data?: Record<string, string>) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: 'default',
    },
    trigger: null,
  });
};

export const sendStampNotification = async (userId: string, barbershopName: string, remaining: number) => {
  const title = `Novo carimbo na ${barbershopName}!`;
  const body = remaining > 0
    ? `Faltam ${remaining} carimbos para o teu premio!`
    : `Completaste o cartao! Resgata o teu premio!`;

  await sendLocalNotification(title, body);

  await createNotification({
    userId,
    type: 'stamp',
    title,
    body,
    read: false,
    createdAt: new Date().toISOString(),
  });
};

export const sendPrizeNotification = async (userId: string, barbershopName: string, prize: string) => {
  const title = `Parabens! Premio desbloqueado!`;
  const body = `Completaste o cartao da ${barbershopName}! Resgata: ${prize}`;

  await sendLocalNotification(title, body);

  await createNotification({
    userId,
    type: 'prize',
    title,
    body,
    read: false,
    createdAt: new Date().toISOString(),
  });
};
