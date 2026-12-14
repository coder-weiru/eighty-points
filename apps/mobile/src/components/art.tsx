/** Our own card art, drawn with SVG: suit symbols, crown, joker star and the card back. */
import type { Suit } from '@eighty-points/engine';
import { Circle, Defs, G, Line, LinearGradient, Path, Pattern, Polygon, Rect, Stop, Svg } from 'react-native-svg';
import { colors } from '../theme';

/** Suit shapes on a 100 x 100 box. */
const SUIT_PATHS: Record<Suit, string> = {
  H: 'M50 90 C22 68 4 52 4 31 C4 15 16 5 30 5 C40 5 47 11 50 19 C53 11 60 5 70 5 C84 5 96 15 96 31 C96 52 78 68 50 90 Z',
  D: 'M50 3 L88 50 L50 97 L12 50 Z',
  S: 'M50 3 C63 22 96 40 96 62 C96 76 85 85 73 85 C64 85 57 81 53 75 C54 85 58 92 67 97 L33 97 C42 92 46 85 47 75 C43 81 36 85 27 85 C15 85 4 76 4 62 C4 40 37 22 50 3 Z',
  C: 'M45 58 C45 76 40 89 31 97 L69 97 C60 89 55 76 55 58 Z',
};

export const suitColor = (s: Suit) => (s === 'H' || s === 'D' ? colors.red : colors.ink);

/** A suit symbol of the given size, drawn inside a parent Svg (x, y is the top-left corner). */
export function SuitShape({ suit, x, y, size, color }: { suit: Suit; x: number; y: number; size: number; color?: string }) {
  const fill = color ?? suitColor(suit);
  const k = size / 100;
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      {suit === 'C' && (
        <>
          <Circle cx={50} cy={27} r={21} fill={fill} />
          <Circle cx={26} cy={57} r={21} fill={fill} />
          <Circle cx={74} cy={57} r={21} fill={fill} />
          <Circle cx={50} cy={50} r={12} fill={fill} />
        </>
      )}
      <Path d={SUIT_PATHS[suit]} fill={fill} />
    </G>
  );
}

/** A standalone suit icon, for chips and buttons. */
export function SuitIcon({ suit, size = 16, color }: { suit: Suit; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <SuitShape suit={suit} x={0} y={0} size={100} {...(color ? { color } : {})} />
    </Svg>
  );
}

/** The gold crown that marks King cards and the host. */
export function CrownShape({ x, y, size }: { x: number; y: number; size: number }) {
  const k = size / 100;
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      <Path d="M8 78 L2 22 L30 46 L50 8 L70 46 L98 22 L92 78 Z" fill={colors.gold} stroke="#9a7413" strokeWidth={5} strokeLinejoin="round" />
      <Rect x={8} y={82} width={84} height={12} rx={4} fill={colors.gold} stroke="#9a7413" strokeWidth={5} />
    </G>
  );
}

export function CrownIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <CrownShape x={0} y={0} size={100} />
    </Svg>
  );
}

export function StarShape({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return <Polygon points={pts.join(' ')} fill={fill} />;
}

/** The card back: deep red with a gold lattice. */
export function CardBackArt({ width, height }: { width: number; height: number }) {
  const id = `lattice-${width}-${height}`;
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Defs>
        <Pattern id={id} patternUnits="userSpaceOnUse" width={8} height={8}>
          <Line x1={0} y1={0} x2={8} y2={8} stroke="#e7c873" strokeWidth={0.8} opacity={0.55} />
          <Line x1={8} y1={0} x2={0} y2={8} stroke="#e7c873" strokeWidth={0.8} opacity={0.55} />
        </Pattern>
        <LinearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#a33232" />
          <Stop offset="1" stopColor="#6e1f1f" />
        </LinearGradient>
      </Defs>
      <Rect x={0.5} y={0.5} width={width - 1} height={height - 1} rx={6} fill="#fbf6ea" stroke="#d8cfbb" />
      <Rect x={3} y={3} width={width - 6} height={height - 6} rx={4} fill={`url(#${id}-g)`} />
      <Rect x={3} y={3} width={width - 6} height={height - 6} rx={4} fill={`url(#${id})`} />
      <Rect x={3} y={3} width={width - 6} height={height - 6} rx={4} fill="none" stroke="#e7c873" strokeWidth={1} />
    </Svg>
  );
}
