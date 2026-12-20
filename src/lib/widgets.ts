import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { createElement } from 'react';
import { WIDGETS, type WidgetName } from '@/widgets/CountdownWidgets';
import type { Saved } from './store';

/** Redraw every Tilly Timer widget on the Home Screen. */
export function updateWidgets(data: Saved) {
  if (Platform.OS !== 'android') return;
  const now = Date.now();
  (Object.keys(WIDGETS) as WidgetName[]).forEach((name) => {
    requestWidgetUpdate({
      widgetName: name,
      renderWidget: () => {
        const a = data.settings.appearance;
        const make = (dark: boolean) => createElement(WIDGETS[name], { data, now, dark });
        return a ? make(a === 'dark') : { light: make(false), dark: make(true) };
      },
    }).catch(() => {});
  });
}
