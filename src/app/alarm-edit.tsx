import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { DateTimeField } from '@/components/DateTimeField';
import { Text, TextInput } from '@/components/Text';
import { Card, CheckIcon, F, NoteIcon, ProBadge, Row, SectionLabel, T, Toggle, TrashIcon } from '@/components/ui';
import { alarmNative, checkAlarmPermissions } from '@/lib/alarms';
import { pickSong } from '@/lib/files';
import { askReminderPermission } from '@/lib/reminders';
import { SOUNDS, soundResource } from '@/lib/sounds';
import { newId, useStore } from '@/lib/store';
import { daysText, type Alarm } from '@/lib/time';

const DAY_CHIPS: [number, string, string][] = [
  [1, 'M', 'Monday'], [2, 'T', 'Tuesday'], [3, 'W', 'Wednesday'], [4, 'T', 'Thursday'], [5, 'F', 'Friday'], [6, 'S', 'Saturday'], [0, 'S', 'Sunday'],
];

const SpeakerIcon = ({ color }: { color: string }) => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 9v6h4l5 4V5L8 9z" /><Path d="M16.5 8.5a5 5 0 0 1 0 7" />
  </Svg>
);

export default function AlarmEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { c, alarms, pro, settings, saveAlarm, deleteAlarm, updateSettings } = useStore();
  const insets = useSafeAreaInsets();
  const existing = id ? alarms.find((a) => a.id === id) : undefined;
  const [draft, setDraft] = useState<Alarm>(() => existing ? { ...existing, days: existing.days.slice() } : { id: newId(), time: '06:30', label: '', days: [1, 2, 3, 4, 5], on: true, sound: 'sunrise', snooze: true });
  const [confirmDel, setConfirmDel] = useState(false);
  const set = <K extends keyof Alarm>(k: K, v: Alarm[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const paywall = (reason: string) => router.push({ pathname: '/paywall', params: { reason } });

  useEffect(() => () => alarmNative?.stopPreview(), []);

  const hear = (sound: string) => {
    try {
      alarmNative?.previewSound(sound);
    } catch {}
  };

  const chooseSound = (sid: string, free?: boolean) => {
    if (!free && !pro) return paywall('Get all 10 alarm sounds with Pro.');
    set('sound', sid);
    hear(soundResource(sid));
  };

  const chooseSong = async () => {
    if (!pro) return paywall('Wake up to your own music with Pro.');
    try {
      const song = await pickSong(settings.songUri);
      if (!song) return;
      updateSettings({ songUri: song.uri, songName: song.name });
      set('sound', 'song');
      hear(song.uri);
    } catch {
      Alert.alert('That song could not be used', 'Please choose a music file saved on your phone (songs from streaming apps are copy-protected).');
    }
  };

  const save = async () => {
    saveAlarm({ ...draft, label: draft.label.trim(), on: true });
    await askReminderPermission();
    router.back();
    setTimeout(() => checkAlarmPermissions(), 400);
  };

  const del = () => {
    if (!confirmDel) return setConfirmDel(true);
    deleteAlarm(draft.id);
    router.back();
  };

  const songOn = draft.sound === 'song';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: Platform.OS === 'ios' ? 12 : insets.top + 8, paddingHorizontal: 12, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' }}>
          <T numberOfLines={1} style={{ color: c.sub, fontFamily: F.medium }}>Cancel</T>
        </Pressable>
        <T numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ flex: 1, textAlign: 'center', fontSize: 17, fontFamily: F.bold, marginHorizontal: 6 }}>{existing ? 'Edit alarm' : 'New alarm'}</T>
        <Pressable accessibilityRole="button" onPress={save} style={{ minHeight: 40, paddingHorizontal: 18, borderRadius: 20, backgroundColor: c.primaryBg, justifyContent: 'center' }}>
          <Text numberOfLines={1} style={{ color: c.primaryFg, fontFamily: F.bold, fontSize: 15 }}>Save</Text>
        </Pressable>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 48, gap: 22 }}>
        <View>
          <SectionLabel>TIME</SectionLabel>
          <Card>
            <Row last>
              <T style={{ flex: 1 }}>Ring at</T>
              <DateTimeField mode="time" label="Alarm time" value={draft.time} onChange={(v) => set('time', v)} />
            </Row>
          </Card>
        </View>

        <View>
          <SectionLabel>LABEL</SectionLabel>
          <TextInput
            accessibilityLabel="Label"
            value={draft.label}
            onChangeText={(v) => set('label', v)}
            placeholder="e.g. Wake up"
            placeholderTextColor={c.sub}
            maxLength={30}
            style={{ minHeight: 52, borderWidth: 1, borderColor: c.line, borderRadius: 14, paddingHorizontal: 14, fontSize: 17, backgroundColor: c.surface, color: c.text, fontFamily: F.regular }}
          />
        </View>

        <View>
          <SectionLabel>REPEAT · {daysText(draft.days).toUpperCase()}</SectionLabel>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {DAY_CHIPS.map(([n, l, full]) => {
              const on = draft.days.includes(n);
              return (
                <Pressable
                  key={n}
                  accessibilityRole="button"
                  accessibilityLabel={full}
                  accessibilityState={{ selected: on }}
                  onPress={() => set('days', on ? draft.days.filter((x) => x !== n) : [...draft.days, n])}
                  style={{ width: '13%', aspectRatio: 1, borderRadius: 999, borderWidth: 1, borderColor: on ? c.primaryBg : c.line, backgroundColor: on ? c.primaryBg : c.surface, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ color: on ? c.primaryFg : c.text, fontFamily: F.semibold, fontSize: 15 }}>{l}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <SectionLabel>ALARM SOUND · TAP TO HEAR IT</SectionLabel>
          <Card>
            {SOUNDS.map((sd) => {
              const locked = !sd.free && !pro;
              const on = draft.sound === sd.id;
              return (
                <Pressable key={sd.id} accessibilityRole="button" accessibilityLabel={sd.name + (locked ? ', Pro only' : '')} accessibilityState={{ selected: on }} onPress={() => chooseSound(sd.id, sd.free)}>
                  <Row>
                    <SpeakerIcon color={c.sub} />
                    <View style={{ flex: 1, gap: 1 }}>
                      <T style={{ fontFamily: F.semibold }}>{sd.name}</T>
                      <T style={{ fontSize: 13, color: c.sub }}>{sd.desc}</T>
                    </View>
                    {locked && <ProBadge />}
                    {on && <CheckIcon color={c.text} />}
                  </Row>
                </Pressable>
              );
            })}
            <Pressable accessibilityRole="button" accessibilityLabel="Choose a song from my phone" onPress={chooseSong}>
              <Row last>
                <NoteIcon color={c.sub} />
                <View style={{ flex: 1, gap: 1 }}>
                  <T style={{ fontFamily: F.semibold }}>Choose a song from my phone</T>
                  <T numberOfLines={1} style={{ fontSize: 13, color: c.sub }}>
                    {settings.songName ? 'Your song: ' + settings.songName : 'Wake up to your own music'}
                  </T>
                </View>
                {!pro && <ProBadge />}
                {songOn && <CheckIcon color={c.text} />}
              </Row>
            </Pressable>
          </Card>
        </View>

        <Card>
          <Row last>
            <View style={{ flex: 1, gap: 2 }}>
              <T>Snooze</T>
              <T style={{ fontSize: 13, color: c.sub }}>Lets you snooze for 9 minutes</T>
            </View>
            <Toggle label="Snooze" on={draft.snooze} onPress={() => set('snooze', !draft.snooze)} />
          </Row>
        </Card>

        {existing && (
          <Pressable accessibilityRole="button" onPress={del} style={{ minHeight: 54, borderRadius: 16, borderWidth: 1, borderColor: c.dangerLine, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <TrashIcon color={c.danger} />
            <Text style={{ color: c.danger, fontFamily: F.semibold, fontSize: 16 }}>{confirmDel ? 'Tap again to delete' : 'Delete alarm'}</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
