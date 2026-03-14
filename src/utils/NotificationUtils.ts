import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATION_PREF_KEY = 'printCompleteNotifications';

// Configure how notifications are handled when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const initializeNotifications = async (): Promise<void> => {
  // Set up Android notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('print-complete', {
      name: 'Print Complete',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  // Request permissions (required on Android 13+ and iOS)
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    await Notifications.requestPermissionsAsync();
  }
};

export const sendPrintCompleteNotification = async (
  printerName: string
): Promise<void> => {
  // Check if user has notifications enabled
  const enabled = await getNotificationsEnabled();
  if (!enabled) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Print Complete 🎉',
      body: `${printerName} has finished printing`,
      sound: 'default',
      ...(Platform.OS === 'android' && { channelId: 'print-complete' }),
    },
    trigger: null, // Immediate
  });
};

export const getNotificationsEnabled = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(NOTIFICATION_PREF_KEY);
    // Default to enabled if no preference is stored
    return value !== 'false';
  } catch {
    return true;
  }
};

export const setNotificationsEnabled = async (
  enabled: boolean
): Promise<void> => {
  await AsyncStorage.setItem(NOTIFICATION_PREF_KEY, String(enabled));
};
