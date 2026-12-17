import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';
import { EMOJIS, type Motion } from '../lib/emoji';
import type { Position } from '../lib/seats';
import { nativeDriver } from '../theme';

/** Where an emoji starts: by the thrower's figure. */
function origin(pos: Position, w: number, h: number, cx: number, cy: number) {
  return pos === 'top' ? { x: cx, y: 70 } : pos === 'left' ? { x: 44, y: cy } : pos === 'right' ? { x: w - 44, y: cy } : { x: 64, y: h - 70 };
}

const FLIGHT_MS = 2200;

/** One emoji: three copies fly up from the thrower's seat, each moving its own way, then fade. */
export function EmojiFlight({ emoji, pos, w, h, cx, cy }: { emoji: number; pos: Position; w: number; h: number; cx: number; cy: number }) {
  const e = EMOJIS[emoji];
  if (!e) return null;
  const o = origin(pos, w, h, cx, cy);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Flyer key={i} char={e.char} motion={e.motion} x={o.x + (i - 1) * 26} y={o.y} delay={i * 140} big={i === 1} />
      ))}
    </>
  );
}

function Flyer({ char, motion, x, y, delay, big }: { char: string; motion: Motion; x: number; y: number; delay: number; big: boolean }) {
  const t = useRef(new Animated.Value(0)).current; // 0 → 1 over the whole flight
  const m = useRef(new Animated.Value(0)).current; // the repeating motion
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: FLIGHT_MS, delay, easing: Easing.out(Easing.quad), useNativeDriver: nativeDriver }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(m, { toValue: 1, duration: 260, easing: Easing.inOut(Easing.sin), useNativeDriver: nativeDriver }),
        Animated.timing(m, { toValue: 0, duration: 260, easing: Easing.inOut(Easing.sin), useNativeDriver: nativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, m, delay]);

  const rise = motion === 'drop' ? [-40, 90] : [0, -150];
  const transforms: object[] = [
    { translateY: t.interpolate({ inputRange: [0, 1], outputRange: rise }) },
    { scale: t.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.3, big ? 1.5 : 1.1, big ? 1.3 : 1] }) },
  ];
  if (motion === 'bounce') transforms.push({ translateY: m.interpolate({ inputRange: [0, 1], outputRange: [0, -18] }) });
  if (motion === 'shake') transforms.push({ translateX: m.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: [0, -8, 8, 0] }) });
  if (motion === 'spin') transforms.push({ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '720deg'] }) });
  if (motion === 'pulse') transforms.push({ scale: m.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] }) });
  if (motion === 'wobble') transforms.push({ rotate: m.interpolate({ inputRange: [0, 1], outputRange: ['-18deg', '18deg'] }) });
  if (motion === 'zigzag') transforms.push({ translateX: m.interpolate({ inputRange: [0, 1], outputRange: [-14, 14] }) });
  if (motion === 'grow') transforms.push({ scale: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1.6, 1.2] }) });
  if (motion === 'drop') transforms.push({ rotate: m.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '8deg'] }) });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.flyer, { left: x - 20, top: y - 20, opacity: t.interpolate({ inputRange: [0, 0.08, 0.75, 1], outputRange: [0, 1, 1, 0] }), transform: transforms as never }]}
    >
      <Text style={styles.char}>{char}</Text>
    </Animated.View>
  );
}

export const EMOJI_FLIGHT_MS = FLIGHT_MS + 400;

const styles = StyleSheet.create({
  flyer: { position: 'absolute', width: 40, height: 40, alignItems: 'center', justifyContent: 'center', zIndex: 30, elevation: 30 },
  char: { fontSize: 30 },
});
