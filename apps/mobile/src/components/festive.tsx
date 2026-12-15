/**
 * Christmas decorations, original art drawn here in SVG: Santa hats and scarves for the figures, Santa jokers,
 * a holly wreath for the tablecloth, and falling snow. Used only when the Christmas look is on (see lib/theme).
 */
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Rect, Svg } from 'react-native-svg';
import { nativeDriver } from '../theme';

export const XMAS = { red: '#d62f3a', redDark: '#9e1b26', green: '#1f7a3d', greenDark: '#145228', gold: '#f2c14e', snow: '#ffffff' };

/** A floppy Santa hat over the top of a figure's head, in the 64×56 head box. */
export function SantaHat() {
  return (
    <G>
      <Path d="M15 19 C16 8 27 1 40 2 C49 3 54 8 56 15 L52 16 C50 11 46 9 42 10 C46 13 48 16 49 19 Z" fill={XMAS.red} />
      <Path d="M22 16 C25 9 32 5 40 4" stroke={XMAS.redDark} strokeWidth={1.4} fill="none" opacity={0.5} strokeLinecap="round" />
      <Rect x={12} y={15} width={40} height={7} rx={3.5} fill={XMAS.snow} stroke="#dfe6ee" strokeWidth={0.8} />
      <Circle cx={55} cy={16} r={4.4} fill={XMAS.snow} stroke="#dfe6ee" strokeWidth={0.8} />
    </G>
  );
}

/** A knitted scarf round a figure's neck, in the 64×36 body box. Green for even seats, red for odd. */
export function Scarf({ seat = 0 }: { seat?: number }) {
  const main = seat % 2 ? XMAS.red : XMAS.green;
  const stripe = seat % 2 ? XMAS.snow : XMAS.red;
  return (
    <G>
      <Path d="M16 5 Q32 13 48 5 L49 11 Q32 19 15 11 Z" fill={main} />
      <Path d="M24 9.6 L24 15.4 M32 11 L32 17 M40 9.6 L40 15.4" stroke={stripe} strokeWidth={2.2} />
      <Path d="M37 13 L44 13 L45 28 L38 28 Z" fill={main} />
      <Path d="M37.6 18 L44.4 18 M38 23 L44.8 23" stroke={stripe} strokeWidth={2} />
      <Path d="M38 28 L38 31 M40 28 L40 31.5 M42 28 L42 31 M44 28 L44.5 31.5" stroke={main} strokeWidth={1.2} strokeLinecap="round" />
    </G>
  );
}

/**
 * Santa as a joker face, in the card's 52×74 box (the left strip keeps the JOKER index). The big joker is in
 * full colour; the small joker is black and white, as jokers traditionally are.
 */
