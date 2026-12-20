import { router } from 'expo-router';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { requestPinWidget } from 'react-native-android-widget';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { BackIcon, F, IconButton, Num, ProBadge, SectionLabel, T } from '@/components/ui';
import { useNow, useStore } from '@/lib/store';
import { themeFg, themeHex } from '@/lib/themes';
import { info, sortCountdowns } from '@/lib/time';

export default function Widgets() {
  const { c, items, pro, settings, updateSettings, dark } = useStore();
  const insets = useSafeAreaInsets();
  const now = useNow(60000);
  const sorted = sortCountdowns(items, now);
  const cd = items.find((x) => x.id === settings.widgetId) ?? sorted[0]?.cd;
  const wi = cd ? info(cd, now) : null;
  const bg = cd ? themeHex(cd.theme) : '#1F2937';
  const fg = cd ? themeFg(cd.theme) : '#FFFFFF';

  const add = async (name: 'CountdownSmall' | 'CountdownMedium' | 'CountdownLarge', needsPro: boolean) => {
    if (needsPro && !pro) return router.push({ pathname: '/paywall', params: { reason: 'All widget sizes come with Pro.' } });
    let ok = false;
    if (Platform.OS === 'android') ok = await requestPinWidget({ widgetName: name }).catch(() => false);
    if (!ok) Alert.alert('Add a widget', 'Touch and hold an empty spot on your Home Screen, tap Widgets, then find Tilly Timer and drag the size you want onto your screen.');
  };

  const addButton = (label: string, onPress: () => void, locked: boolean) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 46, borderRadius: 14, backgroundColor: c.primaryBg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 12 }}>
      {locked && <ProBadge />}
      <Text style={{ color: c.primaryFg, fontFamily: F.semibold, fontSize: 15 }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8 }}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <IconButton label="Back" bg={c.surface} onPress={() => router.back()}>
          <BackIcon color={c.text} />
        </IconButton>
        <T style={{ fontSize: 28, fontFamily: F.bold, letterSpacing: -0.5 }}>Widgets</T>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 40, gap: 18 }}>
        <T style={{ color: c.sub, lineHeight: 22 }}>Pick which countdown your widget shows:</T>
        {items.length === 0 ? (
          <T style={{ color: c.sub }}>Add a countdown first, then come back here.</T>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {sorted.map(({ cd: x }) => {
              const on = cd?.id === x.id;
              return (
                <Pressable key={x.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => updateSettings({ widgetId: x.id })} style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: on ? c.primaryBg : c.line, backgroundColor: on ? c.primaryBg : c.surface, justifyContent: 'center' }}>
                  <Text numberOfLines={1} style={{ color: on ? c.primaryFg : c.text, fontFamily: F.semibold, fontSize: 14 }}>{x.emoji} {x.name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        <View style={{ gap: 10 }}>
          <SectionLabel>SMALL · FREE</SectionLabel>
          <View style={{ width: 160, height: 160, borderRadius: 24, backgroundColor: bg, padding: 14, justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 22 }}>{cd?.emoji ?? '⏳'}</Text>
            <View>
              <Num fit style={{ color: fg, fontSize: 46, lineHeight: 50 }}>{wi?.big ?? '0'}</Num>
              <Text numberOfLines={1} style={{ color: fg, fontSize: 12, fontFamily: F.semibold }}>{wi?.unit ?? 'days to go'}</Text>
              <Text numberOfLines={1} style={{ color: fg, fontSize: 13, fontFamily: F.semibold }}>{cd?.name ?? 'Your countdown'}</Text>
            </View>
          </View>
          {addButton('Add small widget', () => add('CountdownSmall', false), false)}
        </View>

        <View style={{ gap: 10 }}>
          <SectionLabel>MEDIUM</SectionLabel>
          <View style={{ height: 150, borderRadius: 24, backgroundColor: bg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontSize: 22 }}>{cd?.emoji ?? '⏳'}</Text>
              <Text numberOfLines={2} style={{ color: fg, fontSize: 16, fontFamily: F.bold }}>{cd?.name ?? 'Your countdown'}</Text>
              <Text numberOfLines={1} style={{ color: fg, fontSize: 12, fontFamily: F.regular }}>{wi?.dateLabel ?? ''}</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Num fit style={{ color: fg, fontSize: 46, lineHeight: 50 }}>{wi?.big ?? '0'}</Num>
              <Text style={{ color: fg, fontSize: 10, fontFamily: F.semibold }}>{(wi?.unit ?? 'days to go').toUpperCase()}</Text>
            </View>
          </View>
          {addButton('Add medium widget', () => add('CountdownMedium', true), !pro)}
        </View>

        <View style={{ gap: 10 }}>
          <SectionLabel>LARGE · UP NEXT</SectionLabel>
          <View style={{ borderRadius: 24, backgroundColor: dark ? '#1C1C22' : '#FFFFFF', borderWidth: 1, borderColor: c.line, padding: 16, gap: 10 }}>
            {sorted.slice(0, 5).map(({ cd: x, i }) => (
              <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 8, height: 32, borderRadius: 4, backgroundColor: themeHex(x.theme) }} />
                <Text style={{ fontSize: 18 }}>{x.emoji}</Text>
                <Text numberOfLines={1} style={{ flex: 1, color: c.text, fontSize: 15, fontFamily: F.semibold }}>{x.name}</Text>
                <Num style={{ fontSize: 22 }}>{i.big}</Num>
                <Text style={{ color: c.sub, fontSize: 11, width: 34 }}>{i.short}</Text>
              </View>
            ))}
            {sorted.length === 0 && <T style={{ color: c.sub }}>Your next five countdowns appear here.</T>}
          </View>
          {addButton('Add large widget', () => add('CountdownLarge', true), !pro)}
        </View>

        <T style={{ fontSize: 13, color: c.sub, lineHeight: 19 }}>
          Lock Screen: Android phones do not show widgets on the lock screen like iPhones do. Instead, Pro can keep this countdown on your lock screen as a quiet notification. Turn it on in Settings, under Show countdown on Lock Screen.
        </T>
      </ScrollView>
    </View>
  );
}
