import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { F, Num, PrimaryButton, T } from '@/components/ui';
import { askReminderPermission } from '@/lib/reminders';
import { useNow, useStore } from '@/lib/store';
import { info } from '@/lib/time';

export default function Onboarding() {
  const { c, updateSettings } = useStore();
  const insets = useSafeAreaInsets();
  const [slide, setSlide] = useState(0);
  const now = useNow(60000);
  const { width, height } = useWindowDimensions();
  // Shrink the pictures on narrow or short screens so everything fits with padding.
  const k = Math.max(0.55, Math.min(1, (width - 48) / 280, (height * 0.32) / 270));
  const z = (n: number) => Math.round(n * k);

  const finish = () => {
    updateSettings({ onboarded: true });
    askReminderPermission().catch(() => {});
    router.replace('/');
  };
  const next = () => (slide < 2 ? setSlide(slide + 1) : finish());

  const xmas = info({ date: '2000-12-25', time: '', repeat: true, since: false }, now);
  const xmasDays = xmas.dd === 0 ? '0' : xmas.big;

  const slides = [
    {
      title: 'Count down to what matters',
      body: 'Holidays, birthdays, weddings and trips. See exactly how long is left, down to the second.',
      art: (
        <View style={{ alignSelf: 'center', width: z(250), borderRadius: z(28), backgroundColor: '#D9381E', paddingTop: z(22), paddingBottom: z(24), paddingHorizontal: 12, alignItems: 'center', gap: z(4), transform: [{ rotate: '-3deg' }], shadowColor: '#D9381E', shadowOpacity: 0.35, shadowRadius: 20, shadowOffset: { width: 0, height: 18 }, elevation: 8 }}>
          <Text allowFontScaling={false} style={{ fontSize: z(30) }}>🎄</Text>
          <Num fit style={{ color: '#fff', fontSize: z(104), lineHeight: z(110) }}>{xmasDays}</Num>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: '#fff', opacity: 0.85, fontFamily: F.semibold, fontSize: z(13), letterSpacing: 1 }}>DAYS UNTIL</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: '#fff', fontFamily: F.bold, fontSize: z(20) }}>Christmas</Text>
        </View>
      ),
    },
    {
      title: 'Right on your Home Screen',
      body: "Add a widget and see your countdown every time you unlock your phone. We'll also remind you the day before and on the day.",
      art: (
        <View style={{ alignSelf: 'center', width: z(270), borderRadius: z(32), backgroundColor: '#1F2A44', padding: z(20), gap: z(16) }}>
          <View style={{ flexDirection: 'row', gap: z(16) }}>
            <View style={{ flex: 1, aspectRatio: 1, borderRadius: z(22), backgroundColor: '#1D4ED8', padding: z(12), justifyContent: 'space-between', overflow: 'hidden' }}>
              <Text allowFontScaling={false} style={{ fontSize: z(20) }}>🌴</Text>
              <View>
                <Num fit style={{ color: '#fff', fontSize: z(38), lineHeight: z(40) }}>84</Num>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} style={{ color: '#fff', fontFamily: F.semibold, fontSize: z(11) }}>Bali trip</Text>
              </View>
            </View>
            <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'space-between' }}>
              {['#4B5A7A', '#5D6B8A', '#5D6B8A', '#4B5A7A'].map((bg, n) => (
                <View key={n} style={{ width: '40%', aspectRatio: 1, borderRadius: z(14), backgroundColor: bg }} />
              ))}
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: z(12) }}>
            {['#4B5A7A', '#5D6B8A', '#4B5A7A', '#5D6B8A'].map((bg, n) => (
              <View key={n} style={{ flex: 1, aspectRatio: 1, borderRadius: z(14), backgroundColor: bg }} />
            ))}
          </View>
        </View>
      ),
    },
    {
      title: 'Private by design',
      body: 'No account, no sign-up, no tracking. Your countdowns stay on this phone and nowhere else.',
      art: (
        <View style={{ alignSelf: 'center', width: z(150), height: z(150), borderRadius: z(44), backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={z(64)} height={z(64)} viewBox="0 0 24 24" fill="none" stroke={c.text} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
            <Path d="M9 12l2 2 4-4" />
          </Svg>
        </View>
      ),
    },
  ];
  const s = slides[slide];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16, paddingHorizontal: 24 }}>
      <View style={{ alignItems: 'flex-end' }}>
        <Pressable accessibilityRole="button" onPress={finish} hitSlop={10} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}>
          <T style={{ fontFamily: F.semibold, color: c.sub }}>Skip</T>
        </Pressable>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', gap: z(28), paddingVertical: 16 }} showsVerticalScrollIndicator={false}>
        {s.art}
        <View style={{ paddingHorizontal: 4 }}>
          <T style={{ fontSize: width < 360 ? 24 : 28, lineHeight: width < 360 ? 29 : 33, fontFamily: F.bold, textAlign: 'center', letterSpacing: -0.6, marginBottom: 10 }}>{s.title}</T>
          <T style={{ fontSize: 16, lineHeight: 23, color: c.sub, textAlign: 'center' }}>{s.body}</T>
        </View>
      </ScrollView>
      <View style={{ gap: 20, paddingTop: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
          {[0, 1, 2].map((n) => (
            <View key={n} style={{ width: n === slide ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: n === slide ? c.text : c.line }} />
          ))}
        </View>
        <PrimaryButton label={slide < 2 ? 'Next' : 'Get started'} onPress={next} />
      </View>
    </View>
  );
}
