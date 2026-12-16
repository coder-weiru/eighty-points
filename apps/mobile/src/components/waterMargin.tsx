/**
 * Water Margin world: a timber table on the Liangshan marsh, ringed by water and reeds, with the outlaws'
 * banner, and a marsh of reeds and a fortress hill behind it. Original art; the novel is centuries old.
 * Tables are drawn in a 200×200 box and scaled to `size`.
 */
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop, Svg, Text as SvgText } from 'react-native-svg';
import { ClothSnowflakes, HollyWreath } from './festive';

export function LiangshanTable({ size, festive = false }: { size: number; festive?: boolean }) {
  const c = 100;
  const reeds = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2);
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="marsh" cx="45%" cy="40%" r="65%">
          <Stop offset="0" stopColor="#3f7f86" />
          <Stop offset="1" stopColor="#1d4448" />
        </RadialGradient>
        <RadialGradient id="timber" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#a8773f" />
          <Stop offset="1" stopColor="#5e3c1c" />
        </RadialGradient>
      </Defs>
      <Circle cx={c + 2} cy={c + 5} r={97} fill="rgba(0,0,0,0.4)" />
      <Circle cx={c} cy={c} r={97} fill="url(#marsh)" />
      {[88, 80].map((r) => <Circle key={r} cx={c} cy={c} r={r} fill="none" stroke="#9fd0d4" strokeOpacity={0.25} strokeWidth={0.8} strokeDasharray="6 5" />)}
      {reeds.map((a, i) => {
        const x = c + 91 * Math.cos(a);
        const y = c + 91 * Math.sin(a);
        return (
          <G key={i}>
            <Line x1={x} y1={y} x2={x + 2 * Math.cos(a + 1.2)} y2={y - 9} stroke="#7a8f3a" strokeWidth={1.2} />
            {i % 3 === 0 && <Rect x={x + 2 * Math.cos(a + 1.2) - 1} y={y - 12} width={2} height={5} rx={1} fill="#6b4a2b" />}
          </G>
        );
      })}
      <Circle cx={c} cy={c} r={72} fill="url(#timber)" stroke="#3e2a17" strokeWidth={2} />
      {[-60, -40, -20, 0, 20, 40, 60].map((d) => {
        const half = Math.sqrt(Math.max(0, 72 * 72 - d * d));
        return <Line key={d} x1={c + d} y1={c - half} x2={c + d} y2={c + half} stroke="#3e2a17" strokeOpacity={0.45} strokeWidth={0.9} />;
      })}
      <Circle cx={c} cy={c} r={66} fill="none" stroke="#3e2a17" strokeOpacity={0.5} strokeWidth={1} />
      {/* The outlaws' banner: 替天行道, "act on Heaven's behalf" */}
      <G transform={`translate(${c - 50} ${c - 36}) rotate(-10)`}>
        <Line x1={0} y1={-6} x2={0} y2={40} stroke="#3e2a17" strokeWidth={1.6} />
        <Path d="M0 -4 L16 -4 L16 34 L8 30 L0 34 Z" fill="#c0272d" />
        {['替', '天', '行', '道'].map((ch, i) => (
          <SvgText key={ch} x={8} y={4 + i * 8.6} fontSize={6.6} fontWeight="700" fill="#f2d98b" textAnchor="middle">{ch}</SvgText>
        ))}
      </G>
      {/* A wine jar and bowls */}
      <G transform={`translate(${c + 44} ${c + 34})`}>
        <Path d="M-7 -8 Q-11 0 -7 8 L7 8 Q11 0 7 -8 Z" fill="#7a4a2a" stroke="#3e2a17" strokeWidth={0.6} />
        <Rect x={-5} y={-11} width={10} height={4} rx={1} fill="#c0272d" />
        <Rect x={-3.5} y={-2.5} width={7} height={6} fill="#f2e6c4" />
        <SvgText x={0} y={2.6} fontSize={4.6} fontWeight="700" fill="#3e2a17" textAnchor="middle">酒</SvgText>
        <Circle cx={-15} cy={6} r={3.4} fill="#e9e4d4" stroke="#8a7a5a" strokeWidth={0.5} />
      </G>
      {festive && <ClothSnowflakes c={c} r={58} />}
      {festive && <HollyWreath c={c} r={76} />}
    </Svg>
  );
}

/** Reeds along the bottom of the screen and the Liangshan fortress hill. Touches pass through. */
export function MarshReeds() {
  const { width } = useWindowDimensions();
  const h = 210;
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg width={width} height={h} viewBox={`0 0 400 ${h}`} preserveAspectRatio="none">
        <Path d={`M220 ${h} L250 90 Q290 50 330 90 L360 ${h} Z`} fill="#000" opacity={0.18} />
        <Rect x={278} y={60} width={24} height={18} fill="#000" opacity={0.2} />
        <Path d="M272 62 Q290 50 308 62 Z" fill="#000" opacity={0.22} />
        <Path d={`M0 ${h} L0 175 Q100 165 200 178 Q300 168 400 176 L400 ${h} Z`} fill="#0e2a2c" opacity={0.35} />
        <G stroke="#000" strokeOpacity={0.28} strokeWidth={2}>
          {Array.from({ length: 40 }, (_, i) => {
            const x = i * 10 + 4;
            const top = 135 + ((i * 37) % 30);
            return <Line key={i} x1={x} y1={h} x2={x + ((i % 3) - 1) * 4} y2={top} />;
          })}
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 } });
