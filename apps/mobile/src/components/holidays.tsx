/**
 * 春节 (Spring Festival) and Mid-Autumn decorations, original SVG art. Like the Christmas pieces in festive.tsx
 * they are laid over any world: hats and scarves on the figures, things on the table, a string along the top of
 * the screen and something drifting down.
 */
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Circle, Ellipse, G, Path, Rect, Svg, Text as SvgText } from 'react-native-svg';
import { nativeDriver } from '../theme';

export type Holiday = 'spring' | 'midautumn';
export const SPRING = { red: '#d42a2a', redDark: '#8e1010', gold: '#f5c542' };
export const MOON = { gold: '#ffe08a', night: '#1f2a5a', rabbit: '#fbf8f2' };

/** A red silk scarf with gold coins (春节) or a soft yellow one with a moon (Mid-Autumn), in the 64×36 body box. */
export function HolidayScarf({ kind }: { kind: Holiday }) {
  const main = kind === 'spring' ? SPRING.red : '#f2c45a';
  const trim = kind === 'spring' ? SPRING.gold : '#fff6d8';
  return (
    <G>
      <Path d="M16 5 Q32 13 48 5 L49 11 Q32 19 15 11 Z" fill={main} />
      <Path d="M16 9.5 Q32 17 48 9.5" stroke={trim} strokeWidth={1} fill="none" />
      <Path d="M37 13 L44 13 L45 27 L38 27 Z" fill={main} />
      {kind === 'spring' ? (
        <G>
          <Circle cx={41.3} cy={20} r={2.4} fill={SPRING.gold} />
          <Rect x={40.5} y={19.2} width={1.6} height={1.6} fill={main} />
        </G>
      ) : (
        <Path d="M42.5 17.5 a3 3 0 1 0 0 5 a2.3 2.3 0 1 1 0 -5 Z" fill={trim} />
      )}
      <Path d="M38 27 L38 30.5 M40 27 L40 31 M42 27 L42 30.5 M44 27 L44.5 31" stroke={trim} strokeWidth={1.1} strokeLinecap="round" />
    </G>
  );
}

/** A small hat for the head (64×56 box): a red cap with a gold 福 (春节), or a rabbit-ear headband (Mid-Autumn). */
export function HolidayHat({ kind }: { kind: Holiday }) {
  if (kind === 'spring') {
    return (
      <G>
        <Path d="M17 17 Q18 5 32 4 Q46 5 47 17 Z" fill={SPRING.red} />
        <Rect x={15} y={15} width={34} height={5} rx={2.5} fill={SPRING.gold} />
        <Circle cx={32} cy={4} r={3} fill={SPRING.gold} />
        <SvgText x={32} y={14.5} fontSize={8} fontWeight="bold" fill={SPRING.gold} textAnchor="middle">福</SvgText>
      </G>
    );
  }
  return (
    <G>
      <Path d="M14 18 Q32 8 50 18" stroke="#e8e2d6" strokeWidth={2.4} fill="none" />
      <Path d="M22 14 Q16 -4 22 -6 Q28 -4 26 13 Z" fill={MOON.rabbit} stroke="#d8d0c2" strokeWidth={0.8} />
      <Path d="M22.5 11 Q19 -1 22.5 -3 Q25 -1 24.5 11 Z" fill="#f5b8c4" />
      <Path d="M38 13 Q38 -4 44 -5 Q49 -2 42 14 Z" fill={MOON.rabbit} stroke="#d8d0c2" strokeWidth={0.8} />
      <Path d="M39.5 11 Q40 -1 43.5 -2.5 Q46 0 41.5 11 Z" fill="#f5b8c4" />
    </G>
  );
}

/** A diamond of red paper with 福, and a string of firecrackers: for the table's 200×200 box. */
function SpringTable({ c }: { c: number }) {
  return (
    <G>
      <G transform={`translate(${c - 48} ${c - 46}) rotate(45)`}>
        <Rect x={-10} y={-10} width={20} height={20} fill={SPRING.red} stroke={SPRING.gold} strokeWidth={1} />
      </G>
      {/* 福 upside down: 福到了, luck has arrived. */}
      <SvgText x={c - 48} y={c - 50} fontSize={14} fontWeight="bold" fill={SPRING.gold} textAnchor="middle" transform={`rotate(180 ${c - 48} ${c - 46})`}>福</SvgText>
      <G transform={`translate(${c + 44} ${c - 52}) rotate(25)`}>
        <Path d="M0 -4 Q2 4 0 30" stroke="#6b4a2b" strokeWidth={0.8} fill="none" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <G key={i}>
            <Rect x={-4.5} y={i * 5} width={4} height={3.4} rx={0.8} fill={SPRING.red} />
            <Rect x={0.5} y={i * 5 + 2} width={4} height={3.4} rx={0.8} fill={SPRING.red} />
          </G>
        ))}
      </G>
      {/* Two red envelopes. */}
      {[[c + 40, c + 44, -12], [c + 50, c + 40, 10]].map(([x, y, r], i) => (
        <G key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <Rect x={-5} y={-7} width={10} height={14} rx={1} fill={SPRING.red} stroke={SPRING.redDark} strokeWidth={0.5} />
          <Circle cx={0} cy={-1} r={2.4} fill={SPRING.gold} />
        </G>
      ))}
    </G>
  );
}

