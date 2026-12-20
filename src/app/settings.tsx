import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackIcon, Card, CheckIcon, ChevronIcon, F, IconButton, ProBadge, Row, SectionLabel, ShieldIcon, T, Toggle } from '@/components/ui';
import { useStore } from '@/lib/store';
import { GOLD, GOLD_TEXT } from '@/lib/themes';

export default function Settings() {
  const { c, dark, pro, settings, updateSettings } = useStore();
  const insets = useSafeAreaInsets();

  const seg = (label: string, on: boolean, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{ flex: 1, minHeight: 44, borderRadius: 12, backgroundColor: on ? c.primaryBg : 'transparent', alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ color: on ? c.primaryFg : c.sub, fontFamily: F.semibold, fontSize: 15 }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8 }}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <IconButton label="Back to list" bg={c.surface} onPress={() => router.back()}>
          <BackIcon color={c.text} />
        </IconButton>
        <T style={{ fontSize: 28, fontFamily: F.bold, letterSpacing: -0.5 }}>Settings</T>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 48, gap: 22 }}>
        {!pro ? (
          <View style={{ borderRadius: 24, backgroundColor: '#111114', padding: 22, gap: 14, borderWidth: 1, borderColor: '#2A2A31' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <ProBadge big />
              <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 18 }}>Get Tilly Timer Pro</Text>
            </View>
            <Text style={{ color: '#C9C9D1', fontFamily: F.regular, fontSize: 15, lineHeight: 22 }}>
              Unlimited countdowns and alarms, every theme, all 10 alarm sounds, sleep mode, photo backgrounds and all widget sizes.
            </Text>
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/paywall', params: { reason: 'Unlock everything Tilly Timer can do.' } })} style={{ minHeight: 50, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#111', fontFamily: F.bold, fontSize: 16 }}>See plans</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ borderRadius: 20, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' }}>
              <CheckIcon color={GOLD_TEXT} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T style={{ fontFamily: F.bold }}>Tilly Timer Pro is active</T>
              <T style={{ fontSize: 13, color: c.sub }}>Thanks for supporting an independent app</T>
            </View>
          </View>
        )}

        <View>
          <SectionLabel>APPEARANCE</SectionLabel>
          <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
            {seg('Light', !dark, () => updateSettings({ appearance: 'light' }))}
            {seg('Dark', dark, () => updateSettings({ appearance: 'dark' }))}
          </View>
        </View>

        <View>
          <SectionLabel>MORE</SectionLabel>
          <Card>
            <Pressable accessibilityRole="button" onPress={() => { updateSettings({ onboarded: false }); router.dismissTo('/'); }}>
              <Row last>
                <T style={{ flex: 1 }}>Show welcome screens again</T>
                <ChevronIcon color={c.sub} />
              </Row>
            </Pressable>
          </Card>
        </View>

        <View>
          <SectionLabel>TEST BUILD ONLY</SectionLabel>
          <Card>
            <Row last>
              <View style={{ flex: 1, gap: 2 }}>
                <T>Pretend I have Pro</T>
                <T style={{ fontSize: 13, color: c.sub }}>Switch between the Free and Pro versions. Removed before launch.</T>
              </View>
              <Toggle label="Pretend I have Pro" color={GOLD} on={settings.testerPro} onPress={() => updateSettings({ testerPro: !settings.testerPro })} />
            </Row>
          </Card>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingHorizontal: 4 }}>
          <ShieldIcon color="#16A34A" />
          <Text style={{ flex: 1, color: c.sub, fontFamily: F.regular, fontSize: 14, lineHeight: 20 }}>
            <Text style={{ color: c.text, fontFamily: F.semibold }}>Your data stays on this phone.</Text> No account, no servers, no tracking. Deleting the app deletes your countdowns.
          </Text>
        </View>
        <T style={{ textAlign: 'center', fontSize: 12, color: c.sub }}>Tilly Timer {Constants.expoConfig?.version ?? '1.0.0'} (test build)</T>
      </ScrollView>
    </View>
  );
}
