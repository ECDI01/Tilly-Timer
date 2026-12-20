import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackIcon, F, Num } from '@/components/ui';
import { useNow, useStore } from '@/lib/store';
import { themeFg, themeHex } from '@/lib/themes';
import { parts, target } from '@/lib/time';

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items } = useStore();
  const now = useNow(1000);
  const insets = useSafeAreaInsets();
  const cd = items.find((x) => x.id === id);

  if (!cd) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Pressable onPress={() => router.back()}><Text>Countdown not found. Go back.</Text></Pressable>
      </View>
    );
  }

  const bg = themeHex(cd.theme);
  const fg = themeFg(cd.theme);
  const t = target(cd, now);
  const diff = t ? t.getTime() - now : 0;
  const p = parts(diff);
  const past = diff < 0;
  let daysLabel = p.days === '1' ? 'day to go' : 'days to go';
  if (past && cd.since) daysLabel = p.days === '1' ? 'day since' : 'days since';
  if (past && !cd.since) {
    p.days = '0'; p.hours = '00'; p.mins = '00'; p.secs = '00';
    daysLabel = 'The day has arrived';
  }
  const dateLong = t ? t.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const timeLine = cd.time && t ? t.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }).replace(/\s?(AM|PM)$/i, (m) => ' ' + m.trim().toLowerCase()) : '';
  const lightText = fg === '#FFFFFF';

  const box = (value: string, label: string) => (
    <View style={{ flex: 1, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.16)', padding: 12, alignItems: 'center', gap: 2 }}>
      <Num style={{ color: fg, fontSize: 34, lineHeight: 38 }}>{value}</Num>
      <Text style={{ color: fg, opacity: 0.85, fontSize: 13, fontFamily: F.regular }}>{label}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar style={lightText ? 'light' : 'dark'} />
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to list" onPress={() => router.back()} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <BackIcon color={fg} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/edit', params: { id: cd.id } })} style={{ minHeight: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.18)', justifyContent: 'center' }}>
          <Text style={{ color: fg, fontFamily: F.semibold, fontSize: 15 }}>Edit</Text>
        </Pressable>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: insets.bottom + 36, justifyContent: 'space-between', gap: 16 }}>
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <Text style={{ fontSize: 32 }}>{cd.emoji}</Text>
            <Text numberOfLines={1} style={{ flex: 1, color: fg, fontFamily: F.bold, fontSize: 26, letterSpacing: -0.5 }}>{cd.name}</Text>
          </View>
          <Text style={{ color: fg, opacity: 0.9, fontSize: 15, textAlign: 'center', fontFamily: F.regular }}>{dateLong}</Text>
          {!!timeLine && <Text style={{ color: fg, opacity: 0.9, fontSize: 15, textAlign: 'center', fontFamily: F.regular }}>{timeLine}</Text>}
        </View>

        <View style={{ alignItems: 'center', gap: 2 }}>
          <Num fit style={{ color: fg, fontSize: 116, lineHeight: 116 }}>{p.days}</Num>
          <Text style={{ color: fg, opacity: 0.92, fontSize: 20, fontFamily: F.semibold }}>{daysLabel}</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          {box(p.hours, 'hours')}
          {box(p.mins, 'minutes')}
          {box(p.secs, 'seconds')}
        </View>

        <View style={{ borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.16)' }}>
          <View style={{ minHeight: 46, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: fg, fontSize: 15, fontFamily: F.regular }}>Repeats</Text>
            <Text style={{ color: fg, fontSize: 15, fontFamily: F.semibold }}>{cd.repeat ? 'Every year' : 'Never'}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
