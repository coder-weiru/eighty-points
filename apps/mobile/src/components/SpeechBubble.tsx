import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import type { Position } from '../lib/seats';
import type { WorldId } from '../lib/themes';
import { useHoliday } from '../lib/theme';
import { nativeDriver, shadow } from '../theme';

/** What kind of line it is, which sets the bubble's shape. */
export type LineKind = 'play' | 'call' | 'chat' | 'nudge';

type Look = { bg: string; border: string; text: string; font?: string; corner?: string };

/** Each world's bubble: paper, ink and lettering to match its table. */
const LOOKS: Record<WorldId, Look> = {
  classic: { bg: '#fffbea', border: '#27306a', text: '#1a1f3d', corner: '🌙' },
  threekingdoms: { bg: '#f4e4bc', border: '#8b1e1e', text: '#3a1a0a', font: 'serif', corner: '⚔️' },
  squad: { bg: '#e3e8d0', border: '#4f5b2f', text: '#20260f', font: 'monospace', corner: '📻' },
  watermargin: { bg: '#f1ead6', border: '#1d1a18', text: '#1a1a1a', font: 'serif', corner: '🍶' },
  redchamber: { bg: '#fdeef2', border: '#c8443a', text: '#5a1a2a', font: 'serif', corner: '🌸' },
  journeywest: { bg: '#fff4cc', border: '#d4a537', text: '#7a2a10', font: 'serif', corner: '☁️' },
  foursymbols: { bg: '#f3f0e2', border: '#2e8a7a', text: '#1d2a26', font: 'serif', corner: '☯️' },
  immortals: { bg: '#eaf6f4', border: '#2e6f8a', text: '#123a44', font: 'serif', corner: '🍑' },
  beauties: { bg: '#fff0f4', border: '#c8607e', text: '#5a1a2e', font: 'serif', corner: '🌸' },
  tangpoets: { bg: '#f7f2e4', border: '#3a3530', text: '#1d1a18', font: 'serif', corner: '🖌️' },
  liaozhai: { bg: '#e8efe9', border: '#3a5a48', text: '#14241b', font: 'serif', corner: '🏮' },
};

/** A starburst for shouted calls, sized to the bubble. */
function burst(w: number, h: number): string {
  const pts: string[] = [];
  const n = 14;
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n;
    const r = i % 2 === 0 ? 1 : 0.8;
    pts.push(`${(w / 2 + (Math.cos(a) * w * r) / 2).toFixed(1)},${(h / 2 + (Math.sin(a) * h * r) / 2).toFixed(1)}`);
  }
  return pts.join(' ');
}

/**
 * A speech bubble by the player who spoke, until the next line. Plays are round pills, quick lines are
 * chat bubbles, calls are shouted in a starburst, and nudges float in a thought cloud. Colours and
 * lettering follow the table's world; at Christmas the edge turns red and green.
 */
export function SpeechBubble({ text, kind, pos, cx, cy, world, festive }: { text: string; kind: LineKind; pos: Position; cx: number; cy: number; world: WorldId; festive: boolean }) {
  const pop = useRef(new Animated.Value(0)).current;
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: kind === 'call' ? 4 : 6, tension: 120, useNativeDriver: nativeDriver }).start();
  }, [pop, kind]);
  const look = LOOKS[world] ?? LOOKS.classic;
  const holiday = useHoliday();
  const corner = festive ? '🎄' : holiday === 'spring' ? '🧧' : holiday === 'midautumn' ? '🥮' : look.corner;
  const border = festive ? '#c8102e' : look.border;
  const place =
    pos === 'top' ? { left: cx + 44, top: 6 }
      : pos === 'left' ? { left: 6, top: Math.max(0, cy - 150) }
        : pos === 'right' ? { right: 6, top: Math.max(0, cy - 150) }
          : { left: 56, bottom: 70 };
  const tailSide = pos === 'top' ? styles.tailLeft : pos === 'right' ? styles.tailRight : styles.tailBottom;
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const tilt = kind === 'call' ? (pos === 'right' ? '4deg' : '-4deg') : '0deg';

  const shape =
    kind === 'call' ? styles.call
      : kind === 'play' ? [styles.pill, { backgroundColor: look.bg, borderColor: border }]
        : kind === 'nudge' ? [styles.cloud, { backgroundColor: look.bg, borderColor: border, borderStyle: 'dashed' as const }]
          : [styles.chat, { backgroundColor: look.bg, borderColor: border }, festive && { borderColor: '#2e7d32' }];

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      onLayout={onLayout}
      style={[styles.wrap, place, shape, { opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }, { rotate: tilt }] }]}
    >
      {kind === 'call' && size.w > 0 && (
        <Svg style={StyleSheet.absoluteFill} width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
          <Polygon points={burst(size.w, size.h)} fill={festive ? '#ffe9a8' : '#ffe14d'} stroke={border} strokeWidth={2.5} />
        </Svg>
      )}
      <Text style={[styles.text, { color: look.text }, look.font ? { fontFamily: look.font } : null, kind === 'call' && styles.callText]}>{text}</Text>
      {kind === 'chat' && <View style={[styles.tail, tailSide, { backgroundColor: look.bg, borderColor: border }]} />}
      {kind === 'nudge' && (
        <>
          <View style={[styles.puff, styles.puffBig, tailSide, { backgroundColor: look.bg, borderColor: border }]} />
          <View style={[styles.puff, styles.puffSmall, tailSide, { backgroundColor: look.bg, borderColor: border }]} />
        </>
      )}
      {kind !== 'call' && corner && <Text style={styles.corner}>{corner}</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', maxWidth: 180, zIndex: 60, elevation: 12 },
  pill: { borderRadius: 999, borderWidth: 2, paddingHorizontal: 14, paddingVertical: 6, ...shadow },
  chat: { borderRadius: 16, borderWidth: 2, paddingHorizontal: 12, paddingVertical: 8, ...shadow },
  cloud: { borderRadius: 26, borderWidth: 2, paddingHorizontal: 16, paddingVertical: 10, ...shadow },
  call: { paddingHorizontal: 26, paddingVertical: 20 },
  text: { fontWeight: '700', fontSize: 13, textAlign: 'center' },
  callText: { fontWeight: '900', fontSize: 15, color: '#8b0000' },
  tail: { position: 'absolute', width: 12, height: 12, borderRightWidth: 2, borderBottomWidth: 2, transform: [{ rotate: '45deg' }] },
  tailBottom: { bottom: -7, left: 18 },
  tailLeft: { left: -7, top: 12, transform: [{ rotate: '135deg' }] },
  tailRight: { bottom: -7, right: 18 },
  puff: { position: 'absolute', borderWidth: 2, borderRadius: 99 },
  puffBig: { width: 12, height: 12, marginBottom: -8 },
  puffSmall: { width: 7, height: 7, marginBottom: -18, marginLeft: -8 },
  corner: { position: 'absolute', top: -10, right: -6, fontSize: 14 },
});
