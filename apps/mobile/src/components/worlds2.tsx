/**
 * Tables and backdrops for Summer Night (the classic world), Four Symbols, Eight Immortals, Four Beauties, Tang
 * Poets and Strange Tales. Original SVG art; the legends, poets and tales are centuries old. Tables are drawn in
 * a 200×200 box and scaled to `size`; with `festive` (Christmas) each gets snowflakes and a holly wreath.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop, Svg, Text as SvgText } from 'react-native-svg';
import { ClothSnowflakes, HollyWreath } from './festive';

type TableProps = { size: number; festive?: boolean };
const C = 100;

function Frame({ size, festive, r, inner, children, stops }: TableProps & { r: number; inner: number; children: ReactNode; stops: [string, string] }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="w2" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor={stops[0]} />
          <Stop offset="1" stopColor={stops[1]} />
        </RadialGradient>
      </Defs>
      <Circle cx={C + 2} cy={C + 5} r={r} fill="rgba(0,0,0,0.4)" />
      {children}
      {festive && <ClothSnowflakes c={C} r={inner} />}
      {festive && <HollyWreath c={C} r={r - 4} />}
    </Svg>
  );
}

/** Summer Night: a round bamboo-rimmed table under the stars, with fireflies, a fan and a slice of watermelon. */
export function SummerTable({ size, festive }: TableProps) {
  return (
    <Frame size={size} festive={festive} r={94} inner={66} stops={['#3a4f8f', '#141c40']}>
      <Circle cx={C} cy={C} r={94} fill="#c9a96a" />
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        return <Path key={i} d={`M${C + 88 * Math.cos(a)} ${C + 88 * Math.sin(a)} L${C + 94 * Math.cos(a)} ${C + 94 * Math.sin(a)}`} stroke="#8a6a32" strokeWidth={0.8} />;
      })}
      <Circle cx={C} cy={C} r={86} fill="url(#w2)" />
      <Circle cx={C - 30} cy={C - 34} r={10} fill="#fff4c2" opacity={0.25} />
      <Circle cx={C - 30} cy={C - 34} r={6} fill="#fff4c2" opacity={0.5} />
      <G fill="#fff6c8">
        {[[40, 70], [150, 60], [62, 140], [140, 150], [110, 40], [160, 110], [48, 110], [96, 168]].map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={i % 3 ? 0.9 : 1.4} opacity={0.85} />
        ))}
      </G>
      <G fill="#d8ff6a">
        {[[70, 56], [134, 84], [80, 150], [150, 136], [56, 92]].map(([x, y], i) => (
          <G key={i}>
            <Circle cx={x} cy={y} r={4} opacity={0.18} />
            <Circle cx={x} cy={y} r={1.4} />
          </G>
        ))}
      </G>
      <G transform={`translate(${C + 46} ${C + 40}) rotate(-20)`}>
        <Path d="M-14 0 A14 14 0 0 0 14 0 Z" fill="#2f8a3a" />
        <Path d="M-12 0 A12 12 0 0 0 12 0 Z" fill="#f7f2d8" />
        <Path d="M-11 0 A11 11 0 0 0 11 0 Z" fill="#e84a5a" />
        {[-6, -2, 2, 6].map((x) => <Ellipse key={x} cx={x} cy={3 + Math.abs(x) * -0.2} rx={0.7} ry={1.2} fill="#1a1a1a" />)}
      </G>
      <G transform={`translate(${C - 50} ${C + 34}) rotate(25)`}>
        <Path d="M0 0 L-16 -18 A24 24 0 0 1 16 -18 Z" fill="#f3e6c4" stroke="#a08850" strokeWidth={0.6} />
        {[-12, -6, 0, 6, 12].map((x) => <Path key={x} d={`M0 0 L${x} -21`} stroke="#a08850" strokeWidth={0.5} />)}
        <Rect x={-1.2} y={0} width={2.4} height={10} fill="#8a6a32" />
      </G>
    </Frame>
  );
}

