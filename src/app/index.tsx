import { Redirect, router } from 'expo-router';
import { ImageBackground, Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlarmIcon, ChevronIcon, F, GearIcon, IconButton, Num, PlusIcon, ProBadge, T, WidgetIcon } from '@/components/ui';
import { alarmsSupported } from '@/lib/alarms';
import { useNow, useStore } from '@/lib/store';
import { FREE_COUNTDOWN_LIMIT, themeFg, themeHex } from '@/lib/themes';
import { sortCountdowns } from '@/lib/time';

export default function ListScreen() {
  const { items, pro, c, settings } = useStore();
  const now = useNow(30000);
  const insets = useSafeAreaInsets();

  if (!settings.onboarded) return <Redirect href="/onboarding" />;

  const rows = sortCountdowns(items, now);
  const todayLabel = new Date(now).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });

  const addNew = () => {
    if (!pro && items.length >= FREE_COUNTDOWN_LIMIT) {
      router.push({ pathname: '/paywall', params: { reason: 'The free version includes 1 countdown. Get Pro for unlimited countdowns.' } });
    } else {
      router.push('/edit');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 8 }}>
      <View style={{ paddingHorizontal: 20, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <T numberOfLines={1} style={{ flex: 1, fontSize: 14, fontFamily: F.semibold, color: c.sub }}>{todayLabel}</T>
          {alarmsSupported && (
            <IconButton label="Alarms" onPress={() => router.push('/alarms')}>
              <AlarmIcon color={c.text} />
            </IconButton>
          )}
          <IconButton label="Widgets" onPress={() => router.push('/widgets')}>
            <WidgetIcon color={c.text} />
          </IconButton>
          <IconButton label="Settings" onPress={() => router.push('/settings')}>
            <GearIcon color={c.text} />
          </IconButton>
        </View>
        <T style={{ fontSize: 34, fontFamily: F.bold, letterSpacing: -0.6 }}>Countdowns</T>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 120 }}>
        {!pro && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/paywall', params: { reason: 'Unlock unlimited countdowns, every colour theme and more.' } })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}
          >
            <ProBadge big />
            <Text style={{ flex: 1, fontSize: 14, lineHeight: 19, color: c.text, fontFamily: F.regular }}>
              <Text style={{ fontFamily: F.bold }}>{Math.min(items.length, FREE_COUNTDOWN_LIMIT)} of {FREE_COUNTDOWN_LIMIT} free countdown used.</Text>{' '}
              <Text style={{ color: c.sub }}>Unlock unlimited countdowns.</Text>
            </Text>
            <ChevronIcon color={c.sub} />
          </Pressable>
        )}

        {rows.map(({ cd, i }) => {
          const fg = cd.photo ? '#FFFFFF' : themeFg(cd.theme);
          return (
            <Pressable
              key={cd.id}
              accessibilityRole="button"
              accessibilityLabel={`${cd.name}, ${i.big} ${i.unit}`}
              onPress={() => router.push({ pathname: '/detail/[id]', params: { id: cd.id } })}
              style={({ pressed }) => ({
                minHeight: 92, borderRadius: 24, backgroundColor: themeHex(cd.theme), padding: 16, overflow: 'hidden',
                flexDirection: 'row', alignItems: 'center', gap: 12,
                opacity: (i.dd < 0 && !cd.since ? 0.6 : 1) * (pressed ? 0.9 : 1),
              })}
            >
              {!!cd.photo && (
                <ImageBackground source={{ uri: cd.photo }} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                  <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.38)' }} />
                </ImageBackground>
              )}
              <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 26 }}>{cd.emoji}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                <Text numberOfLines={1} style={{ color: fg, fontFamily: F.bold, fontSize: 18 }}>{cd.name}</Text>
                <Text numberOfLines={1} style={{ color: fg, opacity: 0.85, fontFamily: F.medium, fontSize: 13 }}>
                  {i.dateLabel}{cd.repeat ? ' · ↻ yearly' : ''}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Num style={{ color: fg, fontSize: 36, lineHeight: 40 }}>{i.big}</Num>
                <Text style={{ color: fg, opacity: 0.9, fontFamily: F.semibold, fontSize: 12 }}>{i.unit}</Text>
              </View>
            </Pressable>
          );
        })}

        {rows.length === 0 && (
          <T style={{ textAlign: 'center', color: c.sub, marginTop: 40, lineHeight: 22 }}>
            No countdowns yet.{'\n'}Tap the button below to add your first one.
          </T>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 16 }}>
        <Pressable
          accessibilityRole="button"
          onPress={addNew}
          style={({ pressed }) => ({
            minHeight: 56, borderRadius: 18, backgroundColor: c.primaryBg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
            opacity: pressed ? 0.85 : 1, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 15, shadowOffset: { width: 0, height: 10 }, elevation: 6,
          })}
        >
          <PlusIcon color={c.primaryFg} />
          <Text style={{ color: c.primaryFg, fontFamily: F.semibold, fontSize: 17 }}>New countdown</Text>
        </Pressable>
      </View>
    </View>
  );
}
