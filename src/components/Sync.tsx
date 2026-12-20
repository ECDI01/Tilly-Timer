import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { alarmNative, syncAlarms } from '@/lib/alarms';
import { syncReminders } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import { sortCountdowns } from '@/lib/time';
import { updateWidgets } from '@/lib/widgets';

/** Keeps reminders, alarms and widgets in step with the saved data. Draws nothing. */
export function Sync() {
  const { ready, items, alarms, settings, pro, setAlarms } = useStore();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reminders and widgets (debounced so typing doesn't redo them on every key).
  useEffect(() => {
    if (!ready) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      syncReminders(items, pro);
      updateWidgets({ items, alarms, settings });
    }, 700);
  }, [ready, items, alarms, settings, pro]);

  // Alarms.
  useEffect(() => {
    if (ready) syncAlarms(alarms, pro, settings);
  }, [ready, alarms, pro, settings]);

  // Android Pro: the widget countdown as a quiet notification on the Lock Screen.
  useEffect(() => {
    if (!ready || Platform.OS !== 'android' || !alarmNative) return;
    try {
      const cd = pro && settings.lockScreen
        ? items.find((x) => x.id === settings.widgetId) ?? sortCountdowns(items, Date.now())[0]?.cd
        : undefined;
      alarmNative.setLockScreenCountdown(
        cd ? { name: cd.name, emoji: cd.emoji, date: cd.date, time: cd.time, repeat: cd.repeat, since: cd.since } : null,
      );
    } catch {}
  }, [ready, items, pro, settings.lockScreen, settings.widgetId]);

  // When the app opens: show the ringing screen if an alarm is going off,
  // switch off one-time alarms that have rung, and refresh yearly reminders.
  useEffect(() => {
    if (!ready) return;
    const check = () => {
      if (!alarmNative) return;
      try {
        const fired = alarmNative.consumeFiredOnce();
        if (fired.length) setAlarms((list) => list.map((a) => (fired.includes(a.id) ? { ...a, on: false } : a)));
        if (alarmNative.getRinging()) router.push('/ringing');
      } catch {}
    };
    check();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') check();
    });
    return () => sub.remove();
  }, [ready, setAlarms]);

  // Tapping a reminder opens that countdown.
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const id = r.notification.request.content.data?.countdownId;
      if (typeof id === 'string') router.push({ pathname: '/detail/[id]', params: { id } });
    });
    return () => sub.remove();
  }, []);

  return null;
}
