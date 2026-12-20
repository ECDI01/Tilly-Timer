export type NativeAlarm = {
  id: string;
  hour: number;
  minute: number;
  /** 0 = Sunday ... 6 = Saturday. Empty = ring once. */
  days: number[];
  label: string;
  /** Built-in sound name (e.g. "alarm_sunrise") or a file:// address of the person's own song. */
  sound: string;
  snooze: boolean;
  enabled: boolean;
  /** Ring once at this exact time (ms). Used for the test alarm. */
  atMs?: number;
};

export type RingingAlarm = { id: string; hour: number; minute: number; label: string; sound: string; snooze: boolean };
