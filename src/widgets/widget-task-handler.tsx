import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadSaved } from '@/lib/store';
import { WIDGETS, type WidgetName } from './CountdownWidgets';

/** Runs in the background whenever Android asks for a widget to be drawn. */
export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const name = props.widgetInfo.widgetName as WidgetName;
  const Widget = WIDGETS[name];
  if (!Widget || props.widgetAction === 'WIDGET_DELETED') return;
  const data = await loadSaved();
  const now = Date.now();
  const a = data.settings.appearance;
  if (a) props.renderWidget(<Widget data={data} now={now} dark={a === 'dark'} />);
  else props.renderWidget({ light: <Widget data={data} now={now} dark={false} />, dark: <Widget data={data} now={now} dark /> });
}