/** Four Symbols: a bronze mirror in four coloured quarters (dragon east, tiger west, bird south, tortoise north). */
export function SymbolsTable({ size, festive }: TableProps) {
  const q = (a0: number, col: string, ch: string) => {
    const a1 = a0 + Math.PI / 2;
    const r = 76;
    const am = (a0 + a1) / 2;
    return (
      <G key={ch}>
        <Path d={`M${C} ${C} L${C + r * Math.cos(a0)} ${C + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${C + r * Math.cos(a1)} ${C + r * Math.sin(a1)} Z`} fill={col} opacity={0.75} />
        <SvgText x={C + 50 * Math.cos(am)} y={C + 50 * Math.sin(am) + 5} fontSize={14} fontWeight="bold" fill="#f6e7b0" textAnchor="middle" opacity={0.85}>{ch}</SvgText>
      </G>
    );
  };
  return (
    <Frame size={size} festive={festive} r={94} inner={64} stops={['#b88a3a', '#5a3f16']}>
      <Circle cx={C} cy={C} r={94} fill="url(#w2)" />
      <Circle cx={C} cy={C} r={88} fill="none" stroke="#e8c46a" strokeWidth={1.4} strokeDasharray="4 3" />
      {q(-Math.PI / 4, '#1f7a5a', '青龙')}
      {q(Math.PI / 4, '#b8302a', '朱雀')}
      {q((3 * Math.PI) / 4, '#d8d4c8', '白虎')}
      {q((5 * Math.PI) / 4, '#1c2a4a', '玄武')}
      <Circle cx={C} cy={C} r={76} fill="none" stroke="#e8c46a" strokeWidth={2} />
      <Circle cx={C} cy={C} r={20} fill="#d4a537" stroke="#8a6a22" strokeWidth={1.2} />
      <Circle cx={C} cy={C} r={7} fill="#8a6a22" />
    </Frame>
  );
}

/** Eight Immortals: a square 八仙桌 on rolling sea waves, with a gourd, a peach and a lotus. */
export function ImmortalsTable({ size, festive }: TableProps) {
  return (
    <Frame size={size} festive={festive} r={94} inner={60} stops={['#3a8ab0', '#123a58']}>
      <Circle cx={C} cy={C} r={94} fill="url(#w2)" />
      {[88, 78, 68].map((r, j) => (
        <G key={r}>
          {Array.from({ length: 14 }, (_, i) => {
            const a = ((i + j * 0.5) / 14) * Math.PI * 2;
            const x = C + r * Math.cos(a);
            const y = C + r * Math.sin(a);
            return <Path key={i} d={`M${x - 6} ${y} q3 -5 6 0 q3 5 6 0`} stroke="#d8f0f8" strokeWidth={1} fill="none" opacity={0.7} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
          })}
        </G>
      ))}
      <Rect x={C - 52} y={C - 52} width={104} height={104} rx={4} fill="#7a3a1c" stroke="#3a1a08" strokeWidth={2} />
      <Rect x={C - 46} y={C - 46} width={92} height={92} fill="#9a4f26" stroke="#d4a537" strokeWidth={0.8} />
      <G transform={`translate(${C - 34} ${C - 32})`}>
        <Circle cx={0} cy={4} r={6} fill="#d8a63a" />
        <Circle cx={0} cy={-4} r={4} fill="#d8a63a" />
        <Rect x={-3} y={-1} width={6} height={1.6} fill="#b8302a" />
      </G>
      <G transform={`translate(${C + 34} ${C + 32})`}>
        <Path d="M0 7 Q-8 5 -7 -1 Q-5 -7 0 -6 Q5 -7 7 -1 Q8 5 0 7 Z" fill="#f6a0a8" />
        <Path d="M0 -6 Q-5 -10 -8 -7 Q-4 -5 0 -6 Z" fill="#6b9a3a" />
      </G>
      <G transform={`translate(${C + 32} ${C - 32})`}>
        {[0, 72, 144, 216, 288].map((r) => <Ellipse key={r} cx={0} cy={-4} rx={2.6} ry={5} fill="#f7b8c8" transform={`rotate(${r})`} />)}
        <Circle cx={0} cy={0} r={2} fill="#f2c14e" />
      </G>
    </Frame>
  );
}

