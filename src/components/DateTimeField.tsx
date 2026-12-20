import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Platform, Pressable } from 'react-native';
import { Text, TextInput } from './Text';
import { F } from '@/components/ui';
import { useStore } from '@/lib/store';
import { fmtTime, hhmm, isoDate, parseLocal } from '@/lib/time';

type Props = { mode: 'date' | 'time'; value: string; onChange: (v: string) => void; label: string };

/** A tappable date or time. Uses each phone's own picker. */
export function DateTimeField({ mode, value, onChange, label }: Props) {
  const { c, dark } = useStore();
  const asDate = mode === 'date' ? parseLocal(value || isoDate(new Date()), '09:00') : parseLocal('2000-01-01', value || '09:00');
  const shown =
    mode === 'date'
      ? value ? asDate.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : 'Pick a date'
      : value ? fmtTime(value) : 'Pick a time';

  const handle = (_e: DateTimePickerEvent, d?: Date) => {
    if (d) onChange(mode === 'date' ? isoDate(d) : hhmm(d));
  };

  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        accessibilityLabel={label}
        value={asDate}
        mode={mode}
        display="compact"
        locale="en-AU"
        themeVariant={dark ? 'dark' : 'light'}
        onChange={handle}
      />
    );
  }

  if (Platform.OS === 'web') {
    return (
      <TextInput
        accessibilityLabel={label}
        value={value}
        placeholder={mode === 'date' ? 'YYYY-MM-DD' : 'HH:MM'}
        onChangeText={onChange}
        style={{ color: c.text, fontSize: 16, minWidth: 120, textAlign: 'right' }}
      />
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${shown}`}
      onPress={() => DateTimePickerAndroid.open({ value: asDate, mode, onChange: handle, is24Hour: false })}
      style={{ backgroundColor: c.chip, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}
    >
      <Text style={{ color: c.text, fontFamily: F.semibold, fontSize: 16 }}>{shown}</Text>
    </Pressable>
  );
}
