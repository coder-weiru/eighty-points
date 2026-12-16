/**
 * Time-Travel Squad world: a field-map table in a Song army camp and a Northern Song city skyline behind it.
 * Original art. Tables are drawn in a 200×200 box and scaled to `size`.
 */
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop, Svg, Text as SvgText } from 'react-native-svg';
import { ClothSnowflakes, HollyWreath } from './festive';

const OLIVE = '#4a5230';
const BRASS = '#c9a227';

/** A campaign map pinned to a camp table: parchment, rivers, red arrows, a compass and a field radio. */
export function CampMapTable({ size, festive = false }: { size: number; festive?: boolean }) {
  const c = 100;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="campWood" cx="45%" cy="40%" r="65%">
          <Stop offset="0" stopColor="#7a5a36" />
          <Stop offset="1" stopColor="#3e2a17" />
        </RadialGradient>
        <RadialGradient id="parchment" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#efe2bf" />
          <Stop offset="1" stopColor="#cdb487" />
        </RadialGradient>
      </Defs>
      <Circle cx={c + 2} cy={c + 5} r={97} fill="rgba(0,0,0,0.4)" />
      <Circle cx={c} cy={c} r={97} fill="url(#campWood)" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const y = c - 84 + i * 24;
        const half = Math.sqrt(Math.max(0, 95 * 95 - (y - c) ** 2));
        return <Line key={i} x1={c - half} y1={y} x2={c + half} y2={y} stroke="#2a1c0e" strokeOpacity={0.35} strokeWidth={1} />;
      })}
      <Circle cx={c} cy={c} r={95} fill="none" stroke={OLIVE} strokeWidth={4} />
      <Circle cx={c} cy={c} r={95} fill="none" stroke="#2b2f1a" strokeWidth={0.8} strokeDasharray="4 3" />
      <Circle cx={c} cy={c} r={76} fill="url(#parchment)" stroke="#8a6d3a" strokeWidth={1.2} />
      {/* Grid lines, a river and mountains on the map */}
      {[-50, -25, 0, 25, 50].map((d) => (
        <G key={d} stroke="#8a6d3a" strokeOpacity={0.25} strokeWidth={0.6}>
          <Line x1={c + d} y1={c - 72} x2={c + d} y2={c + 72} />
          <Line x1={c - 72} y1={c + d} x2={c + 72} y2={c + d} />
        </G>
      ))}
      <Path d={`M${c - 74} ${c + 20} Q${c - 40} ${c} ${c - 15} ${c + 28} Q${c + 15} ${c + 55} ${c + 52} ${c + 40} Q${c + 66} ${c + 34} ${c + 74} ${c + 40}`} stroke="#5a8fb5" strokeWidth={3} fill="none" strokeOpacity={0.6} />
      {[[c - 45, c - 40], [c - 30, c - 48], [c + 35, c - 50]].map(([x, y]) => (
        <Path key={`${x}`} d={`M${x! - 8} ${y! + 6} L${x} ${y! - 6} L${x! + 8} ${y! + 6} Z`} fill="#8a6d3a" fillOpacity={0.45} />
      ))}
      <Path d={`M${c - 50} ${c + 45} Q${c - 20} ${c + 10} ${c + 30} ${c - 20}`} stroke="#c0272d" strokeWidth={2.6} fill="none" strokeDasharray="5 3" />
      <Path d={`M${c + 30} ${c - 20} l-8 -1 l5 7 Z`} fill="#c0272d" />
      <Rect x={c + 26} y={c - 30} width={10} height={6} fill="#c0272d" />
      <SvgText x={c + 31} y={c - 25.4} fontSize={4.6} fill="#fff" textAnchor="middle" fontWeight="700">宋</SvgText>
      {/* Compass rose */}
      <G transform={`translate(${c - 48} ${c - 8})`}>
        <Circle r={9} fill="#f5ecd2" stroke={BRASS} strokeWidth={1.4} />
        <Path d="M0 -8 L2 0 L0 8 L-2 0 Z" fill="#c0272d" />
        <Path d="M-8 0 L0 2 L8 0 L0 -2 Z" fill="#555" />
        <SvgText y={-10.5} fontSize={4} fill="#5a4320" textAnchor="middle" fontWeight="700">N</SvgText>
      </G>
      {/* Field radio */}
      <G transform={`translate(${c + 42} ${c + 30}) rotate(-12)`}>
        <Rect x={-10} y={-7} width={20} height={14} rx={2} fill={OLIVE} stroke="#2b2f1a" strokeWidth={0.8} />
        <Rect x={-7} y={-4} width={8} height={4} rx={0.6} fill="#7fe07a" />
        <Circle cx={5} cy={-2} r={2} fill={BRASS} />
        <Circle cx={5} cy={3.5} r={1.4} fill="#222" />
        <Line x1={8} y1={-7} x2={14} y2={-22} stroke="#222" strokeWidth={1} />
      </G>
      {festive && <ClothSnowflakes c={c} r={62} />}
      {festive && <HollyWreath c={c} r={86} />}
    </Svg>
  );
}

/** Northern Song rooftops and a pagoda along the bottom of the screen. Touches pass through. */
export function SongSkyline() {
  const { width } = useWindowDimensions();
  const h = 200;
  const roof = (x: number, y: number, w: number) => `M${x - 6} ${y} Q${x + w / 2} ${y - 16} ${x + w + 6} ${y} L${x + w} ${y + 4} L${x} ${y + 4} Z`;
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg width={width} height={h} viewBox={`0 0 400 ${h}`} preserveAspectRatio="none">
        <G fill="#000" opacity={0.22}>
          <Rect x={300} y={60} width={22} height={140} />
          {[60, 88, 116, 144].map((y) => <Path key={y} d={roof(296, y, 30)} />)}
          <Rect x={40} y={150} width={70} height={50} />
          <Path d={roof(40, 150, 70)} />
          <Rect x={130} y={160} width={90} height={40} />
          <Path d={roof(130, 160, 90)} />
          <Rect x={340} y={155} width={60} height={45} />
          <Path d={roof(340, 155, 60)} />
        </G>
        <Path d={`M0 ${h} L0 185 Q100 175 200 185 Q300 195 400 182 L400 ${h} Z`} fill="#000" opacity={0.25} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 } });