/** Four Beauties: pale silk with a moon, a fish, a wild goose and a flower, one for each beauty's legend. */
export function BeautiesTable({ size, festive }: TableProps) {
  return (
    <Frame size={size} festive={festive} r={94} inner={66} stops={['#fbe7ef', '#d9a8bc']}>
      <Circle cx={C} cy={C} r={94} fill="#7a2a44" />
      <Circle cx={C} cy={C} r={88} fill="url(#w2)" />
      <Circle cx={C} cy={C} r={84} fill="none" stroke="#c98a2a" strokeWidth={0.8} strokeDasharray="2 3" />
      {/* 闭月: a moon behind a cloud */}
      <G transform={`translate(${C - 40} ${C - 42})`}>
        <Circle cx={0} cy={0} r={9} fill="#fff6d8" stroke="#e0c890" strokeWidth={0.6} />
        <Path d="M-12 4 q4 -5 8 -1 q4 -5 9 0 q4 -1 4 3 Z" fill="#f5e6ee" />
      </G>
      {/* 沉鱼: a fish */}
      <G transform={`translate(${C + 42} ${C + 40}) rotate(-20)`}>
        <Path d="M-9 0 Q0 -7 8 0 Q0 7 -9 0 Z" fill="#f08a5a" />
        <Path d="M8 0 L14 -4 L14 4 Z" fill="#f08a5a" />
        <Circle cx={-4} cy={-1} r={0.9} fill="#3a1a10" />
      </G>
      {/* 落雁: a wild goose */}
      <G transform={`translate(${C + 40} ${C - 42})`}>
        <Path d="M-10 0 Q-4 -6 0 0 Q4 -6 10 0" stroke="#6a5a6a" strokeWidth={1.6} fill="none" />
      </G>
      {/* 羞花: a peony */}
      <G transform={`translate(${C - 42} ${C + 40})`}>
        {[0, 60, 120, 180, 240, 300].map((r) => <Ellipse key={r} cx={0} cy={-5} rx={4} ry={6} fill="#e8507a" opacity={0.85} transform={`rotate(${r})`} />)}
        <Circle cx={0} cy={0} r={3} fill="#f6c84a" />
      </G>
    </Frame>
  );
}

/** Tang Poets: rice paper with a line of verse, an inkstone and brush, a wine cup and the moon in it. */
export function PoetsTable({ size, festive }: TableProps) {
  return (
    <Frame size={size} festive={festive} r={94} inner={64} stops={['#f6eedb', '#ddd0ae']}>
      <Circle cx={C} cy={C} r={94} fill="#3a2a1a" />
      <Circle cx={C} cy={C} r={88} fill="url(#w2)" />
      <G opacity={0.55}>
        {['床前明月光', '疑是地上霜'].map((line, i) =>
          line.split('').map((ch, j) => <SvgText key={`${i}${j}`} x={C + 64 - i * 11} y={C - 32 + j * 10} fontSize={8.5} fill="#2a2018" textAnchor="middle">{ch}</SvgText>),
        )}
      </G>
      <G transform={`translate(${C - 44} ${C - 40})`}>
        <Rect x={-12} y={-8} width={24} height={16} rx={3} fill="#2c2c30" />
        <Ellipse cx={-2} cy={0} rx={7} ry={5} fill="#0e0e10" />
        <Path d="M6 -14 L18 10" stroke="#8a6a32" strokeWidth={2.2} strokeLinecap="round" />
        <Path d="M17 8 L19.5 13" stroke="#111" strokeWidth={3} strokeLinecap="round" />
      </G>
      <G transform={`translate(${C - 38} ${C + 44})`}>
        <Ellipse cx={0} cy={0} rx={10} ry={5} fill="#c9a24a" stroke="#7a5a1a" strokeWidth={0.8} />
        <Ellipse cx={0} cy={-0.5} rx={7.5} ry={3.2} fill="#5a3a1a" />
        <Circle cx={2} cy={-0.8} r={1.8} fill="#fff4c2" />
      </G>
      <G transform={`translate(${C + 30} ${C + 54})`}>
        <Rect x={-4} y={-4} width={8} height={8} fill="#b8302a" />
        <SvgText x={0} y={2.6} fontSize={6} fill="#fbeedb" textAnchor="middle">印</SvgText>
      </G>
    </Frame>
  );
}

