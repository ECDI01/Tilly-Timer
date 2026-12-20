import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { F } from '@/components/ui';
import { useStore } from '@/lib/store';
import { GOLD, GOLD_TEXT } from '@/lib/themes';

// Prices and wording match the approved preview. Real purchases (RevenueCat) arrive in stage 5.
const PLANS = [
  { id: 'yearly', name: 'Yearly', price: '$14.99', note: '7-day free trial, then $14.99/year (about $1.25/month)', badge: 'BEST VALUE' },
  { id: 'monthly', name: 'Monthly', price: '$2.99', note: 'Billed every month' },
  { id: 'lifetime', name: 'Lifetime', price: '$29.99', note: 'Pay once, yours forever' },
] as const;

const PERKS = [
  'Unlimited countdowns and alarms',
  'All 10 alarm sounds, your own songs and sleep mode',
  'All 15 colour themes',
  'Photo backgrounds',
  'Every widget size, plus Lock Screen',
  'Choose your own reminder times',
  'Extra app icons',
];

export default function Paywall() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const { updateSettings } = useStore();
  const insets = useSafeAreaInsets();
  const [plan, setPlan] = useState<(typeof PLANS)[number]['id']>('yearly');

  const cta = plan === 'yearly' ? 'Start my free week' : plan === 'monthly' ? 'Subscribe for $2.99/month' : 'Buy once for $29.99';
  const fine =
    (plan === 'lifetime' ? 'One-off payment. No subscription.' : 'Cancel anytime in your App Store or Google Play settings.') +
    ' Prices in AUD. This is a test build, so no payment is taken.';

  const buy = () => {
    updateSettings({ testerPro: true });
    router.back();
    setTimeout(() => Alert.alert('Welcome to Pro!', 'Test build only, no payment taken. You can switch Pro off again in Settings.'), 300);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0E0E12' }} contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: insets.bottom + 34, gap: 18 }}>
      <View style={{ alignItems: 'flex-end', paddingTop: insets.top > 30 ? 0 : insets.top }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#23232A', alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={16} height={16} viewBox="0 0 24 24"><Path d="M6 6l12 12M18 6L6 18" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" /></Svg>
        </Pressable>
      </View>

      <View style={{ gap: 8 }}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: GOLD, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 }}>
          <Text style={{ color: GOLD_TEXT, fontFamily: F.bold, fontSize: 11, letterSpacing: 0.6 }}>TILLY TIMER PRO</Text>
        </View>
        <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 30, lineHeight: 34, letterSpacing: -0.6 }}>Count down to everything</Text>
        {!!reason && <Text style={{ color: '#C9C9D1', fontFamily: F.regular, fontSize: 15, lineHeight: 21 }}>{reason}</Text>}
      </View>

      <View style={{ gap: 10 }}>
        {PERKS.map((p) => (
          <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M5 12l5 5 9-10" stroke={GOLD} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
            <Text style={{ color: '#fff', fontFamily: F.regular, fontSize: 15, flex: 1 }}>{p}</Text>
          </View>
        ))}
      </View>

      <View accessibilityRole="radiogroup" style={{ gap: 12, paddingTop: 4 }}>
        {PLANS.map((p) => {
          const on = plan === p.id;
          const border = on ? GOLD : '#2E2E36';
          return (
            <Pressable
              key={p.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setPlan(p.id)}
              style={{ minHeight: 64, borderRadius: 16, borderWidth: 2, borderColor: border, backgroundColor: on ? '#1B1A14' : '#16161B', paddingVertical: 10, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: border, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: on ? GOLD : 'transparent' }} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 16 }}>{p.name}</Text>
                <Text style={{ color: '#B5B5BF', fontFamily: F.regular, fontSize: 13 }}>{p.note}</Text>
              </View>
              <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 17 }}>{p.price}</Text>
              {'badge' in p && (
                <View style={{ position: 'absolute', top: -11, right: 14, backgroundColor: GOLD, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ color: GOLD_TEXT, fontFamily: F.bold, fontSize: 10, letterSpacing: 0.4 }}>{p.badge}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <Pressable accessibilityRole="button" onPress={buy} style={({ pressed }) => ({ minHeight: 56, borderRadius: 18, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
        <Text style={{ color: GOLD_TEXT, fontFamily: F.bold, fontSize: 17 }}>{cta}</Text>
      </Pressable>
      <Text style={{ color: '#A1A1AA', fontFamily: F.regular, fontSize: 12, lineHeight: 17, textAlign: 'center' }}>{fine}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
        <Pressable accessibilityRole="button" onPress={() => Alert.alert('Restore purchases', 'This will work once real purchases are added in a later test build.')} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}>
          <Text style={{ color: '#C9C9D1', fontSize: 13, textDecorationLine: 'underline', fontFamily: F.regular }}>Restore purchases</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}>
          <Text style={{ color: '#C9C9D1', fontSize: 13, textDecorationLine: 'underline', fontFamily: F.regular }}>Not now</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
