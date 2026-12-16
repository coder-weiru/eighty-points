/**
 * Journey to the West world: a table of swirling clouds in the sky, ringed in gold, with a peach of immortality,
 * a sutra scroll and the monk's alms bowl; behind it mountain peaks and a distant pagoda in the west. Original
 * art; the novel is centuries old. Tables are drawn in a 200×200 box and scaled to `size`.
 */
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop, Svg, Text as SvgText } from 'react-native-svg';
import { ClothSnowflakes, HollyWreath } from './festive';

/** A curly auspicious cloud centred at (x, y). */
function Cloud({ x, y, s = 1, fill = '#fbfaf6' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M-14 4 Q-18 -4 -10 -5 Q-8 -12 0 -10 Q6 -15 11 -8 Q19 -8 16 0 Q20 6 12 6 Z" fill={fill} opacity={0.95} />
      <Path d="M-6 0 Q-4 -5 1 -3 Q4 0 1 2" stroke="#c9b48a" strokeWidth={0.8} fill="none" />
    </G>
  );
}

export function CloudTable({ size, festive = false }: { size: number; festive?: boolean }) {
  const c = 100;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="sky" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#7fb7e0" />
          <Stop offset="1" stopColor="#2f5f8f" />
        </RadialGradient>
      </Defs>
      <Circle cx={c + 2} cy={c + 5} r={92} fill="rgba(0,0,0,0.4)" />
      <Circle cx={c} cy={c} r={92} fill="url(#sky)" />
      <Circle cx={c} cy={c} r={90} fill="none" stroke="#d4a537" strokeWidth={4} />
      <Circle cx={c} cy={c} r={84} fill="none" stroke="#d4a537" strokeOpacity={0.5} strokeWidth={1} strokeDasharray="3 4" />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.2;
        return <Cloud key={i} x={c + 70 * Math.cos(a)} y={c + 70 * Math.sin(a)} s={0.9} />;
      })}
      <Cloud x={c - 30} y={c - 30} s={0.7} fill="#eef3f8" />
      <Cloud x={c + 34} y={c + 26} s={0.7} fill="#eef3f8" />
      {/* A peach of immortality */}
      <G transform={`translate(${c + 36} ${c - 34})`}>
        <Path d="M0 8 Q-9 6 -8 -1 Q-6 -8 0 -7 Q6 -8 8 -1 Q9 6 0 8 Z" fill="#f6a0a8" />
        <Path d="M0 -7 Q2 0 0 8" stroke="#e07a8a" strokeWidth={0.6} fill="none" />
        <Path d="M0 -7 Q-6 -11 -9 -8 Q-5 -6 0 -7 Z" fill="#6b9a3a" />
      </G>
      {/* A sutra scroll and an alms bowl */}
      <G transform={`translate(${c - 52} ${c + 26}) rotate(-15)`}>
        <Rect x={0} y={0} width={26} height={12} fill="#f2e6c4" stroke="#a08850" strokeWidth={0.5} />
        <Rect x={-2} y={-1} width={3} height={14} rx={1} fill="#b8352f" />
        <Rect x={25} y={-1} width={3} height={14} rx={1} fill="#b8352f" />
        <SvgText x={13} y={8} fontSize={5} fill="#3a2a1a" textAnchor="middle">真经</SvgText>
      </G>
      <G transform={`translate(${c + 8} ${c + 50})`}>
        <Ellipse cx={0} cy={0} rx={9} ry={4} fill="#6b4a2b" />
        <Ellipse cx={0} cy={-1} rx={7} ry={2.4} fill="#3e2a17" />
      </G>
      {festive && <ClothSnowflakes c={c} r={64} />}
      {festive && <HollyWreath c={c} r={88} />}
    </Svg>
  );
}

/** Mountain peaks and a distant pagoda along the bottom of the screen. Touches pass through. */
export function WestRoad() {
  const { width } = useWindowDimensions();
  const h = 220;
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg width={width} height={h} viewBox={`0 0 400 ${h}`} preserveAspectRatio="none">
        <Path d={`M0 ${h} L0 150 L40 100 L70 140 L110 70 L150 135 L190 110 L230 150 L260 120 L300 150 L340 90 L380 140 L400 120 L400 ${h} Z`} fill="#000" opacity={0.2} />
        <Path d={`M0 ${h} L0 185 Q120 160 220 185 Q320 165 400 182 L400 ${h} Z`} fill="#000" opacity={0.18} />
        <G opacity={0.28} fill="#000">
          {[0, 1, 2, 3, 4].map((i) => <Rect key={i} x={333 - i} y={52 + i * 9} width={14 + i * 2} height={6} />)}
          {[0, 1, 2, 3, 4].map((i) => <Path key={`r${i}`} d={`M${328 - i * 1.5} ${52 + i * 9} L${352 + i * 1.5} ${52 + i * 9} L340 ${47 + i * 9} Z`} />)}
          <Rect x={338.5} y={40} width={3} height={8} />
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 } });
