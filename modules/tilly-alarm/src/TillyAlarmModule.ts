import { NativeModule, requireOptionalNativeModule } from 'expo';
import type { NativeAlarm, RingingAlarm } from './TillyAlarm.types';

declare class TillyAlarmModule extends NativeModule {
  setAlarms(alarms: NativeAlarm[]): void;
  getRinging(): RingingAlarm | null;
  stopRinging(): void;
  snoozeRinging(minutes: number): void;
  consumeFiredOnce(): string[];
  canScheduleExactAlarms(): boolean;
  openExactAlarmSettings(): void;
  canUseFullScreenIntent(): boolean;
  openFullScreenIntentSettings(): void;
  setShowWhenLocked(enabled: boolean): void;
  previewSound(sound: string): void;
  stopPreview(): void;
}

// Optional so the app still opens where the native part isn't built in (e.g. web).
export default requireOptionalNativeModule<TillyAlarmModule>('TillyAlarm');
export type { NativeAlarm, RingingAlarm };
