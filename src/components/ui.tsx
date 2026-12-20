import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Text } from './Text';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { GOLD, GOLD_TEXT } from '@/lib/themes';
import { useStore } from '@/lib/store';

export const F = {
  num: 'SpaceGrotesk_700Bold',
  light: 'Inter_300Light',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export function T({ style, children, numberOfLines, adjustsFontSizeToFit, minimumFontScale }: { style?: StyleProp<TextStyle>; children: ReactNode; numberOfLines?: number; adjustsFontSizeToFit?: boolean; minimumFontScale?: number }) {
  const { c } = useStore();
  return (
    <Text numberOfLines={numberOfLines} adjustsFontSizeToFit={adjustsFontSizeToFit} minimumFontScale={minimumFontScale} style={[{ color: c.text, fontFamily: F.regular, fontSize: 16 }, style]}>
      {children}
    </Text>
  );
}

export function Num({ style, children, fit }: { style?: StyleProp<TextStyle>; children: ReactNode; fit?: boolean }) {
  const { c } = useStore();
  return (
    <Text numberOfLines={fit ? 1 : undefined} adjustsFontSizeToFit={fit} minimumFontScale={0.5} style={[{ color: c.text, fontFamily: F.num, fontVariant: ['tabular-nums'], letterSpacing: -0.5 }, style]}>{children}</Text>
  );
}

export function ProBadge({ big }: { big?: boolean }) {
  return (
    <View style={{ backgroundColor: GOLD, borderRadius: 999, paddingHorizontal: big ? 8 : 7, paddingVertical: big ? 4 : 3 }}>
      <Text style={{ color: GOLD_TEXT, fontFamily: F.bold, fontSize: big ? 11 : 10, letterSpacing: 0.6 }}>PRO</Text>
    </View>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  const { c } = useStore();
  return <Text style={{ fontFamily: F.semibold, fontSize: 13, color: c.sub, marginBottom: 8 }}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useStore();
  return (
    <View style={[{ backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }, style]}>
      {children}
    </View>
  );
}

export function Toggle({ on, onPress, color, label }: { on: boolean; onPress: () => void; color?: string; label: string }) {
  const { c } = useStore();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={{
        width: 52, height: 32, borderRadius: 16, padding: 3,
        backgroundColor: on ? (color ?? '#16A34A') : c.switchOff,
        alignItems: on ? 'flex-end' : 'flex-start', justifyContent: 'center',
      }}
    >
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFFFFF' }} />
    </Pressable>
  );
}

export function Row({ children, last, style }: { children: ReactNode; last?: boolean; style?: StyleProp<ViewStyle> }) {
  const { c } = useStore();
  return (
    <View
      style={[
        { minHeight: 56, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function PrimaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const { c } = useStore();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        { minHeight: 56, borderRadius: 18, backgroundColor: c.primaryBg, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, opacity: pressed ? 0.85 : 1 },
        style,
      ]}
    >
      <Text style={{ color: c.primaryFg, fontFamily: F.semibold, fontSize: 17 }}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ onPress, label, children, bg }: { onPress: () => void; label: string; children: ReactNode; bg?: string }) {
  const { c } = useStore();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, backgroundColor: bg ?? c.chip, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
    >
      {children}
    </Pressable>
  );
}

// Simple line icons
export const BackIcon = ({ color }: { color: string }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M15 5l-7 7 7 7" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const GearIcon = ({ color }: { color: string }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24"><Circle cx={12} cy={12} r={3.2} stroke={color} strokeWidth={2} fill="none" /><Path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" stroke={color} strokeWidth={2} strokeLinecap="round" /></Svg>
);
export const PlusIcon = ({ color }: { color: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2.6} strokeLinecap="round" /></Svg>
);
export const LockIcon = ({ color, size = 16 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Rect x={5} y={11} width={14} height={10} rx={2} fill={color} /><Path d="M8 11V8a4 4 0 018 0v3" stroke={color} strokeWidth={2.2} fill="none" /></Svg>
);
export const ChevronIcon = ({ color }: { color: string }) => (
  <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M9 5l7 7-7 7" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const CheckIcon = ({ color }: { color: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const TrashIcon = ({ color }: { color: string }) => (
  <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const ShieldIcon = ({ color }: { color: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z" stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" /></Svg>
);

const RING = ['#DC2626', '#F97316', '#FACC15', '#16A34A', '#2563EB', '#9333EA'];
export function AppIconArt({ size = 60, bg = '#FFFFFF', fg = '#0B0B0F' }: { size?: number; bg?: string; fg?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 170 170">
      <Rect width={170} height={170} rx={38} fill={bg} />
      <Circle cx={85} cy={85} r={46} fill="none" stroke="rgba(120,120,130,0.18)" strokeWidth={14} />
      {RING.map((col, i) => (
        <Circle key={col} cx={85} cy={85} r={46} fill="none" stroke={col} strokeWidth={14} strokeDasharray="39.1 400" strokeDashoffset={-38.5 * i} transform="rotate(-90 85 85)" />
      ))}
      <Path d="M66.6 69h36.8v7.4H89v24.6h-8.1V76.4H66.6z" fill={fg} />
    </Svg>
  );
}

export const AlarmIcon = ({ color }: { color: string }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx={12} cy={13} r={7.5} /><Path d="M12 9.5V13l2.5 1.6M4.5 4.5l3 -2M19.5 4.5l-3 -2" />
  </Svg>
);
export const WidgetIcon = ({ color }: { color: string }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round">
    <Rect x={3.5} y={3.5} width={7} height={7} rx={2} /><Rect x={13.5} y={3.5} width={7} height={7} rx={2} /><Rect x={3.5} y={13.5} width={17} height={7} rx={2} />
  </Svg>
);
export const MoonIcon = ({ color, size = 20 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round"><Path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></Svg>
);
export const NoteIcon = ({ color }: { color: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d="M9 18V5l11-2v13" /><Circle cx={6} cy={18} r={3} /><Circle cx={17} cy={16} r={3} /></Svg>
);
