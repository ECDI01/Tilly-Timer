import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { F, Num, PrimaryButton, T } from '@/components/ui';
import { useNow, useStore } from '@/lib/store';
import { info } from '@/lib/time';

export default function Onboarding() {
  const { c, updateSettings } = useStore();
  const insets = useSafeAreaInsets();
  const [slide, setSlide] = useState(0);
  const now = useNow(60000);

  const finish = () => {
    updateSettings({ onboarded: true });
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
        <View style={{ alignSelf: 'center', width: 250, borderRadius: 28, backgroundColor: '#D9381E', paddingTop: 22, paddingBottom: 24, alignItems: 'center', gap: 4, transform: [{ rotate: '-3deg' }], shadowColor: '#D9381E', shadowOpacity: 0.35, shadowRadius: 20, shadowOffset: { width: 0, height: 18 }, elevation: 8 }}>
          <Text style={{ fontSize: 30 }}>🎄</Text>
          <Num style={{ color: '#fff', fontSize: 104, lineHeight: 110 }}>{xmasDays}</Num>
          <Text style={{ color: '#fff', opacity: 0.85, fontFamily: F.semibold, fontSize: 13, letterSpacing: 1 }}>DAYS UNTIL</Text>
          <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 20 }}>Christmas</Text>
        </View>
      ),
    },
    {
      title: 'Right on your Home Screen',
      body: "Add a widget and see your countdown every time you unlock your phone. We'll also remind you the day before and on the day.",
      art: (
        <View style={{ alignSelf: 'center', width: 270, borderRadius: 32, backgroundColor: '#1F2A44', padding: 20, gap: 16 }}>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <View style={{ flex: 1, aspectRatio: 1, borderRadius: 22, backgroundColor: '#1D4ED8', padding: 14, justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 20 }}>🌴</Text>
              <View>
                <Num style={{ color: '#fff', fontSize: 38, lineHeight: 40 }}>84</Num>
                <Text style={{ color: '#fff', fontFamily: F.semibold, fontSize: 11 }}>Bali trip</Text>
              </View>
            </View>
            <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {['#4B5A7A', '#5D6B8A', '#5D6B8A', '#4B5A7A'].map((bg, n) => (
                <View key={n} style={{ width: '42%', aspectRatio: 1, borderRadius: 14, backgroundColor: bg }} />
              ))}
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {['#4B5A7A', '#5D6B8A', '#4B5A7A', '#5D6B8A'].map((bg, n) => (
              <View key={n} style={{ flex: 1, aspectRatio: 1, borderRadius: 14, backgroundColor: bg }} />
            ))}
          </View>
        </View>
      ),
    },
    {
      title: 'Private by design',
      body: 'No account, no sign-up, no tracking. Your countdowns stay on this phone and nowhere else.',
      art: (
        <View style={{ alignSelf: 'center', width: 150, height: 150, borderRadius: 44, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke={c.text} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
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
      <View style={{ flex: 1, justifyContent: 'center', gap: 28 }}>
        {s.art}
        <View style={{ paddingHorizontal: 4 }}>
          <T style={{ fontSize: 30, lineHeight: 34, fontFamily: F.bold, textAlign: 'center', letterSpacing: -0.6, marginBottom: 12 }}>{s.title}</T>
          <T style={{ fontSize: 16, lineHeight: 24, color: c.sub, textAlign: 'center' }}>{s.body}</T>
        </View>
      </View>
      <View style={{ gap: 20 }}>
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