/** Strange Tales: a dark temple table lit by a lantern, a fox's shadow, a scholar's book and a candle. */
export function LiaozhaiTable({ size, festive }: TableProps) {
  return (
    <Frame size={size} festive={festive} r={94} inner={64} stops={['#3a3550', '#120f1e']}>
      <Circle cx={C} cy={C} r={94} fill="#2a1a12" />
      <Circle cx={C} cy={C} r={88} fill="url(#w2)" />
      <Circle cx={C + 40} cy={C - 40} r={34} fill="#f2a23a" opacity={0.12} />
      <G transform={`translate(${C + 40} ${C - 40})`}>
        <Ellipse cx={0} cy={0} rx={8} ry={10} fill="#f27a2a" opacity={0.9} />
        <Rect x={-5} y={-12} width={10} height={2.4} fill="#3a1a0a" />
        <Rect x={-5} y={9.6} width={10} height={2.4} fill="#3a1a0a" />
        <Ellipse cx={0} cy={0} rx={4} ry={6} fill="#ffd27a" opacity={0.8} />
      </G>
      <G transform={`translate(${C - 46} ${C + 30})`} fill="#000" opacity={0.45}>
        <Path d="M0 0 Q6 -10 14 -6 L18 -12 L19 -4 Q24 0 20 4 Q10 6 0 4 Q-14 10 -20 0 Q-12 4 0 0 Z" />
      </G>
      <G transform={`translate(${C - 36} ${C - 42}) rotate(-12)`}>
        <Rect x={-11} y={-8} width={22} height={16} fill="#d8ccaa" stroke="#6a5a3a" strokeWidth={0.6} />
        <Path d="M0 -8 L0 8" stroke="#6a5a3a" strokeWidth={0.6} />
        <SvgText x={-5.5} y={2} fontSize={5} fill="#3a2a1a" textAnchor="middle">聊</SvgText>
        <SvgText x={5.5} y={2} fontSize={5} fill="#3a2a1a" textAnchor="middle">斋</SvgText>
      </G>
      <G transform={`translate(${C + 40} ${C + 44})`}>
        <Rect x={-2.4} y={-6} width={4.8} height={12} fill="#f4ecd8" />
        <Path d="M0 -6 Q-2.4 -10 0 -14 Q2.4 -10 0 -6 Z" fill="#ffb84a" />
        <Circle cx={0} cy={-9} r={6} fill="#ffb84a" opacity={0.15} />
      </G>
    </Frame>
  );
}

/** A silhouette band along the bottom of the screen. Touches pass through. */
function Band({ children, h = 220 }: { children: ReactNode; h?: number }) {
  const { width } = useWindowDimensions();
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg width={width} height={h} viewBox={`0 0 400 ${h}`} preserveAspectRatio="none">{children}</Svg>
    </View>
  );
}

/** A courtyard on a summer night: stars, fireflies, a grape trellis and long grass. */
export function SummerSky() {
  return (
    <>
      <View style={styles.sky} pointerEvents="none">
        <Svg width="100%" height={160} viewBox="0 0 400 160" preserveAspectRatio="none">
          {Array.from({ length: 30 }, (_, i) => <Circle key={i} cx={(i * 53) % 400} cy={(i * 37) % 150} r={i % 4 ? 0.8 : 1.4} fill="#fff6d8" opacity={0.7} />)}
        </Svg>
      </View>
      <Band>
        <Path d="M0 220 L0 170 Q50 150 100 175 Q160 150 220 172 Q300 150 400 168 L400 220 Z" fill="#000" opacity={0.25} />
        {Array.from({ length: 40 }, (_, i) => <Path key={i} d={`M${i * 10} 220 Q${i * 10 + 3} 190 ${i * 10 + (i % 2 ? 6 : -4)} ${175 + (i % 5) * 4}`} stroke="#000" strokeOpacity={0.25} strokeWidth={1.4} fill="none" />)}
        {[[40, 150], [120, 130], [260, 140], [340, 120], [190, 160]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={2} fill="#d8ff6a" opacity={0.8} />)}
      </Band>
    </>
  );
}

