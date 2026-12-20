import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { DARK, LIGHT, type Palette } from './themes';
import type { Countdown } from './time';

// Everything is saved on this phone only. No accounts, servers or tracking.
const KEY = 'tilly-timer/v1';

type Settings = {
  onboarded: boolean;
  appearance: 'light' | 'dark' | null; // null = follow the phone
  testerPro: boolean; // TEST BUILDS ONLY: pretend to have Pro. Replaced by real purchases in stage 5.
};

type Saved = { items: Countdown[]; settings: Settings };

const DEFAULTS: Saved = { items: [], settings: { onboarded: false, appearance: null, testerPro: false } };

type Store = {
  ready: boolean;
  items: Countdown[];
  settings: Settings;
  pro: boolean;
  dark: boolean;
  c: Palette;
  saveCountdown: (cd: Countdown) => void;
  deleteCountdown: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Saved>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  const scheme = useColorScheme();

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Saved>;
          setData({ items: parsed.items ?? [], settings: { ...DEFAULTS.settings, ...(parsed.settings ?? {}) } });
        }
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const saveCountdown = useCallback((cd: Countdown) => {
    setData((d) => {
      const exists = d.items.some((x) => x.id === cd.id);
      return { ...d, items: exists ? d.items.map((x) => (x.id === cd.id ? cd : x)) : [...d.items, cd] };
    });
  }, []);

  const deleteCountdown = useCallback((id: string) => {
    setData((d) => ({ ...d, items: d.items.filter((x) => x.id !== id) }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const dark = data.settings.appearance ? data.settings.appearance === 'dark' : scheme === 'dark';

  const value = useMemo<Store>(
    () => ({
      ready,
      items: data.items,
      settings: data.settings,
      pro: data.settings.testerPro,
      dark,
      c: dark ? DARK : LIGHT,
      saveCountdown,
      deleteCountdown,
      updateSettings,
    }),
    [ready, data, dark, saveCountdown, deleteCountdown, updateSettings],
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
