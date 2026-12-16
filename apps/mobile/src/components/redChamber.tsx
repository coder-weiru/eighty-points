/**
 * Red Chamber world: a rosewood table in the Grand View Garden, inlaid with a lotus pond in mother-of-pearl, with
 * fallen peach petals, a poetry sheet and a teacup; behind it a moon gate, willows and a pavilion roof. Original
 * art; the novel is centuries old. Tables are drawn in a 200×200 box and scaled to `size`.
 */
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop, Svg, Text as SvgText } from 'react-native-svg';
import { ClothSnowflakes, HollyWreath } from './festive';

export function GardenTable({ size, festive = false }: { size: number; festive?: boolean }) {
  const c = 100;
  const petals = Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * Math.PI * 2 + 0.3, r: 54 + ((i * 7) % 12) }));
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="rosewood" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#8a3a2a" />
          <Stop offset="1" stopColor="#4a1a12" />
        </RadialGradient>
        <RadialGradient id="pond" cx="50%" cy="45%" r="60%">
          <Stop offset="0" stopColor="#6fa8a0" />
          <Stop offset="1" stopColor="#2f6a66" />
        </RadialGradient>
      </Defs>
      <Circle cx={c + 2} cy={c + 5} r={92} fill="rgba(0,0,0,0.4)" />
      <Circle cx={c} cy={c} r={92} fill="url(#rosewood)" stroke="#2e0f0a" strokeWidth={2} />
      {/* A carved rim of linked clouds */}
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <Circle key={i} cx={c + 85 * Math.cos(a)} cy={c + 85 * Math.sin(a)} r={4} fill="none" stroke="#d4a537" strokeOpacity={0.55} strokeWidth={1} />;
      })}
      <Circle cx={c} cy={c} r={78} fill="none" stroke="#d4a537" strokeOpacity={0.5} strokeWidth={1} />
      {/* The lotus pond inlay */}
      <Circle cx={c} cy={c} r={44} fill="url(#pond)" stroke="#e9e0c8" strokeOpacity={0.6} strokeWidth={1.4} />
      {[[-20, -12, 9], [18, 14, 8], [10, -22, 6], [-14, 20, 6]].map(([x, y, r]) => (
        <G key={`${x}${y}`}>
          <Circle cx={c + x!} cy={c + y!} r={r} fill="#4f8a4a" opacity={0.9} />
          <Path d={`M${c + x!} ${c + y!} L${c + x! + r!} ${c + y! - 2}`} stroke="#2f6a2a" strokeWidth={0.8} />
        </G>
      ))}
      {[[-4, -2], [26, -6]].map(([x, y]) => (
        <G key={x} transform={`translate(${c + x!} ${c + y!})`}>
          {[-50, -25, 0, 25, 50].map((a) => <Ellipse key={a} cx={0} cy={-4} rx={2.4} ry={5} fill="#f4b6c8" stroke="#e07a9a" strokeWidth={0.4} transform={`rotate(${a})`} />)}
          <Circle cx={0} cy={0} r={1.6} fill="#f2c14e" />
        </G>
      ))}
      {/* Fallen peach petals */}
      {petals.map(({ a, r }, i) => (
        <Ellipse key={i} cx={c + r * Math.cos(a)} cy={c + r * Math.sin(a)} rx={1.8} ry={3} fill="#f6c3cf" opacity={0.85} transform={`rotate(${i * 40} ${c + r * Math.cos(a)} ${c + r * Math.sin(a)})`} />
      ))}
      {/* A poetry sheet and a teacup */}
      <G transform={`translate(${c - 62} ${c + 18}) rotate(-12)`}>
        <Rect x={0} y={0} width={20} height={26} fill="#f5efe0" stroke="#b9ad8c" strokeWidth={0.5} />
        {['花', '谢', '花', '飞'].map((ch, i) => <SvgText key={i} x={10} y={6.4 + i * 5.6} fontSize={4.6} fill="#3a2a1a" textAnchor="middle">{ch}</SvgText>)}
      </G>
      <G transform={`translate(${c + 56} ${c + 30})`}>
        <Ellipse cx={0} cy={2} rx={8} ry={3} fill="#e9eef2" />
        <Ellipse cx={0} cy={0} rx={5.5} ry={2.4} fill="#c9d8a8" stroke="#7fa7c9" strokeWidth={0.6} />
      </G>
      {festive && <ClothSnowflakes c={c} r={70} />}
      {festive && <HollyWreath c={c} r={88} />}
    </Svg>
  );
}

/** A moon gate in a white garden wall, willows and a pavilion roof along the bottom. Touches pass through. */
export function GardenWall() {
  const { width } = useWindowDimensions();
  const h = 220;
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg width={width} height={h} viewBox={`0 0 400 ${h}`} preserveAspectRatio="none">
        <Rect x={0} y={150} width={400} height={70} fill="#000" opacity={0.18} />
        <Path d="M0 150 L400 150 L400 142 Q200 136 0 142 Z" fill="#000" opacity={0.28} />
        <Circle cx={300} cy={185} r={30} fill="#000" opacity={0.25} />
        <Path d="M40 120 L130 120 L120 108 L50 108 Z" fill="#000" opacity={0.22} />
        <Path d="M30 122 Q85 100 140 122" stroke="#000" strokeOpacity={0.25} strokeWidth={3} fill="none" />
        <G stroke="#000" strokeOpacity={0.22} strokeWidth={1.4} fill="none">
          {Array.from({ length: 9 }, (_, i) => <Path key={i} d={`M${180 + i * 6} 60 Q${176 + i * 7} 110 ${172 + i * 8} ${150 - (i % 3) * 8}`} />)}
          {Array.from({ length: 7 }, (_, i) => <Path key={`b${i}`} d={`M${370 + i * 5} 70 Q${366 + i * 6} 115 ${362 + i * 6} ${150 - (i % 2) * 6}`} />)}
        </G>
        <Line x1={180} y1={60} x2={182} y2={150} stroke="#000" strokeOpacity={0.3} strokeWidth={3} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 } });