export function SantaJoker({ big }: { big: boolean }) {
  const red = big ? XMAS.red : '#222';
  const redDark = big ? XMAS.redDark : '#000';
  const skin = big ? '#f6c9a8' : '#fff';
  const cheek = big ? '#f08a8a' : '#bbb';
  const line = '#2b2b2b';
  return (
    <G>
      <Rect x={0.5} y={0.5} width={51} height={73} rx={5.5} fill="#fff" stroke="#c9c9c9" strokeWidth={1} />
      {/* Snowflakes in the corners. */}
      <G stroke={big ? '#9cc9ee' : '#999'} strokeWidth={0.8} strokeLinecap="round">
        {[[44, 8], [18, 66], [46, 64]].map(([x, y]) => (
          <G key={`${x}-${y}`}>
            <Line x1={x! - 3} y1={y} x2={x! + 3} y2={y} />
            <Line x1={x! - 1.5} y1={y! - 2.6} x2={x! + 1.5} y2={y! + 2.6} />
            <Line x1={x! - 1.5} y1={y! + 2.6} x2={x! + 1.5} y2={y! - 2.6} />
          </G>
        ))}
      </G>
      {/* Hat. */}
      <Path d="M17 29 C18 17 27 10 37 11 C43 12 46 15 47 20 L44 21 C42 17 39 16 36 17 C40 20 42 24 43 29 Z" fill={red} />
      <Path d="M21 25 C24 18 29 14 36 13" stroke={redDark} strokeWidth={1} fill="none" opacity={0.5} />
      <Circle cx={46} cy={21} r={3.4} fill="#fff" stroke={line} strokeWidth={0.6} />
      {/* Face. */}
      <Ellipse cx={30} cy={36} rx={11} ry={9} fill={skin} stroke={big ? 'none' : line} strokeWidth={0.6} />
      <Rect x={15} y={27} width={30} height={6} rx={3} fill="#fff" stroke={line} strokeWidth={0.6} />
      <Ellipse cx={25.5} cy={36} rx={1.4} ry={1.7} fill={line} />
      <Ellipse cx={34.5} cy={36} rx={1.4} ry={1.7} fill={line} />
      <Path d="M23 33.6 Q25.5 32.4 28 33.6 M32 33.6 Q34.5 32.4 37 33.6" stroke="#fff" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Ellipse cx={22} cy={39.5} rx={2.6} ry={1.6} fill={cheek} opacity={0.8} />
      <Ellipse cx={38} cy={39.5} rx={2.6} ry={1.6} fill={cheek} opacity={0.8} />
      <Circle cx={30} cy={39} r={2} fill={big ? '#e98b7a' : '#ddd'} stroke={big ? 'none' : line} strokeWidth={0.5} />
      {/* Beard and moustache. */}
      <Path
        d="M18 40 C17 48 20 56 25 60 C27 63 30 65 30 65 C30 65 33 63 35 60 C40 56 43 48 42 40 C39 44 35 45 30 45 C25 45 21 44 18 40 Z"
        fill="#fff"
        stroke={line}
        strokeWidth={0.7}
      />
      <Path d="M30 42 C27 40 23 40 21 43 C24 44 27 44 30 43 C33 44 36 44 39 43 C37 40 33 40 30 42 Z" fill="#fff" stroke={line} strokeWidth={0.6} />
      <Path d="M27.5 47.5 Q30 49.5 32.5 47.5" stroke={big ? '#c0392b' : line} strokeWidth={1} fill="none" strokeLinecap="round" />
      <Path d="M23 52 Q25 54 24 57 M30 53 L30 58 M37 52 Q35 54 36 57" stroke="#d5dbe2" strokeWidth={0.8} fill="none" strokeLinecap="round" />
    </G>
  );
}

/** A holly wreath around the tablecloth, centred at c, for the table's 200×200 box. */
export function HollyWreath({ c, r }: { c: number; r: number }) {
  const n = 22;
  return (
    <G>
      <Circle cx={c} cy={c} r={r} fill="none" stroke={XMAS.greenDark} strokeWidth={4} strokeOpacity={0.6} />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const x = c + r * Math.cos(a);
        const y = c + r * Math.sin(a);
        const deg = (a * 180) / Math.PI;
        return (
          <G key={i} transform={`rotate(${deg + 90} ${x} ${y})`}>
            <Path
              d={`M${x - 6} ${y} Q${x - 4.5} ${y - 2.6} ${x - 3} ${y - 1.4} Q${x - 1.5} ${y - 3.4} ${x} ${y - 1.6} Q${x + 1.5} ${y - 3.4} ${x + 3} ${y - 1.4} Q${x + 4.5} ${y - 2.6} ${x + 6} ${y} Q${x + 4.5} ${y + 2.6} ${x + 3} ${y + 1.4} Q${x + 1.5} ${y + 3.4} ${x} ${y + 1.6} Q${x - 1.5} ${y + 3.4} ${x - 3} ${y + 1.4} Q${x - 4.5} ${y + 2.6} ${x - 6} ${y} Z`}
              fill={i % 2 ? XMAS.green : '#2e9450'}
              stroke={XMAS.greenDark}
              strokeWidth={0.5}
            />
            {i % 2 === 0 && (
              <G>
                <Circle cx={x - 1.3} cy={y - 3.4} r={1.6} fill={XMAS.red} />
                <Circle cx={x + 1.4} cy={y - 3.6} r={1.6} fill={XMAS.red} />
                <Circle cx={x} cy={y - 5.4} r={1.6} fill={XMAS.red} />
              </G>
            )}
          </G>
        );
      })}
    </G>
  );
}

