// The 10 alarm sounds from the preview. Files live in modules/tilly-alarm/android/src/main/res/raw.
export type Sound = { id: string; name: string; desc: string; free?: boolean };

export const SOUNDS: Sound[] = [
  { id: 'sunrise', name: 'Sunrise', desc: 'Soft notes that build gently', free: true },
  { id: 'classic', name: 'Classic', desc: 'The traditional beep beep', free: true },
  { id: 'chimes', name: 'Chimes', desc: 'Bright, clear and friendly', free: true },
  { id: 'marimba', name: 'Marimba', desc: 'Upbeat wooden tones' },
  { id: 'birdsong', name: 'Birdsong', desc: 'Morning chirps' },
  { id: 'harp', name: 'Harp', desc: 'A flowing arpeggio' },
  { id: 'bells', name: 'Bells', desc: 'Like a distant clock tower' },
  { id: 'ocean', name: 'Ocean waves', desc: 'Calm rolling surf' },
  { id: 'digital', name: 'Digital', desc: 'Fast and hard to ignore' },
  { id: 'pulse', name: 'Pulse', desc: 'Low, steady and urgent' },
];

export const FREE_ALARM_LIMIT = 1;

export const soundName = (id: string, songName?: string) =>
  id === 'song' ? (songName ? 'Your song: ' + songName : 'Your song') : (SOUNDS.find((s) => s.id === id) ?? SOUNDS[0]).name;

/** Native resource name for a sound id. */
export const soundResource = (id: string) => 'alarm_' + (SOUNDS.find((s) => s.id === id)?.id ?? 'sunrise');
