import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { initPurchases, TEST_MODE } from './purchases';
import { DARK, LIGHT, type Palette } from './themes';
import type { Alarm, Countdown } from './time';

// Everything is saved on this phone only. No accounts, servers or tracking.
export const STORAGE_KEY = 'tilly-timer/v1';

export type IconId = 'default' | 'black' | 'navy' | 'cream';

export type Settings = {
  onboarded: boolean;
  appearance: 'light' | 'dark' | null; // null = follow the phone
  testerPro: boolean; // TEST MODE ONLY: pretend to have Pro (until RevenueCat keys are added)
  purchasedPro: boolean; // last known Pro status from the store
  remindDefault: string; // Pro: default reminder time for new countdowns
  widgetId: string | null; // countdown shown on the Home Screen widget
  icon: IconId;
  songUri: string | null; // Pro: the person's own alarm song (copied into the app)
  songName: string;
  lockScreen: boolean; // Pro, Android: keep the widget countdown in a quiet Lock Screen notification
};

export type Saved = { items: Countdown[]; alarms: Alarm[]; settings: Settings };

const DEFAULT_SETTINGS: Settings = {
  onboarded: false, appearance: null, testerPro: false, purchasedPro: false,
  remindDefault: '09:00', widgetId: null, icon: 'default', songUri: null, songName: '',
  lockScreen: false,
};

/** Fill in anything missing from older saved data. */
export function normalise(raw: Partial<Saved> | null): Saved {
  const settings = { ...DEFAULT_SETTINGS, ...(raw?.settings ?? {}) };
  const items = ((raw?.items ?? []) as Partial<Countdown>[]).map((cd) => ({
    rDay: '09:00', rBefore: '09:00', rWeek: false, photo: null, ...cd,
  })) as Countdown[];
  return { items, alarms: raw?.alarms ?? [], settings };
}

export async function loadSaved(): Promise<Saved> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return normalise(raw ? JSON.parse(raw) : null);
  } catch {
    return normalise(null);
  }
}

export const isPro = (s: Settings) => s.purchasedPro || (TEST_MODE && s.testerPro);

type Store = {
  ready: boolean;
  items: Countdown[];
  alarms: Alarm[];
  settings: Settings;
  pro: boolean;
  dark: boolean;
  c: Palette;
  saveCountdown: (cd: Countdown) => void;
  deleteCountdown: (id: string) => void;
  saveAlarm: (a: Alarm) => void;
  deleteAlarm: (id: string) => void;
  setAlarms: (fn: (a: Alarm[]) => Alarm[]) => void;
  updateSettings: (patch: Partial<Settings>) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Saved>(normalise(null));
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  const scheme = useColorScheme();

  useEffect(() => {
    loadSaved()
      .then(setData)
      .finally(() => {
        loaded.current = true;
        setReady(true);
        initPurchases((pro) => setData((d) => (d.settings.purchasedPro === pro ? d : { ...d, settings: { ...d.settings, purchasedPro: pro } })));
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const saveCountdown = useCallback((cd: Countdown) => {
    setData((d) => {
      const exists = d.items.some((x) => x.id === cd.id);
      const items = exists ? d.items.map((x) => (x.id === cd.id ? cd : x)) : [...d.items, cd];
      return { ...d, items };
    });
  }, []);

  const deleteCountdown = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      items: d.items.filter((x) => x.id !== id),
      settings: d.settings.widgetId === id ? { ...d.settings, widgetId: null } : d.settings,
    }));
  }, []);

  const saveAlarm = useCallback((a: Alarm) => {
    setData((d) => {
      const exists = d.alarms.some((x) => x.id === a.id);
      return { ...d, alarms: exists ? d.alarms.map((x) => (x.id === a.id ? a : x)) : [...d.alarms, a] };
    });
  }, []);

  const deleteAlarm = useCallback((id: string) => {
    setData((d) => ({ ...d, alarms: d.alarms.filter((x) => x.id !== id) }));
  }, []);

  const setAlarms = useCallback((fn: (a: Alarm[]) => Alarm[]) => {
    setData((d) => ({ ...d, alarms: fn(d.alarms) }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const dark = data.settings.appearance ? data.settings.appearance === 'dark' : scheme === 'dark';

  const value = useMemo<Store>(
    () => ({
      ready,
      items: data.items,
      alarms: data.alarms,
      settings: data.settings,
      pro: isPro(data.settings),
      dark,
      c: dark ? DARK : LIGHT,
      saveCountdown,
      deleteCountdown,
      saveAlarm,
      deleteAlarm,
      setAlarms,
      updateSettings,
    }),
    [ready, data, dark, saveCountdown, deleteCountdown, saveAlarm, deleteAlarm, setAlarms, updateSettings],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

/** Current time, refreshed every `ms` milliseconds (for the live ticker). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(iv);
  }, [ms]);
  return now;
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