/** Little white snowflakes scattered on the tablecloth, for the table's 200×200 box. */
export function ClothSnowflakes({ c, r }: { c: number; r: number }) {
  const flakes = [0.1, 0.9, 1.7, 2.6, 3.4, 4.2, 5.0, 5.8];
  return (
    <G stroke="#ffffff" strokeOpacity={0.35} strokeWidth={0.9} strokeLinecap="round">
      {flakes.map((a, i) => {
        const rr = r * (i % 2 ? 0.86 : 0.74);
        const x = c + rr * Math.cos(a);
        const y = c + rr * Math.sin(a);
        return (
          <G key={i}>
            <Line x1={x - 3} y1={y} x2={x + 3} y2={y} />
            <Line x1={x - 1.5} y1={y - 2.6} x2={x + 1.5} y2={y + 2.6} />
            <Line x1={x - 1.5} y1={y + 2.6} x2={x + 1.5} y2={y - 2.6} />
          </G>
        );
      })}
    </G>
  );
}

/** Christmas lights strung along the top of the screen. */
export function Lights({ width }: { width: number }) {
  const n = Math.max(6, Math.round(width / 34));
  const colorsCycle = [XMAS.red, XMAS.gold, '#3fa7f5', '#4cd07d'];
  const sag = 9;
  return (
    <Svg width={width} height={26} style={styles.lights} pointerEvents="none">
      <Path d={Array.from({ length: n }, (_, i) => {
        const x0 = (i / n) * width;
        const x1 = ((i + 1) / n) * width;
        return `${i === 0 ? `M${x0} 3` : ''} Q${(x0 + x1) / 2} ${3 + sag * 2} ${x1} 3`;
      }).join(' ')} stroke="#2b3a2f" strokeWidth={1.4} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const x = ((i + 0.5) / n) * width;
        return (
          <G key={i}>
            <Rect x={x - 2} y={3 + sag - 1} width={4} height={3} fill="#3b4a3f" />
            <Ellipse cx={x} cy={3 + sag + 6} rx={3.6} ry={5.2} fill={colorsCycle[i % colorsCycle.length]} />
            <Ellipse cx={x - 1.1} cy={3 + sag + 4.6} rx={1} ry={1.7} fill="#fff" opacity={0.6} />
          </G>
        );
      })}
    </Svg>
  );
}

/** Slowly falling snow over the whole screen. Touches pass straight through. */
export function Snowfall({ count = 26 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const flakes = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      x: ((i * 37) % 100) / 100,
      size: 3 + ((i * 7) % 4),
      duration: 9000 + ((i * 1300) % 7000),
      delay: (i * 811) % 9000,
      drift: ((i % 5) - 2) * 9,
    })),
    [count],
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {flakes.map((f, i) => <Flake key={i} {...f} width={width} height={height} />)}
    </View>
  );
}

function Flake({ x, size, duration, delay, drift, width, height }: { x: number; size: number; duration: number; delay: number; drift: number; width: number; height: number }) {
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
        height: size,
        borderRadius: size,
        backgroundColor: 'rgba(255,255,255,0.8)',
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, height + 20] }) },
          { translateX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, drift, 0] }) },
        ],
      }}
    />
  );
}

const styles = StyleSheet.create({ lights: { position: 'absolute', top: 0, left: 0 } });

/** A poinsettia: five red bracts, five smaller ones between, and a gold centre. */
export function Poinsettia({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  const bract = (len: number, w: number) => `M0 0 Q${w} ${-len * 0.45} 0 ${-len} Q${-w} ${-len * 0.45} 0 0 Z`;
  return (
    <G transform={`translate(${x} ${y})`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Path key={`g${i}`} d={bract(r * 1.05, r * 0.32)} fill={XMAS.green} transform={`rotate(${i * 72 + 36})`} />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <Path key={`r${i}`} d={bract(r, r * 0.38)} fill={XMAS.red} stroke={XMAS.redDark} strokeWidth={0.4} transform={`rotate(${i * 72})`} />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <Path key={`s${i}`} d={bract(r * 0.62, r * 0.26)} fill="#e8414c" transform={`rotate(${i * 72 + 36})`} />
      ))}
      {[[-1, -1], [1, -1], [0, 1.2], [-1.3, 0.6], [1.3, 0.6]].map(([dx, dy], i) => (
        <Circle key={i} cx={dx! * r * 0.12} cy={dy! * r * 0.12} r={r * 0.09} fill={XMAS.gold} stroke="#b8860b" strokeWidth={0.3} />
      ))}
    </G>
  );
}

