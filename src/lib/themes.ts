export type Theme = { id: string; name: string; hex: string; fg?: string; free?: boolean };

// Same 15 colours, in the same order, as the approved preview.
export const THEMES: Theme[] = [
  { id: 'red', name: 'Red', hex: '#DC2626', free: true },
  { id: 'blue', name: 'Blue', hex: '#2563EB', free: true },
  { id: 'yellow', name: 'Yellow', hex: '#FACC15', fg: '#1A1A1A', free: true },
  { id: 'orange', name: 'Orange', hex: '#F97316', fg: '#1A1A1A', free: true },
  { id: 'green', name: 'Green', hex: '#15803D', free: true },
  { id: 'purple', name: 'Purple', hex: '#9333EA' },
  { id: 'pink', name: 'Pink', hex: '#BE185D' },
  { id: 'lightblue', name: 'Light blue', hex: '#38BDF8', fg: '#0B1A2A' },
  { id: 'lime', name: 'Lime', hex: '#84CC16', fg: '#1A1A1A' },
  { id: 'teal', name: 'Teal', hex: '#0F766E' },
  { id: 'navy', name: 'Navy', hex: '#1E3A8A' },
  { id: 'magenta', name: 'Magenta', hex: '#A21CAF' },
  { id: 'brown', name: 'Brown', hex: '#8B4513' },
  { id: 'grey', name: 'Grey', hex: '#6B7280' },
  { id: 'black', name: 'Black', hex: '#111111' },
];

export const themeHex = (id: string) => THEMES.find((t) => t.id === id)?.hex ?? '#DC2626';
export const themeFg = (id: string) => THEMES.find((t) => t.id === id)?.fg ?? '#FFFFFF';

export type Palette = {
  bg: string; surface: string; text: string; sub: string; line: string; chip: string;
  primaryBg: string; primaryFg: string; danger: string; dangerLine: string; switchOff: string;
};

export const LIGHT: Palette = {
  bg: '#F5F5F7', surface: '#FFFFFF', text: '#0B0B0F', sub: '#5B5B66', line: '#E4E4EA', chip: '#EFEFF3',
  primaryBg: '#0B0B0F', primaryFg: '#FFFFFF', danger: '#C81E1E', dangerLine: '#F3C9C9', switchOff: '#D4D4DB',
};

export const DARK: Palette = {
  bg: '#0B0B0F', surface: '#17171C', text: '#F5F5F7', sub: '#A1A1AA', line: '#2A2A31', chip: '#26262D',
  primaryBg: '#F5F5F7', primaryFg: '#0B0B0F', danger: '#FF6B6B', dangerLine: '#5A2A2A', switchOff: '#3A3A42',
};

export const GOLD = '#FFC83D';
export const GOLD_TEXT = '#1A1400';
export const FREE_COUNTDOWN_LIMIT = 1;

export const EMOJIS: [string, string][] = [
  ['🎄', 'Christmas tree'], ['🎂', 'Birthday cake'], ['💍', 'Ring'], ['✈️', 'Plane'], ['🌴', 'Palm tree'], ['🎉', 'Party'],
  ['🏖️', 'Beach'], ['🎓', 'Graduation'], ['🏡', 'House'], ['💪', 'Muscle'], ['🎁', 'Gift'], ['❤️', 'Heart'],
];
