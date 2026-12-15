/**
 * Vibration. Phones running the app use Expo Haptics. In a browser, navigator.vibrate works where the browser
 * allows it (Chrome on Android); iPhone browsers never let a web page vibrate, so there it does nothing.
 */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type Buzz = 'tick' | 'medium' | 'strong' | 'nudge';

const WEB_PATTERN: Record<Buzz, number | number[]> = { tick: 8, medium: 40, strong: 90, nudge: [120, 80, 120, 80, 220] };

export function buzz(kind: Buzz): void {
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as (Navigator & { vibrate?: (p: number | number[]) => boolean }) | undefined;
    try { nav?.vibrate?.(WEB_PATTERN[kind]); } catch { /* not allowed */ }
    return;
  }
  if (kind === 'tick') void Haptics.selectionAsync();
  else if (kind === 'medium') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  else if (kind === 'strong') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  else void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}
