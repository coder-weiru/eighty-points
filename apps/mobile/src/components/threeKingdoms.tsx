/** Three Kingdoms theme scenery, original SVG: a red lacquer table and an ink-wash landscape. */
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { ClothSnowflakes, HollyWreath } from './festive';
import { Circle, Defs, G, Path, RadialGradient, Rect, Stop, Svg, Text as SvgText } from 'react-native-svg';

const GOLD = '#d4a537';
const JADE = '#5fb39a';

/** A small auspicious cloud (xiangyun) at x, y. */
function Cloud({ x, y, deg }: { x: number; y: number; deg: number }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${deg})`} stroke={GOLD} strokeWidth={1.1} fill="none" strokeLinecap="round">
      <Path d="M-9 3 Q-10 -3 -4 -3 Q-3 -8 3 -7 Q8 -6 7 -1 Q11 0 10 4 Z" fill="rgba(212,165,55,0.12)" />
      <Path d="M-4 -3 Q-1 -1 -2 2 Q-4 3 -5 1" />
      <Path d="M3 -7 Q1 -4 3 -2 Q5 -1 6 -3" />
    </G>
  );
}

/** The round table seen from above, in a 200×200 box scaled to `size`. */
/** With `festive`, a holly wreath rings the gold clouds and snowflakes settle on the ink field. */
export function LacquerTable({ size, festive = false }: { size: number; festive?: boolean }) {
  const c = 100;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="lacquer" cx="42%" cy="38%" r="68%">
          <Stop offset="0" stopColor="#b8322a" />
          <Stop offset="0.7" stopColor="#7c1611" />
          <Stop offset="1" stopColor="#420807" />
        </RadialGradient>
        <RadialGradient id="inkField" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#3a2c22" />
          <Stop offset="1" stopColor="#17110d" />
        </RadialGradient>
        <RadialGradient id="gloss" cx="36%" cy="28%" r="50%">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
          <Stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx={c + 2} cy={c + 5} r={97} fill="rgba(0,0,0,0.4)" />
      <Circle cx={c} cy={c} r={97} fill="url(#lacquer)" />
      <Circle cx={c} cy={c} r={94} fill="none" stroke={GOLD} strokeWidth={1.4} />
      <Circle cx={c} cy={c} r={90} fill="none" stroke={GOLD} strokeWidth={0.7} strokeDasharray="3 2" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <Cloud key={i} x={c + 82 * Math.cos(a)} y={c + 82 * Math.sin(a)} deg={(a * 180) / Math.PI + 90} />;
      })}
      <Circle cx={c} cy={c} r={72} fill="none" stroke={JADE} strokeWidth={4.5} />
      <Circle cx={c} cy={c} r={72} fill="none" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={1} strokeDasharray="1 5" />
      <Circle cx={c} cy={c} r={69} fill="url(#inkField)" />
      <Circle cx={c} cy={c} r={63} fill="none" stroke={GOLD} strokeWidth={0.8} strokeOpacity={0.7} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        return <Cloud key={i} x={c + 56 * Math.cos(a)} y={c + 56 * Math.sin(a)} deg={(a * 180) / Math.PI + 90} />;
      })}
      <G transform={`translate(${c + 42} ${c + 42}) rotate(-8)`}>
        <Rect x={-8} y={-8} width={16} height={16} rx={1.5} fill="#c0272d" />
        <SvgText x={0} y={-0.6} fontSize={6.4} fontWeight="700" fill="#fff" textAnchor="middle">三</SvgText>
        <SvgText x={0} y={6.4} fontSize={6.4} fontWeight="700" fill="#fff" textAnchor="middle">国</SvgText>
      </G>
      {festive && <ClothSnowflakes c={c} r={64} />}
      {festive && <HollyWreath c={c} r={83} />}
      <Circle cx={c} cy={c} r={97} fill="url(#gloss)" />
    </Svg>
  );
}

/** Misty ink-wash mountains along the bottom of the screen and a pale sun. Touches pass through. */
export function InkLandscape() {
  const { width } = useWindowDimensions();
  const h = 220;
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg width={width} height={h} viewBox={`0 0 400 ${h}`} preserveAspectRatio="none">
        <Path d={`M0 ${h} L0 120 Q40 70 80 110 Q120 40 170 100 Q210 60 250 105 Q300 30 350 95 Q380 75 400 90 L400 ${h} Z`} fill="#ffffff" opacity={0.05} />
        <Path d={`M0 ${h} L0 160 Q50 110 100 150 Q150 95 200 145 Q260 100 310 150 Q360 120 400 140 L400 ${h} Z`} fill="#000000" opacity={0.18} />
        <Path d={`M0 ${h} L0 190 Q70 160 130 185 Q200 150 260 185 Q330 165 400 180 L400 ${h} Z`} fill="#000000" opacity={0.22} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 } });
