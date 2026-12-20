import { Alert, Platform } from 'react-native';
import TillyAlarm from '../../modules/tilly-alarm/src/TillyAlarmModule';
import { FREE_ALARM_LIMIT, SOUNDS, soundResource } from './sounds';
import type { Settings } from './store';
import type { Alarm } from './time';

export const alarmsSupported = Platform.OS === 'android' && !!TillyAlarm;

function nativeSound(a: Alarm, pro: boolean, settings: Settings) {
  if (a.sound === 'song') return pro && settings.songUri ? settings.songUri : soundResource('sunrise');
  const s = SOUNDS.find((x) => x.id === a.sound);
  if (!s || (!s.free && !pro)) return soundResource('sunrise');
  return soundResource(s.id);
}

/** Send all alarms to the phone's alarm system. Free keeps only its first alarm active. */
export function syncAlarms(alarms: Alarm[], pro: boolean, settings: Settings) {
  if (!alarmsSupported || !TillyAlarm) return;
  const allowed = pro ? alarms : alarms.slice(0, FREE_ALARM_LIMIT);
  const list = alarms.map((a) => {
    const [hour, minute] = a.time.split(':').map(Number);
    return {
      id: a.id, hour, minute, days: a.days, label: a.label || 'Alarm',
      sound: nativeSound(a, pro, settings), snooze: a.snooze,
      enabled: a.on && allowed.includes(a),
    };
  });
  try {
    TillyAlarm.setAlarms(list);
  } catch {}
}

export function scheduleTest(alarms: Alarm[], pro: boolean, settings: Settings, sound: string) {
  if (!alarmsSupported || !TillyAlarm) return false;
  const [hour, minute] = [0, 0];
  const allowed = pro ? alarms : alarms.slice(0, FREE_ALARM_LIMIT);
  const list = alarms.map((a) => {
    const [h, m] = a.time.split(':').map(Number);
    return { id: a.id, hour: h, minute: m, days: a.days, label: a.label || 'Alarm', sound: nativeSound(a, pro, settings), snooze: a.snooze, enabled: a.on && allowed.includes(a) };
  });
  list.push({
    id: 'test' + Date.now(), hour, minute, days: [], label: 'Test alarm',
    sound: nativeSound({ id: 't', time: '00:00', label: '', days: [], on: true, sound, snooze: true }, pro, settings),
    snooze: true, enabled: true, atMs: Date.now() + 5000,
  } as (typeof list)[number] & { atMs: number });
  try {
    TillyAlarm.setAlarms(list);
    return true;
  } catch {
    return false;
  }
}

/**
 * Android needs two settings switched on for alarms to ring on time and fill the screen.
 * Returns false if the person was sent to Settings.
 */
export function checkAlarmPermissions(): boolean {
  if (!alarmsSupported || !TillyAlarm) return true;
  if (!TillyAlarm.canScheduleExactAlarms()) {
    Alert.alert(
      'One more step for alarms',
      'To ring exactly on time, Tilly Timer needs "Alarms & reminders" switched on. Tap Open settings, switch it on, then come back.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open settings', onPress: () => TillyAlarm?.openExactAlarmSettings() },
      ],
    );
    return false;
  }
  if (!TillyAlarm.canUseFullScreenIntent()) {
    Alert.alert(
      'Show alarms on the lock screen',
      'So your alarm fills the screen when the phone is locked, switch on "Full screen notifications" for Tilly Timer.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open settings', onPress: () => TillyAlarm?.openFullScreenIntentSettings() },
      ],
    );
    return false;
  }
  return true;
}

export const alarmNative = TillyAlarm;