/** A plate of mooncakes and a sprig of osmanthus, for the table's 200×200 box. */
function MidAutumnTable({ c }: { c: number }) {
  return (
    <G>
      <G transform={`translate(${c - 46} ${c + 44})`}>
        <Ellipse cx={0} cy={0} rx={17} ry={12} fill="#f4f1ea" stroke="#c9c2b2" strokeWidth={0.8} />
        {[[-6, -2], [6, -2], [0, 5]].map(([x, y], i) => (
          <G key={i}>
            <Circle cx={x} cy={y} r={5.4} fill="#c98a3c" stroke="#8a5a22" strokeWidth={0.6} />
            <Circle cx={x} cy={y} r={3.2} fill="none" stroke="#e8b56a" strokeWidth={0.6} />
          </G>
        ))}
      </G>
      <G transform={`translate(${c + 48} ${c - 46}) rotate(-30)`}>
        <Path d="M-12 0 Q0 -2 12 0" stroke="#5a4a2a" strokeWidth={0.8} fill="none" />
        {[-9, -4, 1, 6, 10].map((x, i) => (
          <G key={i}>
            <Ellipse cx={x} cy={i % 2 ? 3 : -3} rx={2.6} ry={1.2} fill="#4f7a3a" />
            <Circle cx={x + 1} cy={i % 2 ? -1 : 1} r={1.1} fill="#f2a93b" />
          </G>
        ))}
      </G>
    </G>
  );
}

/** What 春节 or Mid-Autumn puts on any world's table: a layer over the 200×200 table. */
export function HolidayTable({ size, kind }: { size: number; kind: Holiday }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" style={StyleSheet.absoluteFill} pointerEvents="none">
      {kind === 'spring' ? <SpringTable c={100} /> : <MidAutumnTable c={100} />}
    </Svg>
  );
}

/** Red lanterns hanging along the top of the screen (春节), or the full moon with its rabbit (Mid-Autumn). */
export function HolidayTop({ width, kind }: { width: number; kind: Holiday }) {
  if (kind === 'midautumn') {
    const r = 24;
    const cy = 96;
    return (
      <Svg width={width} height={130} style={styles.top} pointerEvents="none">
        <Circle cx={width - 44} cy={cy} r={r + 8} fill={MOON.gold} opacity={0.18} />
        <Circle cx={width - 44} cy={cy} r={r} fill={MOON.gold} />
        <Circle cx={width - 54} cy={cy - 8} r={4} fill="#f0cc6a" />
        <Circle cx={width - 36} cy={cy + 8} r={3} fill="#f0cc6a" />
        <G transform={`translate(${width - 48} ${cy + 2})`}>
          <Ellipse cx={0} cy={4} rx={6} ry={4.5} fill="#e9c46a" />
          <Circle cx={5} cy={0} r={3.2} fill="#e9c46a" />
          <Ellipse cx={5} cy={-5} rx={1} ry={3.4} fill="#e9c46a" />
        </G>
      </Svg>
    );
  }
  const n = Math.max(4, Math.round(width / 70));
  return (
    <Svg width={width} height={40} style={styles.top} pointerEvents="none">
      <Path d={`M0 3 Q${width / 2} 12 ${width} 3`} stroke="#5a2a10" strokeWidth={1.2} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const x = ((i + 0.5) / n) * width;
        const y = 6 + 6 * Math.sin(((i + 0.5) / n) * Math.PI);
        return (
          <G key={i}>
            <Path d={`M${x} ${y} L${x} ${y + 4}`} stroke="#5a2a10" strokeWidth={1} />
            <Rect x={x - 5} y={y + 3} width={10} height={2.4} fill={SPRING.gold} />
            <Ellipse cx={x} cy={y + 13} rx={9} ry={8} fill={SPRING.red} />
            <Path d={`M${x - 4} ${y + 6} Q${x - 6} ${y + 13} ${x - 4} ${y + 20} M${x + 4} ${y + 6} Q${x + 6} ${y + 13} ${x + 4} ${y + 20}`} stroke={SPRING.redDark} strokeWidth={0.6} fill="none" />
            <Rect x={x - 5} y={y + 20} width={10} height={2.4} fill={SPRING.gold} />
            <Path d={`M${x} ${y + 22} L${x} ${y + 30}`} stroke={SPRING.gold} strokeWidth={1.4} />
          </G>
        );
      })}
    </Svg>
  );
}

/** Red and pink plum petals (春节) or little gold osmanthus flowers (Mid-Autumn) drifting down the screen. */
export function HolidayFall({ kind, count = 22 }: { kind: Holiday; count?: number }) {
  const { width, height } = useWindowDimensions();
  const bits = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      x: ((i * 41) % 100) / 100,
      size: 4 + ((i * 7) % 4),
      duration: 10000 + ((i * 1500) % 7000),
      delay: (i * 733) % 9000,
      drift: ((i % 5) - 2) * 12,
      color: kind === 'spring' ? (i % 3 ? '#e8384a' : '#f7a1b0') : i % 3 ? '#f2b33d' : '#ffe08a',
    })),
    [count, kind],
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {bits.map((b, i) => <Bit key={i} {...b} round={kind === 'midautumn'} width={width} height={height} />)}
    </View>
  );
}

function Bit({ x, size, duration, delay, drift, color, round, width, height }: { x: number; size: number; duration: number; delay: number; drift: number; color: string; round: boolean; width: number; height: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: nativeDriver }));
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [t, duration, delay]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x * width,
        top: -10,
        width: size,
        height: round ? size : size * 0.7,
        borderRadius: round ? size : size / 2,
        borderTopLeftRadius: round ? size : 0,
        backgroundColor: color,
        opacity: 0.85,
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, height + 20] }) },
          { translateX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, drift, 0] }) },
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', round ? '0deg' : '540deg'] }) },
        ],
      }}
    />
  );
}

const styles = StyleSheet.create({ top: { position: 'absolute', top: 0, left: 0 } });
