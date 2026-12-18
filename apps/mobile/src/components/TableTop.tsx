import { StyleSheet, View } from 'react-native';
import { useFestive, useHoliday, useWorld } from '../lib/theme';
import { HolidayTable } from './holidays';
import { BeautiesTable, ImmortalsTable, LiaozhaiTable, PoetsTable, SummerTable, SymbolsTable } from './worlds2';
import { CampMapTable } from './squad';
import { LiangshanTable } from './waterMargin';
import { GardenTable } from './redChamber';
import { CloudTable } from './journeyWest';
import { LacquerTable } from './threeKingdoms';
import { ChristmasCloth, LaceBobbles } from './festive';
import { Circle, Defs, G, Path, RadialGradient, Stop, Svg } from 'react-native-svg';

/** Scalloped edge of a round cloth: `n` bumps around a circle of radius r centred at c. */
function scallops(c: number, r: number, n: number, depth: number): string {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const p0 = [c + r * Math.cos(a0), c + r * Math.sin(a0)];
    const p1 = [c + r * Math.cos(a1), c + r * Math.sin(a1)];
    const pm = [c + (r + depth) * Math.cos(am), c + (r + depth) * Math.sin(am)];
    d += `${i === 0 ? `M${p0[0]!.toFixed(2)} ${p0[1]!.toFixed(2)}` : ''} Q${pm[0]!.toFixed(2)} ${pm[1]!.toFixed(2)} ${p1[0]!.toFixed(2)} ${p1[1]!.toFixed(2)}`;
  }
  return `${d} Z`;
}

/**
 * The table seen from above, in the table's world (see worlds2.tsx and the other world files), with 春节 or
 * Mid-Autumn things laid on it when that theme is on. Drawn in a 200×200 box and scaled to `size`.
 * The classic world at Christmas is a round walnut table under a burgundy cloth with gold embroidery and lace.
 */
export function TableTop({ size }: { size: number }) {
  const holiday = useHoliday();
  return (
    <View style={{ width: size, height: size }}>
      <WorldTable size={size} />
      {holiday && <HolidayTable size={size} kind={holiday} />}
    </View>
  );
}

function WorldTable({ size }: { size: number }) {
  const festive = useFestive();
  const world = useWorld();
  if (world === 'threekingdoms') return <LacquerTable size={size} festive={festive} />;
  if (world === 'squad') return <CampMapTable size={size} festive={festive} />;
  if (world === 'watermargin') return <LiangshanTable size={size} festive={festive} />;
  if (world === 'redchamber') return <GardenTable size={size} festive={festive} />;
  if (world === 'journeywest') return <CloudTable size={size} festive={festive} />;
  if (world === 'foursymbols') return <SymbolsTable size={size} festive={festive} />;
  if (world === 'immortals') return <ImmortalsTable size={size} festive={festive} />;
  if (world === 'beauties') return <BeautiesTable size={size} festive={festive} />;
  if (world === 'tangpoets') return <PoetsTable size={size} festive={festive} />;
  if (world === 'liaozhai') return <LiaozhaiTable size={size} festive={festive} />;
  // Summer Night is the classic world; at Christmas it keeps the old burgundy cloth with holly and lace.
  if (!festive) return <SummerTable size={size} />;
  return <ChristmasClassic size={size} />;
}

function ChristmasClassic({ size }: { size: number }) {
  const c = 100;
  const festive = true;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="wood" cx="45%" cy="40%" r="65%">
          <Stop offset="0" stopColor="#9a5a2c" />
          <Stop offset="0.7" stopColor="#6b3618" />
          <Stop offset="1" stopColor="#3f1d0a" />
        </RadialGradient>
        <RadialGradient id="cloth" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor={festive ? '#c8283a' : '#9b2c3a'} />
          <Stop offset="0.75" stopColor={festive ? '#951a29' : '#6e1726'} />
          <Stop offset="1" stopColor={festive ? '#6c111d' : '#4f0f1b'} />
        </RadialGradient>
        <RadialGradient id="shine" cx="38%" cy="30%" r="50%">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <Stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      {/* Shadow on the floor, the wooden top, its grain and carved rim. */}
      <Circle cx={c + 2} cy={c + 5} r={97} fill="rgba(0,0,0,0.35)" />
      <Circle cx={c} cy={c} r={97} fill="url(#wood)" />
      <G stroke="#2a1205" strokeOpacity={0.22} fill="none">
        {[90, 84, 79, 73].map((r, i) => (
          <Circle key={r} cx={c + (i % 2 ? 1.5 : -1)} cy={c + (i % 2 ? -1 : 1)} r={r} strokeWidth={i % 2 ? 0.6 : 1} />
        ))}
      </G>
      <Circle cx={c} cy={c} r={95} fill="none" stroke="#c48a4a" strokeWidth={1.6} strokeDasharray="1.6 3.2" strokeOpacity={0.8} />
      <Circle cx={c} cy={c} r={92.5} fill="none" stroke="#2a1205" strokeWidth={1} strokeOpacity={0.5} />

      {/* The cloth: lace edge, burgundy field, gold embroidery. */}
      <Path d={scallops(c, 74, 30, 6.5)} fill={festive ? '#ffffff' : '#efe3c6'} />
      <Path d={scallops(c, 74, 30, 6.5)} fill="none" stroke="#cdbb93" strokeWidth={0.8} />
      {festive && <LaceBobbles c={c} r={78} n={30} />}
      <G fill="#d8c8a2" fillOpacity={festive ? 0 : 1}>
        {Array.from({ length: 30 }, (_, i) => {
          const a = ((i + 0.5) / 30) * Math.PI * 2;
          return <Circle key={i} cx={c + 76 * Math.cos(a)} cy={c + 76 * Math.sin(a)} r={1.4} />;
        })}
      </G>
      <Circle cx={c} cy={c} r={70} fill="url(#cloth)" />
      <Circle cx={c} cy={c} r={64} fill="none" stroke="#d9a845" strokeWidth={1.2} strokeOpacity={0.75} />
      <Circle cx={c} cy={c} r={61} fill="none" stroke="#d9a845" strokeWidth={0.6} strokeDasharray="2 2.5" strokeOpacity={0.6} />
      {festive && <ChristmasCloth c={c} r={70} />}
      <G fill="#d9a845" fillOpacity={festive ? 0 : 0.55}>
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const x = c + 64 * Math.cos(a);
          const y = c + 64 * Math.sin(a);
          return <Path key={i} d={`M${x} ${y - 3} L${x + 2.2} ${y} L${x} ${y + 3} L${x - 2.2} ${y} Z`} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
        })}
      </G>
      <Circle cx={c} cy={c} r={70} fill="url(#shine)" />
    </Svg>
  );
}
