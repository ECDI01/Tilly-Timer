import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { AlarmIcon, F, Num } from '@/components/ui';
import { alarmNative } from '@/lib/alarms';
import { soundName } from '@/lib/sounds';
import { useStore } from '@/lib/store';
import { ampm, hhmm } from '@/lib/time';

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Full-screen alarm. The sound itself is played by the phone's alarm service. */
export default function Ringing() {
  const { alarms, settings } = useStore();
  const insets = useSafeAreaInsets();
  const [ring, setRing] = useState(() => alarmNative?.getRinging() ?? null);

  useEffect(() => {
    alarmNative?.setShowWhenLocked(true);
    const iv = setInterval(() => {
      const r = alarmNative?.getRinging() ?? null;
      setRing(r);
      if (!r) leave();
    }, 1000);
    return () => {
      clearInterval(iv);
      alarmNative?.setShowWhenLocked(false);
    };
  }, []);

  const alarm = ring ? alarms.find((a) => a.id === ring.id) : undefined;
  const t = ampm(ring ? `${String(ring.hour).padStart(2, '0')}:${String(ring.minute).padStart(2, '0')}` : hhmm(new Date()));
  const label = ring?.id.startsWith('test') ? 'Test alarm' : ring?.label || 'Alarm';
  const sound = alarm ? soundName(alarm.sound, settings.songName) : 'Alarm sound';

  return (
    <View style={{ flex: 1, backgroundColor: '#0E0E12', paddingTop: insets.top + 80, paddingBottom: insets.bottom + 40, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'space-between' }}>
      <StatusBar style="light" />
      <View style={{ alignItems: 'center', gap: 14 }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#FFC83D', alignItems: 'center', justifyContent: 'center' }}>
          <AlarmIcon color="#1A1400" />
        </View>
        <Text>
          <Num style={{ color: '#fff', fontSize: 88 }}>{t.time}</Num>
          <Text style={{ color: '#fff', fontSize: 26, fontFamily: F.semibold }}> {t.ampm}</Text>
        </Text>
        <Text numberOfLines={2} style={{ color: '#fff', fontSize: 22, fontFamily: F.semibold, textAlign: 'center' }}>{label}</Text>
        <Text style={{ color: '#B5B5BF', fontSize: 15, fontFamily: F.regular }}>Playing: {sound}</Text>
      </View>
      <View style={{ width: '100%', gap: 12 }}>
        {(ring?.snooze ?? true) && (
          <Pressable
            accessibilityRole="button"
            onPress={() => { alarmNative?.snoozeRinging(9); leave(); }}
            style={{ minHeight: 64, borderRadius: 20, borderWidth: 2, borderColor: '#3A3A42', alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: '#fff', fontSize: 18, fontFamily: F.bold }}>Snooze for 9 minutes</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          onPress={() => { alarmNative?.stopRinging(); leave(); }}
          style={{ minHeight: 64, borderRadius: 20, backgroundColor: '#FFC83D', alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ color: '#1A1400', fontSize: 18, fontFamily: F.bold }}>Stop</Text>
        </Pressable>
      </View>
    </View>
  );
}
