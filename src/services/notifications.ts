// src/services/notifications.ts
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MILESTONES, RecoveryProfile } from '../data/types';
import { getStreakDays } from '../data/storage';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) {
    console.log('Push notifications require a physical device');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Push notification permission denied');
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('milestones', {
      name: 'Milestone Celebrations',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#4ade80',
    });
  }

  try {
    const token = Constants.expoConfig?.extra?.eas?.projectId
      ? (await Notifications.getExpoPushTokenAsync({
          projectId: Constants.expoConfig.extra.eas.projectId,
        })).data
      : null;
    return token;
  } catch {
    return null;
  }
}

// Check and notify for milestones for a given profile
export async function checkAndNotifyMilestones(profile: RecoveryProfile): Promise<void> {
  const days = getStreakDays(profile.startDate);

  // Find the highest milestone achieved
  const achievedMilestones = MILESTONES.filter(m => m.days <= days);
  if (achievedMilestones.length === 0) return;

  const highest = achievedMilestones[achievedMilestones.length - 1];

  // Check if this milestone was already notified
  const lastNotifiedKey = `@last_notified_${profile.id}`;
  const lastNotified = await AsyncStorage.getItem(lastNotifiedKey);
  const lastNotifiedDays = lastNotified ? parseInt(lastNotified, 10) : 0;

  if (highest.days > lastNotifiedDays) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${highest.emoji} ${highest.label} Milestone!`,
        body: `Incredible! You've been free from ${profile.name} for ${highest.label}. You're an inspiration!`,
        sound: true,
        ...(Platform.OS === 'android' && { channelId: 'milestones' }),
      },
      trigger: null,
    });
    await AsyncStorage.setItem(lastNotifiedKey, highest.days.toString());
  }
}

// Check all profiles for milestones
export async function checkAllProfilesForMilestones(profiles: RecoveryProfile[]): Promise<void> {
  for (const profile of profiles) {
    await checkAndNotifyMilestones(profile);
  }
}

// Cancel notification tracking for a profile
export async function cancelProfileNotifications(profileId: string): Promise<void> {
  await AsyncStorage.removeItem(`@last_notified_${profileId}`);
}
