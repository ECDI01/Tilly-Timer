import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text, TextInput } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DateTimeField } from '@/components/DateTimeField';
import { Card, ChevronIcon, F, LockIcon, Num, ProBadge, Row, SectionLabel, T, Toggle, TrashIcon } from '@/components/ui';
import { deletePhoto, pickPhoto } from '@/lib/files';
import { askReminderPermission } from '@/lib/reminders';
import { newId, useNow, useStore } from '@/lib/store';
import { EMOJIS, THEMES, themeFg, themeHex } from '@/lib/themes';
import { info, isoDate, type Countdown } from '@/lib/time';

export default function Edit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { items, pro, c, settings, saveCountdown, deleteCountdown } = useStore();
  const insets = useSafeAreaInsets();
  const now = useNow(60000);
  const existing = id ? items.find((x) => x.id === id) : undefined;

  const [draft, setDraft] = useState<Countdown>(() => {
    if (existing) return { ...existing };
    const d30 = new Date();
    d30.setDate(d30.getDate() + 30);
    return {
      id: newId(), name: '', emoji: '🎉', date: isoDate(d30), time: '', theme: 'red', repeat: false, since: true, createdAt: Date.now(),
      rDay: settings.remindDefault, rBefore: settings.remindDefault, rWeek: false, photo: null,
    };
  });
  const [confirmDel, setConfirmDel] = useState(false);
  const set = <K extends keyof Countdown>(k: K, v: Countdown[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const di = info(draft, now);
  const accent = themeHex(draft.theme);
  const previewFg = themeFg(draft.theme);

  const save = () => {
    if (!draft.name.trim()) return Alert.alert('Give your countdown a name first');
    if (!draft.date) return Alert.alert('Pick a date first');
    saveCountdown({ ...draft, name: draft.name.trim() });
    askReminderPermission().catch(() => {});
    if (existing) router.back();
    else router.replace({ pathname: '/detail/[id]', params: { id: draft.id } });
  };

  const del = () => {
    if (!confirmDel) return setConfirmDel(true);
    deleteCountdown(draft.id);
    deletePhoto(draft.photo);
    router.dismissTo('/');
  };

  const paywall = (reason: string) => router.push({ pathname: '/paywall', params: { reason } });

  const togglePhoto = async () => {
    if (!pro) return paywall('Use your own photos as countdown backgrounds with Pro.');
    if (draft.photo) return set('photo', null);
    try {
      const uri = await pickPhoto(draft.id, null);
      if (uri) set('photo', uri);
    } catch {
      Alert.alert('That photo could not be used. Please try another one.');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: Platform.OS === 'ios' ? 12 : insets.top + 8, paddingHorizontal: 12, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' }}>
          <T numberOfLines={1} style={{ color: c.sub, fontFamily: F.medium }}>Cancel</T>
        </Pressable>
        <T numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ flex: 1, textAlign: 'center', fontSize: 17, fontFamily: F.bold, marginHorizontal: 6 }}>{existing ? 'Edit countdown' : 'New countdown'}</T>
        <Pressable accessibilityRole="button" onPress={save} style={{ minHeight: 40, paddingHorizontal: 18, borderRadius: 20, backgroundColor: c.primaryBg, justifyContent: 'center' }}>
          <Text numberOfLines={1} style={{ color: c.primaryFg, fontFamily: F.bold, fontSize: 15 }}>Save</Text>
        </Pressable>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 48, gap: 22 }}>
        {/* Live preview card */}
        <View style={{ borderRadius: 24, backgroundColor: accent, paddingVertical: 18, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Text style={{ fontSize: 30 }}>{draft.emoji}</Text>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={{ color: previewFg, fontFamily: F.semibold, fontSize: 17 }}>{draft.name.trim() || 'Your countdown'}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ color: previewFg, opacity: 0.85, fontSize: 13, fontFamily: F.regular }}>{di.dateLabel}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Num style={{ color: previewFg, fontSize: 38, lineHeight: 42 }}>{di.big}</Num>
            <Text style={{ color: previewFg, opacity: 0.9, fontSize: 12, fontFamily: F.semibold }}>{di.unit}</Text>
          </View>
        </View>

        <View>
          <SectionLabel>NAME</SectionLabel>
          <TextInput
            accessibilityLabel="Name"
            value={draft.name}
            onChangeText={(v) => set('name', v)}
            placeholder="e.g. Summer holidays"
            placeholderTextColor={c.sub}
            maxLength={40}
            style={{ minHeight: 52, borderWidth: 1, borderColor: c.line, borderRadius: 14, paddingHorizontal: 14, fontSize: 17, backgroundColor: c.surface, color: c.text, fontFamily: F.regular }}
          />
        </View>

        <View>
          <SectionLabel>DATE AND TIME</SectionLabel>
          <Card>
            <Row>
              <T style={{ flex: 1 }}>Date</T>
              <DateTimeField mode="date" label="Date" value={draft.date} onChange={(v) => set('date', v)} />
            </Row>
            <Row last={!draft.time}>
              <T style={{ flex: 1 }}>Add a time</T>
              <Toggle label="Add a time" color={accent} on={!!draft.time} onPress={() => set('time', draft.time ? '' : '12:00')} />
            </Row>
            {!!draft.time && (
              <Row last>
                <T style={{ flex: 1 }}>Time</T>
                <DateTimeField mode="time" label="Time" value={draft.time} onChange={(v) => set('time', v)} />
              </Row>
            )}
          </Card>
        </View>

        <View>
          <SectionLabel>ICON</SectionLabel>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, justifyContent: 'space-between' }}>
            {EMOJIS.map(([ch, label]) => {
              const on = draft.emoji === ch;
              return (
                <Pressable
                  key={ch}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  accessibilityState={{ selected: on }}
                  onPress={() => set('emoji', ch)}
                  style={{ width: '15.3%', height: 50, borderRadius: 14, borderWidth: 2, borderColor: on ? accent : 'transparent', backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ fontSize: 24 }}>{ch}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <SectionLabel>COLOUR THEME</SectionLabel>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, justifyContent: 'space-between' }}>
            {THEMES.map((t) => {
              const locked = !t.free && !pro;
              const on = draft.theme === t.id;
              const fg = t.fg ?? '#FFFFFF';
              return (
                <Pressable
                  key={t.id}
                  accessibilityRole="button"
                  accessibilityLabel={t.name + (locked ? ' colour theme, Pro only' : ' colour theme')}
                  accessibilityState={{ selected: on }}
                  onPress={() => (locked ? paywall('Unlock all 15 colour themes with Pro.') : set('theme', t.id))}
                  style={{ width: '19%', padding: 2, borderRadius: 19, borderWidth: 2, borderColor: on ? c.text : 'transparent' }}
                >
                  <View style={{ height: 54, borderRadius: 15, backgroundColor: t.hex, alignItems: 'center', justifyContent: 'center' }}>
                    {locked && <LockIcon color={fg} size={18} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <SectionLabel>OPTIONS</SectionLabel>
          <Card>
            <Row>
              <View style={{ flex: 1, gap: 2 }}>
                <T>Repeat every year</T>
                <T style={{ fontSize: 13, color: c.sub }}>Great for birthdays and anniversaries</T>
              </View>
              <Toggle label="Repeat every year" color={accent} on={draft.repeat} onPress={() => set('repeat', !draft.repeat)} />
            </Row>
            <Row>
              <View style={{ flex: 1, gap: 2 }}>
                <T>Count “days since” after</T>
                <T style={{ fontSize: 13, color: c.sub }}>Keep counting once the date has passed</T>
              </View>
              <Toggle label="Count days since after the date" color={accent} on={draft.since} onPress={() => set('since', !draft.since)} />
            </Row>
            <Row last>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <T>Photo background</T>
                  {!pro && <ProBadge />}
                </View>
                <T style={{ fontSize: 13, color: c.sub }}>{draft.photo ? 'Tap the switch to remove it' : 'Use a photo from your library'}</T>
              </View>
              <Toggle label="Photo background" color={accent} on={!!draft.photo} onPress={togglePhoto} />
            </Row>
          </Card>
        </View>

        <View>
          <SectionLabel>REMINDERS</SectionLabel>
          {!pro ? (
            <Card>
              <Row>
                <T style={{ flex: 1 }}>On the day</T>
                <T style={{ color: c.sub }}>9:00 am</T>
              </Row>
              <Row>
                <T style={{ flex: 1 }}>The day before</T>
                <T style={{ color: c.sub }}>9:00 am</T>
              </Row>
              <Pressable accessibilityRole="button" onPress={() => paywall('Choose your own reminder times, plus one week before, with Pro.')}>
                <Row last>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <T>Choose your own times</T>
                    <ProBadge />
                  </View>
                  <ChevronIcon color={c.sub} />
                </Row>
              </Pressable>
            </Card>
          ) : (
            <Card>
              <Row>
                <T style={{ flex: 1 }}>On the day</T>
                <DateTimeField mode="time" label="Reminder on the day" value={draft.rDay} onChange={(v) => set('rDay', v)} />
              </Row>
              <Row>
                <T style={{ flex: 1 }}>The day before</T>
                <DateTimeField mode="time" label="Reminder the day before" value={draft.rBefore} onChange={(v) => set('rBefore', v)} />
              </Row>
              <Row last>
                <T style={{ flex: 1 }}>One week before</T>
                <Toggle label="Remind one week before" color={accent} on={draft.rWeek} onPress={() => set('rWeek', !draft.rWeek)} />
              </Row>
            </Card>
          )}
        </View>

        {existing && (
          <Pressable
            accessibilityRole="button"
            onPress={del}
            style={{ minHeight: 54, borderRadius: 16, borderWidth: 1, borderColor: c.dangerLine, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <TrashIcon color={c.danger} />
            <Text style={{ color: c.danger, fontFamily: F.semibold, fontSize: 16 }}>{confirmDel ? 'Tap again to delete' : 'Delete countdown'}</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
