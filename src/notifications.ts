import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { addDays, dayKey, parseKey } from './dates';
import { rappel, relance } from './messages';
import type { AppState } from './storage';

export const CHANNEL_ID = 'rappels';
const HORIZON_JOURS = 14;
const RELANCE_MINUTES = 90;
const REST_ID = 'fin-repos';

/** Prévient quand le repos est fini, même écran verrouillé ou appli en arrière-plan. */
export async function scheduleRestEnd(seconds: number, body: string): Promise<void> {
  if (Platform.OS === 'web' || seconds < 5) return;
  await Notifications.cancelScheduledNotificationAsync(REST_ID).catch(() => {});
  await Notifications.scheduleNotificationAsync({
    identifier: REST_ID,
    content: { title: 'C’est reparti ⏱️', body, color: '#C9502A' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.round(seconds), channelId: CHANNEL_ID },
  });
}

export async function cancelRestEnd(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(REST_ID).catch(() => {});
}

export async function setupNotifications(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Rappel du mini',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 120, 80, 120],
      lightColor: '#C9502A',
    });
  }
}

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Rappel du soir + relance 1h30 plus tard, pour chaque jour à venir encore vide. */
export async function rescheduleAll(state: AppState): Promise<void> {
  if (Platform.OS === 'web') return;
  // on garde la notif de fin de repos si une séance est en cours
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(scheduled.filter((n) => n.identifier !== REST_ID).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
  const now = Date.now();
  const today = dayKey();
  const active = new Set(state.activities.map((a) => a.date));
  const { hour, minute } = state.settings.reminder;

  for (let i = 0; i < HORIZON_JOURS; i++) {
    const key = addDays(today, i);
    if (active.has(key)) continue;
    const seed = parseKey(key).getDate() + i;

    const r = parseKey(key);
    r.setHours(hour, minute, 0, 0);
    if (r.getTime() > now) {
      const m = rappel(seed);
      await schedule(`rappel-${key}`, m.title, m.body, r);
    }
    if (state.settings.relance) {
      const l = new Date(r.getTime() + RELANCE_MINUTES * 60000);
      if (l.getTime() > now && l.getDate() === r.getDate()) {
        const m = relance(seed);
        await schedule(`relance-${key}`, m.title, m.body, l);
      }
    }
  }
}

async function schedule(id: string, title: string, body: string, date: Date) {
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body, color: '#C9502A' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL_ID },
  });
}

export async function clearDelivered(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.dismissAllNotificationsAsync();
}
