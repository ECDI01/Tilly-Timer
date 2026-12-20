import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import { parseLocal, target, isoDate, type Countdown } from './time';

const CHANNEL = 'reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export async function setupReminderChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Countdown reminders',
      description: 'On the day, the day before and one week before',
      importance: AndroidImportance.HIGH,
    });
  }
}

/** Ask once for permission to show reminders. Returns true if allowed. */
export async function askReminderPermission() {
  if (Platform.OS === 'web') return false;
  await setupReminderChannel();
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

let running: Promise<void> = Promise.resolve();

/** Cancel and re-create every countdown reminder. */
export function syncReminders(items: Countdown[], pro: boolean) {
  running = running.then(() => doSync(items, pro)).catch(() => {});
  return running;
}

async function doSync(items: Countdown[], pro: boolean) {
  if (Platform.OS === 'web') return;
  await setupReminderChannel();
  await Notifications.cancelAllScheduledNotificationsAsync();
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  const now = Date.now();

  for (const cd of items) {
    const t = target(cd, now);
    if (!t) continue;
    const day = isoDate(t);
    const dayTime = pro ? cd.rDay : '09:00';
    const beforeTime = pro ? cd.rBefore : '09:00';
    const shift = (days: number) => {
      const d = parseLocal(day, '12:00');
      d.setDate(d.getDate() - days);
      return isoDate(d);
    };
    const plan: { at: Date; body: string; key: string }[] = [
      { at: parseLocal(day, dayTime), body: cd.time ? 'It’s today! Not long to go now.' : 'It’s today!', key: 'day' },
      { at: parseLocal(shift(1), beforeTime), body: 'Tomorrow! 1 day to go.', key: 'before' },
    ];
    if (pro && cd.rWeek) plan.push({ at: parseLocal(shift(7), beforeTime), body: 'One week to go!', key: 'week' });

    for (const p of plan) {
      if (p.at.getTime() <= now + 5000) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: `${cd.id}-${p.key}`,
        content: { title: `${cd.emoji} ${cd.name}`, body: p.body, data: { countdownId: cd.id } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: p.at, channelId: CHANNEL },
      });
    }
  }
}
