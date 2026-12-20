import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { setAlternateAppIcon, supportsAlternateIcons } from 'expo-alternate-app-icons';
import { DateTimeField } from '@/components/DateTimeField';
import { restore, TEST_MODE } from '@/lib/purchases';
import { fmtTime } from '@/lib/time';
import { askReminderPermission } from '@/lib/reminders';
import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIconArt, BackIcon, Card, CheckIcon, ChevronIcon, F, IconButton, LockIcon, ProBadge, Row, SectionLabel, ShieldIcon, T, Toggle } from '@/components/ui';
import { useStore, type IconId } from '@/lib/store';
import { GOLD, GOLD_TEXT } from '@/lib/themes';

export default function Settings() {
  const { c, dark, pro, settings, updateSettings } = useStore();
  const insets = useSafeAreaInsets();
  const paywall = (reason: string) => router.push({ pathname: '/paywall', params: { reason } });

  const ICONS: { id: IconId; name: string; bg: string; fg: string; native: string | null }[] = [
    { id: 'default', name: 'White', bg: '#FFFFFF', fg: '#0B0B0F', native: null },
    { id: 'black', name: 'Black', bg: '#0B0B0F', fg: '#FFFFFF', native: 'IconBlack' },
    { id: 'navy', name: 'Navy', bg: '#1E3A8A', fg: '#FFFFFF', native: 'IconNavy' },
    { id: 'cream', name: 'Cream', bg: '#F6F0E1', fg: '#0B0B0F', native: 'IconCream' },
  ];
  const chooseIcon = async (ic: (typeof ICONS)[number]) => {
    if (!pro && ic.id !== 'default') return paywall('Choose a different app icon with Pro.');
    if (ic.id === settings.icon) return;
    try {
      if (Platform.OS !== 'web' && supportsAlternateIcons) await setAlternateAppIcon(ic.native);
      updateSettings({ icon: ic.id });
      if (Platform.OS === 'android') Alert.alert('App icon changed', 'Your new icon can take a few seconds to appear on your Home Screen.');
    } catch {
      Alert.alert('The app icon could not be changed on this phone.');
    }
  };

  const doRestore = async () => {
    const r = await restore();
    if (r === null) Alert.alert('Restore purchases', 'Test mode: there are no real purchases to restore yet.');
    else if (r) {
      updateSettings({ purchasedPro: true });
      Alert.alert('Pro restored', 'Welcome back! Everything is unlocked.');
    } else Alert.alert('Nothing to restore', 'No Pro purchase was found for this store account.');
  };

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
            <Pressable accessibilityRole="button" onPress={() => paywall('Unlock everything Tilly Timer can do.')} style={{ minHeight: 50, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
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
          <SectionLabel>APP ICON</SectionLabel>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {ICONS.map((ic) => {
              const locked = !pro && ic.id !== 'default';
              const on = settings.icon === ic.id;
              return (
                <Pressable key={ic.id} accessibilityRole="button" accessibilityLabel={ic.name + ' app icon' + (locked ? ', Pro only' : '')} accessibilityState={{ selected: on }} onPress={() => chooseIcon(ic)} style={{ width: '23%', alignItems: 'center', gap: 6 }}>
                  <View style={{ padding: 3, borderRadius: 20, borderWidth: 2, borderColor: on ? c.text : 'transparent' }}>
                    <View style={{ borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: c.line }}>
                      <AppIconArt size={58} bg={ic.bg} fg={ic.fg} />
                    </View>
                    {locked && (
                      <View style={{ position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFC83D', alignItems: 'center', justifyContent: 'center' }}>
                        <LockIcon color="#1A1400" size={12} />
                      </View>
                    )}
                  </View>
                  <T style={{ fontSize: 13 }}>{ic.name}</T>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <SectionLabel>NOTIFICATIONS</SectionLabel>
          <Card>
            {Platform.OS === 'android' && (pro ? (
              <Row>
                <View style={{ flex: 1 }}>
                  <T>Show countdown on Lock Screen</T>
                  <T style={{ fontSize: 13, color: c.sub }}>Keeps your widget countdown in a quiet notification</T>
                </View>
                <Toggle
                  label="Show countdown on Lock Screen"
                  on={settings.lockScreen}
                  onPress={async () => {
                    if (!settings.lockScreen) await askReminderPermission();
                    updateSettings({ lockScreen: !settings.lockScreen });
                  }}
                />
              </Row>
            ) : (
              <Pressable accessibilityRole="button" onPress={() => paywall('Keep your countdown on the Lock Screen with Pro.')}>
                <Row>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <T>Show countdown on Lock Screen</T>
                    <ProBadge />
                  </View>
                  <LockIcon color={c.sub} />
                </Row>
              </Pressable>
            ))}
            {pro ? (
              <Row last>
                <T style={{ flex: 1 }}>Default reminder time</T>
                <DateTimeField mode="time" label="Default reminder time" value={settings.remindDefault} onChange={(v) => updateSettings({ remindDefault: v })} />
              </Row>
            ) : (
              <Pressable accessibilityRole="button" onPress={() => paywall('Choose your own reminder times with Pro.')}>
                <Row last>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <T>Default reminder time</T>
                    <ProBadge />
                  </View>
                  <T style={{ color: c.sub }}>{fmtTime('09:00')}</T>
                </Row>
              </Pressable>
            )}
          </Card>
        </View>

        <View>
          <SectionLabel>MORE</SectionLabel>
          <Card>
            <Pressable accessibilityRole="button" onPress={() => router.push('/widgets')}>
              <Row>
                <T style={{ flex: 1 }}>Home Screen widgets</T>
                <ChevronIcon color={c.sub} />
              </Row>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={doRestore}>
              <Row>
                <T style={{ flex: 1 }}>Restore purchases</T>
                <ChevronIcon color={c.sub} />
              </Row>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => { updateSettings({ onboarded: false }); router.dismissTo('/'); }}>
              <Row last>
                <T style={{ flex: 1 }}>Show welcome screens again</T>
                <ChevronIcon color={c.sub} />
              </Row>
            </Pressable>
          </Card>
        </View>

        {TEST_MODE && (
        <View>
          <SectionLabel>TEST MODE ONLY</SectionLabel>
          <Card>
            <Row last>
              <View style={{ flex: 1, gap: 2 }}>
                <T>Pretend I have Pro</T>
                <T style={{ fontSize: 13, color: c.sub }}>Switch between Free and Pro. Disappears once real purchases are set up.</T>
              </View>
              <Toggle label="Pretend I have Pro" color={GOLD} on={settings.testerPro} onPress={() => updateSettings({ testerPro: !settings.testerPro })} />
            </Row>
          </Card>
        </View>
        )}

        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingHorizontal: 4 }}>
          <ShieldIcon color="#16A34A" />
          <Text style={{ flex: 1, color: c.sub, fontFamily: F.regular, fontSize: 14, lineHeight: 20 }}>
            <Text style={{ color: c.text, fontFamily: F.semibold }}>Your data stays on this phone.</Text> No account, no servers, no tracking. Deleting the app deletes your countdowns.
          </Text>
        </View>
        <T style={{ textAlign: 'center', fontSize: 12, color: c.sub }}>Tilly Timer {Constants.expoConfig?.version ?? '1.0.0'} </T>
      </ScrollView>
    </View>
  );
}
