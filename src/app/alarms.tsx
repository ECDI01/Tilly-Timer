import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { BackIcon, F, IconButton, MoonIcon, Num, PlusIcon, ProBadge, T, Toggle } from '@/components/ui';
import { checkAlarmPermissions, scheduleTest } from '@/lib/alarms';
import { askReminderPermission } from '@/lib/reminders';
import { FREE_ALARM_LIMIT, soundName } from '@/lib/sounds';
import { useNow, useStore } from '@/lib/store';
import { ampm, daysText, inText, nextAlarm } from '@/lib/time';

export default function Alarms() {
  const { c, alarms, pro, settings, saveAlarm } = useStore();
  const insets = useSafeAreaInsets();
  const now = useNow(30000);
  const paywall = (reason: string) => router.push({ pathname: '/paywall', params: { reason } });

  const sorted = alarms.slice().sort((a, b) => a.time.localeCompare(b.time));
  const na = nextAlarm(pro ? alarms : alarms.slice(0, FREE_ALARM_LIMIT), now);
  const naF = na ? ampm(na.a.time) : null;
  const nextLine = na && naF ? `Next alarm: ${naF.time} ${naF.ampm}, in ${inText(na.at.getTime() - now)}.` : 'No alarms are switched on.';

  const addAlarm = () => {
    if (!pro && alarms.length >= FREE_ALARM_LIMIT) return paywall('The free version includes 1 alarm. Get Pro for unlimited alarms.');
    router.push('/alarm-edit');
  };

  const test = async () => {
    await askReminderPermission();
    if (!checkAlarmPermissions()) return;
    const sound = alarms[0]?.sound ?? 'sunrise';
    if (scheduleTest(alarms, pro, settings, sound)) {
      Alert.alert('Test alarm set', 'Your test alarm will ring in about 5 seconds. Try locking your phone to see the full alarm screen.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8 }}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <IconButton label="Back to list" bg={c.surface} onPress={() => router.back()}>
          <BackIcon color={c.text} />
        </IconButton>
        <T style={{ fontSize: 28, fontFamily: F.bold, letterSpacing: -0.5 }}>Alarms</T>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 120, gap: 12 }}>
        <View style={{ borderRadius: 24, backgroundColor: '#111114', borderWidth: 1, borderColor: '#2A2A31', padding: 20, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <MoonIcon color="#FFFFFF" />
            <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 17 }}>Sleep mode</Text>
            {!pro && <ProBadge />}
          </View>
          <Text style={{ color: '#C9C9D1', fontFamily: F.regular, fontSize: 14, lineHeight: 20 }}>
            A calm, dim bedside clock that shows your next alarm and countdown. {nextLine}
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => (pro ? router.push('/sleep') : paywall('Sleep mode comes with Pro.'))}
              style={{ flex: 1, minHeight: 46, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}
            >
              <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: '#111', fontFamily: F.bold, fontSize: 15 }}>Start sleep mode</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={test}
              style={{ flex: 1, minHeight: 46, borderRadius: 14, borderWidth: 1, borderColor: '#3A3A42', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}
            >
              <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: '#fff', fontFamily: F.semibold, fontSize: 15 }}>Test an alarm</Text>
            </Pressable>
          </View>
        </View>

        {sorted.map((a) => {
          const f = ampm(a.time);
          const blocked = !pro && alarms.indexOf(a) >= FREE_ALARM_LIMIT;
          return (
            <View key={a.id} style={{ borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: a.on && !blocked ? 1 : 0.45 }}>
              <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/alarm-edit', params: { id: a.id } })} style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: c.text }}>
                  <Num style={{ fontSize: 40 }}>{f.time}</Num>
                  <Text style={{ fontFamily: F.semibold, fontSize: 18, color: c.text }}> {f.ampm}</Text>
                </Text>
                <T numberOfLines={2} style={{ fontSize: 13, color: c.sub }}>
                  {(a.label || 'Alarm') + ' · ' + daysText(a.days) + ' · ' + soundName(a.sound, settings.songName)}
                  {blocked ? ' · Pro only' : ''}
                </T>
              </Pressable>
              <Toggle
                label={`Turn ${a.label || 'alarm'} ${a.on ? 'off' : 'on'}`}
                on={a.on}
                onPress={() => {
                  if (blocked) return paywall('The free version includes 1 alarm. Get Pro for unlimited alarms.');
                  if (!a.on) checkAlarmPermissions();
                  saveAlarm({ ...a, on: !a.on });
                }}
              />
            </View>
          );
        })}

        {alarms.length === 0 && (
          <T style={{ textAlign: 'center', color: c.sub, marginTop: 24, lineHeight: 22 }}>No alarms yet. Tap the button below to add one.</T>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 16 }}>
        <Pressable
          accessibilityRole="button"
          onPress={addAlarm}
          style={({ pressed }) => ({ minHeight: 56, borderRadius: 18, backgroundColor: c.primaryBg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.85 : 1, elevation: 6 })}
        >
          <PlusIcon color={c.primaryFg} />
          <Text style={{ color: c.primaryFg, fontFamily: F.semibold, fontSize: 17 }}>New alarm</Text>
        </Pressable>
      </View>
    </View>
  );
}
