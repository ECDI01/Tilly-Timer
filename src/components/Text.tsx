import { Text as RNText, TextInput as RNTextInput, type TextInputProps, type TextProps } from 'react-native';

// Phones with very large text settings would otherwise push words out of cards and
// buttons off screen. Text still grows with the phone's setting, up to 20% bigger.
export const MAX_FONT_SCALE = 1.2;

export function Text(props: TextProps) {
  return <RNText maxFontSizeMultiplier={MAX_FONT_SCALE} {...props} />;
}

export function TextInput(props: TextInputProps) {
  return <RNTextInput maxFontSizeMultiplier={MAX_FONT_SCALE} {...props} />;
}
