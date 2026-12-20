import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { isPro, type Saved } from '@/lib/store';
import { themeFg, themeHex } from '@/lib/themes';
import { info, sortCountdowns, type Countdown } from '@/lib/time';

type Hex = `#${string}`;
const hex = (s: string) => s as Hex;

function pick(data: Saved, now: number): Countdown | undefined {
  const chosen = data.items.find((x) => x.id === data.settings.widgetId);
  return chosen ?? sortCountdowns(data.items, now)[0]?.cd;
}

const OPEN = { clickAction: 'OPEN_APP' as const };
const PAYWALL = { clickAction: 'OPEN_URI', clickActionData: { uri: 'tillytimer://paywall' } };

function Empty({ dark }: { dark: boolean }) {
  return (
    <FlexWidget {...OPEN} style={{ height: 'match_parent', width: 'match_parent', backgroundColor: hex(dark ? '#17171C' : '#FFFFFF'), borderRadius: 22, padding: 14, justifyContent: 'center', alignItems: 'center' }}>
      <TextWidget text="Tap to add a countdown" style={{ fontSize: 14, color: hex(dark ? '#F5F5F7' : '#0B0B0F'), textAlign: 'center' }} />
    </FlexWidget>
  );
}

function Locked({ what, dark }: { what: string; dark: boolean }) {
  return (
    <FlexWidget {...PAYWALL} style={{ height: 'match_parent', width: 'match_parent', backgroundColor: hex(dark ? '#17171C' : '#111114'), borderRadius: 22, padding: 16, justifyContent: 'center', alignItems: 'center', flexGap: 8 }}>
      <FlexWidget style={{ backgroundColor: '#FFC83D', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
        <TextWidget text="PRO" style={{ fontSize: 11, fontWeight: 'bold', color: '#1A1400' }} />
      </FlexWidget>
      <TextWidget text={`The ${what} widget comes with Tilly Timer Pro. Tap to see plans.`} maxLines={3} style={{ fontSize: 13, color: '#FFFFFF', textAlign: 'center' }} />
    </FlexWidget>
  );
}

export function SmallWidget({ data, now, dark }: { data: Saved; now: number; dark: boolean }) {
  const cd = pick(data, now);
  if (!cd) return <Empty dark={dark} />;
  const i = info(cd, now);
  const fg = hex(themeFg(cd.theme));
  return (
    <FlexWidget {...OPEN} style={{ height: 'match_parent', width: 'match_parent', backgroundColor: hex(themeHex(cd.theme)), borderRadius: 22, padding: 14, justifyContent: 'space-between' }}>
      <TextWidget text={cd.emoji} style={{ fontSize: 20 }} />
      <FlexWidget style={{ width: 'match_parent' }}>
        <TextWidget text={i.big} maxLines={1} style={{ fontSize: i.big.length > 4 ? 30 : 44, fontWeight: 'bold', color: fg }} />
        <TextWidget text={i.unit} maxLines={1} style={{ fontSize: 12, fontWeight: '600', color: fg }} />
        <TextWidget text={cd.name} maxLines={1} truncate="END" style={{ fontSize: 13, fontWeight: '600', color: fg }} />
      </FlexWidget>
    </FlexWidget>
  );
}

export function MediumWidget({ data, now, dark }: { data: Saved; now: number; dark: boolean }) {
  if (!isPro(data.settings)) return <Locked what="medium" dark={dark} />;
  const cd = pick(data, now);
  if (!cd) return <Empty dark={dark} />;
  const i = info(cd, now);
  const fg = hex(themeFg(cd.theme));
  return (
    <FlexWidget {...OPEN} style={{ height: 'match_parent', width: 'match_parent', backgroundColor: hex(themeHex(cd.theme)), borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', flexGap: 12 }}>
      <FlexWidget style={{ flex: 1, flexGap: 4 }}>
        <TextWidget text={cd.emoji} style={{ fontSize: 22 }} />
        <TextWidget text={cd.name} maxLines={2} truncate="END" style={{ fontSize: 16, fontWeight: 'bold', color: fg }} />
        <TextWidget text={i.dateLabel} maxLines={1} style={{ fontSize: 12, color: fg }} />
      </FlexWidget>
      <FlexWidget style={{ alignItems: 'center' }}>
        <TextWidget text={i.big} maxLines={1} style={{ fontSize: i.big.length > 4 ? 32 : 46, fontWeight: 'bold', color: fg }} />
        <TextWidget text={i.unit.toUpperCase()} maxLines={1} style={{ fontSize: 10, fontWeight: '600', color: fg }} />
      </FlexWidget>
    </FlexWidget>
  );
}

export function LargeWidget({ data, now, dark }: { data: Saved; now: number; dark: boolean }) {
  if (!isPro(data.settings)) return <Locked what="large" dark={dark} />;
  const rows = sortCountdowns(data.items, now).slice(0, 5);
  const text = hex(dark ? '#F5F5F7' : '#0B0B0F');
  const sub = hex(dark ? '#A1A1AA' : '#5B5B66');
  if (!rows.length) return <Empty dark={dark} />;
  return (
    <FlexWidget {...OPEN} style={{ height: 'match_parent', width: 'match_parent', backgroundColor: hex(dark ? '#1C1C22' : '#FFFFFF'), borderRadius: 22, padding: 16, flexGap: 10 }}>
      <TextWidget text="UP NEXT" style={{ fontSize: 12, fontWeight: 'bold', color: sub, letterSpacing: 0.08 }} />
      {rows.map(({ cd, i }) => (
        <FlexWidget key={cd.id} style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', flexGap: 10 }}>
          <FlexWidget style={{ width: 8, height: 32, borderRadius: 4, backgroundColor: hex(themeHex(cd.theme)) }} />
          <TextWidget text={cd.emoji} style={{ fontSize: 18 }} />
          <FlexWidget style={{ flex: 1 }}>
            <TextWidget text={cd.name} maxLines={1} truncate="END" style={{ fontSize: 15, fontWeight: '600', color: text }} />
          </FlexWidget>
          <TextWidget text={i.big} maxLines={1} style={{ fontSize: 22, fontWeight: 'bold', color: text }} />
          <TextWidget text={i.short} style={{ fontSize: 11, color: sub }} />
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}

export const WIDGETS = {
  CountdownSmall: SmallWidget,
  CountdownMedium: MediumWidget,
  CountdownLarge: LargeWidget,
} as const;

export type WidgetName = keyof typeof WIDGETS;