/**
 * The Christmas tablecloth, for the table's 200×200 box: a red and green tartan field, a candy-cane border,
 * a holly wreath with four poinsettias, and gold stars. Drawn over the classic cloth inside radius r.
 */
export function ChristmasCloth({ c, r }: { c: number; r: number }) {
  const lo = c - r;
  const span = r * 2;
  const bands = [lo + 8, lo + 38, lo + 68, lo + 98, lo + 128];
  return (
    <G>
      <Defs>
        <ClipPath id="xmasCloth">
          <Circle cx={c} cy={c} r={r} />
        </ClipPath>
      </Defs>
      <G clipPath="url(#xmasCloth)">
        <Rect x={lo} y={lo} width={span} height={span} fill="#b81f2f" />
        {/* Tartan: wide green bands both ways, darker where they cross, with thin white and gold threads. */}
        {bands.map((b) => (
          <G key={b}>
            <Rect x={b} y={lo} width={12} height={span} fill={XMAS.greenDark} opacity={0.55} />
            <Rect x={lo} y={b} width={span} height={12} fill={XMAS.greenDark} opacity={0.55} />
            <Rect x={b + 5.4} y={lo} width={1.2} height={span} fill="#ffffff" opacity={0.55} />
            <Rect x={lo} y={b + 5.4} width={span} height={1.2} fill="#ffffff" opacity={0.55} />
            <Rect x={b + 21} y={lo} width={0.9} height={span} fill={XMAS.gold} opacity={0.6} />
            <Rect x={lo} y={b + 21} width={span} height={0.9} fill={XMAS.gold} opacity={0.6} />
          </G>
        ))}
        {/* Candy-cane border. */}
        <Circle cx={c} cy={c} r={r - 3.2} fill="none" stroke="#ffffff" strokeWidth={6.4} />
        <Circle cx={c} cy={c} r={r - 3.2} fill="none" stroke={XMAS.red} strokeWidth={6.4} strokeDasharray="4 4" />
        <Circle cx={c} cy={c} r={r - 6.6} fill="none" stroke={XMAS.gold} strokeWidth={0.8} />
      </G>
      <HollyWreath c={c} r={r - 14} />
      {[45, 135, 225, 315].map((deg) => {
        const a = (deg * Math.PI) / 180;
        return <Poinsettia key={deg} x={c + (r - 14) * Math.cos(a)} y={c + (r - 14) * Math.sin(a)} r={8.5} />;
      })}
      {[0, 90, 180, 270].map((deg) => {
        const a = (deg * Math.PI) / 180;
        const x = c + (r - 14) * Math.cos(a);
        const y = c + (r - 14) * Math.sin(a);
        return <Path key={deg} d={star(x, y, 4.6, 2)} fill={XMAS.gold} stroke="#b8860b" strokeWidth={0.4} />;
      })}
    </G>
  );
}

/** Red bobbles hanging on the lace edge. */
export function LaceBobbles({ c, r, n }: { c: number; r: number; n: number }) {
  return (
    <G>
      {Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) / n) * Math.PI * 2;
        return <Circle key={i} cx={c + r * Math.cos(a)} cy={c + r * Math.sin(a)} r={1.8} fill={i % 2 ? XMAS.red : XMAS.green} />;
      })}
    </G>
  );
}

function star(x: number, y: number, outer: number, inner: number): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? inner : outer;
    d += `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(2)} ${(y + rr * Math.sin(a)).toFixed(2)} `;
  }
  return `${d}Z`;
}
