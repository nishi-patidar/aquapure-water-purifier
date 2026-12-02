import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  /**
   * Register device for FCM push alerts
   */
  async registerForPushNotifications(userId?: string): Promise<string | null> {
    if (!Device.isDevice) {
      console.log('Must use physical device or simulator with Expo Push');
      return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return null;
    }

    try {
      const tokenData = await Notifications.getExpoPushTokenAsync();
      const token = tokenData.data;

      if (userId && token) {
        await updateDoc(doc(db, 'users', userId), {
          fcmToken: token,
        });
      }

      if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
          name: 'AquaPure Orders',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#0077B6',
        });
      }

      return token;
    } catch (error) {
      console.warn('Push notification setup warning:', error);
      return null;
    }
  },

  /**
   * Send an instant local banner notification
   */
  async triggerLocalAlert(title: string, body: string) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: 'default',
          data: { timestamp: Date.now() },
        },
        trigger: null, // immediate
      });
    } catch (e) {
      console.log('Local alert triggered:', title, body);
    }
  },
};
