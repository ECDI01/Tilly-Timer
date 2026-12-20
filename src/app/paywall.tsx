import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { F } from '@/components/ui';
import { useStore } from '@/lib/store';
import { buy as buyPlan, loadPrices, restore, TEST_MODE, type PlanPrices } from '@/lib/purchases';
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
  Platform.OS === 'ios' ? 'Every widget size, plus Lock Screen widgets' : 'All widget sizes, plus your countdown on the Lock Screen',
  'Choose your own reminder times',
  'Extra app icons',
];

export default function Paywall() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const { updateSettings } = useStore();
  const insets = useSafeAreaInsets();
  const [plan, setPlan] = useState<(typeof PLANS)[number]['id']>('yearly');
  const [prices, setPrices] = useState<PlanPrices>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadPrices().then(setPrices);
  }, []);

  const price = (id: (typeof PLANS)[number]['id']) => prices[id] ?? PLANS.find((p) => p.id === id)!.price;
  const cta = plan === 'yearly' ? 'Start my free week' : plan === 'monthly' ? `Subscribe for ${price('monthly')}/month` : `Buy once for ${price('lifetime')}`;
  const fine =
    (plan === 'lifetime' ? 'One-off payment. No subscription.' : 'Cancel anytime in your App Store or Google Play settings.') +
    (TEST_MODE ? ' Test mode: no payment is taken.' : prices.yearly ? '' : ' Prices in AUD.');

  const buy = async () => {
    if (busy) return;
    if (TEST_MODE) {
      updateSettings({ testerPro: true });
      router.back();
      setTimeout(() => Alert.alert('Welcome to Pro!', 'Test mode only, no payment taken. You can switch Pro off again in Settings.'), 300);
      return;
    }
    setBusy(true);
    const res = await buyPlan(plan);
    setBusy(false);
    if (res === 'pro') {
      updateSettings({ purchasedPro: true });
      router.back();
      setTimeout(() => Alert.alert('Welcome to Pro!', 'Thanks for supporting Tilly Timer. Everything is unlocked.'), 300);
    } else if (res === 'error') {
      Alert.alert('Purchase didn’t go through', 'Nothing was charged. Please check your connection and try again.');
    }
  };

  const doRestore = async () => {
    const r = await restore();
    if (r === null) Alert.alert('Restore purchases', 'Test mode: there are no real purchases to restore yet.');
    else if (r) {
      updateSettings({ purchasedPro: true });
      Alert.alert('Pro restored', 'Welcome back! Everything is unlocked.');
      router.back();
    } else Alert.alert('Nothing to restore', 'No Pro purchase was found for this store account.');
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
                <Text style={{ color: '#B5B5BF', fontFamily: F.regular, fontSize: 13 }}>{p.id === 'yearly' && prices.yearly ? `7-day free trial, then ${prices.yearly}/year` : p.note}</Text>
              </View>
              <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 17 }}>{price(p.id)}</Text>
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
        <Text style={{ color: GOLD_TEXT, fontFamily: F.bold, fontSize: 17 }}>{busy ? 'One moment…' : cta}</Text>
      </Pressable>
      <Text style={{ color: '#A1A1AA', fontFamily: F.regular, fontSize: 12, lineHeight: 17, textAlign: 'center' }}>{fine}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
        <Pressable accessibilityRole="button" onPress={doRestore} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}>
          <Text style={{ color: '#C9C9D1', fontSize: 13, textDecorationLine: 'underline', fontFamily: F.regular }}>Restore purchases</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}>
          <Text style={{ color: '#C9C9D1', fontSize: 13, textDecorationLine: 'underline', fontFamily: F.regular }}>Not now</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
