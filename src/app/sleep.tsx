import * as Brightness from 'expo-brightness';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Alert, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { AlarmIcon, F, MoonIcon, Num } from '@/components/ui';
import { checkAlarmPermissions, scheduleTest } from '@/lib/alarms';
import { FREE_ALARM_LIMIT } from '@/lib/sounds';
import { useNow, useStore } from '@/lib/store';
import { ampm, hhmm, inText, nextAlarm, sortCountdowns } from '@/lib/time';

/** A calm, dim bedside clock. Keeps the screen on at low brightness. */
export default function Sleep() {
  useKeepAwake();
  const { alarms, items, pro, settings } = useStore();
  const insets = useSafeAreaInsets();
  const now = useNow(1000);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    Brightness.setBrightnessAsync(0.05).catch(() => {});
    return () => {
      if (Platform.OS === 'android') Brightness.restoreSystemBrightnessAsync().catch(() => {});
      else Brightness.setBrightnessAsync(0.5).catch(() => {});
    };
  }, []);

  const d = new Date(now);
  const clock = ampm(hhmm(d));
  const na = nextAlarm(pro ? alarms : alarms.slice(0, FREE_ALARM_LIMIT), now);
  const naF = na ? ampm(na.a.time) : null;
  const first = sortCountdowns(items, now).find((x) => x.i.dd >= 0);

  const test = () => {
    if (!checkAlarmPermissions()) return;
    if (scheduleTest(alarms, pro, settings, alarms[0]?.sound ?? 'sunrise')) Alert.alert('Test alarm set', 'It will ring in about 5 seconds.');
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000', paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'space-between' }}>
      <StatusBar hidden />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <MoonIcon color="#9A9AA3" size={16} />
        <Text style={{ color: '#9A9AA3', fontFamily: F.semibold, fontSize: 14 }}>Sleep mode</Text>
      </View>

      <View style={{ alignItems: 'center', gap: 18 }}>
        <Text style={{ color: '#9A9AA3', fontSize: 15, fontFamily: F.regular }}>{d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
        <Text>
          <Num style={{ color: '#D6D6DC', fontSize: 96 }}>{clock.time}</Num>
          <Text style={{ color: '#D6D6DC', fontSize: 26, fontFamily: F.semibold }}> {clock.ampm}</Text>
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, backgroundColor: '#141418' }}>
          <AlarmIcon color="#C9C9D1" />
          <Text style={{ color: '#C9C9D1', fontSize: 15, fontFamily: F.regular }}>
            {na && naF ? `Alarm ${naF.time} ${naF.ampm} · in ${inText(na.at.getTime() - now)}` : 'No alarm set'}
          </Text>
        </View>
        {!!first && (
          <Text style={{ color: '#9A9AA3', fontSize: 15, fontFamily: F.regular, textAlign: 'center' }}>
            {first.cd.emoji} {first.cd.name} · {first.i.dd === 0 ? 'today!' : `${first.i.big} ${first.i.unit}`}
          </Text>
        )}
      </View>

      <View style={{ width: '100%', gap: 10 }}>
        <Text style={{ color: '#9A9AA3', fontSize: 13, lineHeight: 19, textAlign: 'center', marginBottom: 6, fontFamily: F.regular }}>
          Keep your phone on charge overnight. Your alarm rings even if you leave sleep mode.
        </Text>
        <Pressable accessibilityRole="button" onPress={test} style={{ minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: '#2A2A31', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#C9C9D1', fontFamily: F.semibold, fontSize: 15 }}>Test the alarm</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 50, borderRadius: 16, backgroundColor: '#1A1A1F', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#D6D6DC', fontFamily: F.semibold, fontSize: 15 }}>Exit sleep mode</Text>
        </Pressable>
      </View>
    </View>
  );
}