/** The four quarters of the sky: a dragon's coil of cloud and starry constellations. */
export function SymbolsSky() {
  return (
    <Band>
      <Path d="M0 200 Q60 150 120 180 Q180 210 240 170 Q300 130 360 170 Q385 185 400 175" stroke="#000" strokeOpacity={0.22} strokeWidth={14} fill="none" strokeLinecap="round" />
      {[[60, 80], [90, 60], [120, 72], [300, 70], [330, 90], [350, 60]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={2} fill="#ffe8a0" opacity={0.5} />)}
      <Path d="M60 80 L90 60 L120 72 M300 70 L330 90 L350 60" stroke="#ffe8a0" strokeOpacity={0.3} strokeWidth={0.8} fill="none" />
    </Band>
  );
}

/** The Eastern Sea: waves rolling in and the island of Penglai in the distance. */
export function ImmortalSea() {
  return (
    <Band>
      <Path d="M280 150 Q300 110 320 130 Q340 95 360 135 L370 150 Z" fill="#000" opacity={0.2} />
      {[160, 180, 200].map((y, j) => (
        <Path key={y} d={Array.from({ length: 11 }, (_, i) => `${i ? '' : `M${-20 + j * 15} ${y}`} q20 -14 40 0`).join(' ')} stroke="#000" strokeOpacity={0.2} strokeWidth={3} fill="none" />
      ))}
    </Band>
  );
}

/** A moon gate and willow branches by the palace. */
export function BeautiesGarden() {
  return (
    <Band>
      <Path d="M0 220 L0 150 L130 150 A50 50 0 1 0 230 150 L400 150 L400 220 Z" fill="#000" opacity={0.18} />
      {[20, 40, 60, 330, 350, 370].map((x, i) => <Path key={i} d={`M${x} 0 Q${x + 6} 60 ${x - 4} ${110 + (i % 3) * 10}`} stroke="#000" strokeOpacity={0.15} strokeWidth={1.4} fill="none" />)}
    </Band>
  );
}

/** Mountains in mist and a lone boat under the moon. */
export function PoetsMoon() {
  return (
    <Band>
      <Circle cx={320} cy={60} r={26} fill="#fff6d8" opacity={0.18} />
      <Path d="M0 220 L0 150 Q40 90 80 140 Q120 70 170 135 Q210 110 250 150 Q300 100 350 145 L400 130 L400 220 Z" fill="#000" opacity={0.2} />
      <Path d="M160 190 L200 190 L194 196 L166 196 Z M180 190 L180 176" stroke="#000" strokeOpacity={0.3} strokeWidth={1.4} fill="#000" fillOpacity={0.25} />
    </Band>
  );
}

/** An old temple roof, bare branches and ghost fires drifting in the dark. */
export function LiaozhaiTemple() {
  return (
    <Band>
      <Path d="M220 150 Q260 120 300 118 Q340 120 380 150 L370 152 L360 220 L240 220 L230 152 Z" fill="#000" opacity={0.28} />
      <Path d="M20 220 L30 120 M30 150 L0 110 M30 140 L60 100 M45 120 L70 118" stroke="#000" strokeOpacity={0.3} strokeWidth={3} fill="none" />
      {[[120, 120], [160, 100], [200, 130]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3} fill="#8af0d0" opacity={0.35} />)}
    </Band>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sky: { position: 'absolute', left: 0, right: 0, top: 0 },
});
