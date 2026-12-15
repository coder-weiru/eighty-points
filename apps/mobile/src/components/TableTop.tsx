import { Circle, Defs, G, Line, Path, RadialGradient, Stop, Svg } from 'react-native-svg';
import { useFestive } from '../lib/festive';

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
 * A round antique table seen from above: a polished walnut top with grain and a carved bead rim, covered by a
 * burgundy cloth with gold embroidery and a cream lace edge. At Christmas the cloth is green with a candy-cane
 * border, snowflakes and holly. Drawn in a 200×200 box and scaled to `size`.
 */
export function TableTop({ size }: { size: number }) {
  const festive = useFestive();
  const c = 100;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <RadialGradient id="wood" cx="45%" cy="40%" r="65%">
          <Stop offset="0" stopColor="#9a5a2c" />
          <Stop offset="0.7" stopColor="#6b3618" />
          <Stop offset="1" stopColor="#3f1d0a" />
        </RadialGradient>
        <RadialGradient id="xmas" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#2f8a4f" />
          <Stop offset="0.75" stopColor="#1b6136" />
          <Stop offset="1" stopColor="#10432a" />
        </RadialGradient>
        <RadialGradient id="cloth" cx="45%" cy="40%" r="70%">
          <Stop offset="0" stopColor="#9b2c3a" />
          <Stop offset="0.75" stopColor="#6e1726" />
          <Stop offset="1" stopColor="#4f0f1b" />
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

      {/* The cloth: lace edge, burgundy field, gold embroidery (or the Christmas one). */}
      {festive ? (
        <ChristmasCloth c={c} />
      ) : (
        <G>
          <Path d={scallops(c, 74, 30, 6.5)} fill="#efe3c6" />
          <Path d={scallops(c, 74, 30, 6.5)} fill="none" stroke="#cdbb93" strokeWidth={0.8} />
          <G fill="#d8c8a2">
            {Array.from({ length: 30 }, (_, i) => {
              const a = ((i + 0.5) / 30) * Math.PI * 2;
              return <Circle key={i} cx={c + 76 * Math.cos(a)} cy={c + 76 * Math.sin(a)} r={1.4} />;
            })}
          </G>
          <Circle cx={c} cy={c} r={70} fill="url(#cloth)" />
          <Circle cx={c} cy={c} r={64} fill="none" stroke="#d9a845" strokeWidth={1.2} strokeOpacity={0.75} />
          <Circle cx={c} cy={c} r={61} fill="none" stroke="#d9a845" strokeWidth={0.6} strokeDasharray="2 2.5" strokeOpacity={0.6} />
          <G fill="#d9a845" fillOpacity={0.55}>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2;
              const x = c + 64 * Math.cos(a);
              const y = c + 64 * Math.sin(a);
              return <Path key={i} d={`M${x} ${y - 3} L${x + 2.2} ${y} L${x} ${y + 3} L${x - 2.2} ${y} Z`} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
            })}
          </G>
        </G>
      )}
      <Circle cx={c} cy={c} r={70} fill="url(#shine)" />
    </Svg>
  );
}

/** Polar point on the table. */
const at = (c: number, r: number, i: number, n: number, turn = 0): [number, number] => {
  const a = ((i + turn) / n) * Math.PI * 2;
  return [c + r * Math.cos(a), c + r * Math.sin(a)];
};

function Snowflake({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <G stroke="#ffffff" strokeWidth={0.7} strokeLinecap="round" opacity={0.55}>
      {[0, 60, 120].map((deg) => (
        <Line key={deg} x1={x - r} y1={y} x2={x + r} y2={y} transform={`rotate(${deg} ${x} ${y})`} />
      ))}
    </G>
  );
}

function Holly({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${rot})`}>
      <Path d="M0 0 C-3 -5 -9 -5 -10 -1 C-7 -2 -3 1 0 0 Z" fill="#2e9e5b" stroke="#17532f" strokeWidth={0.4} />
      <Path d="M0 0 C3 -5 9 -5 10 -1 C7 -2 3 1 0 0 Z" fill="#2e9e5b" stroke="#17532f" strokeWidth={0.4} />
      <Circle cx={-1.4} cy={0.6} r={1.8} fill="#d62839" />
      <Circle cx={1.6} cy={0.4} r={1.8} fill="#d62839" />
      <Circle cx={0.1} cy={-1.6} r={1.8} fill="#e83a4c" />
    </G>
  );
}

/** The Christmas cloth: white scalloped edge with red bobbles, green field, candy-cane band, snowflakes, holly. */
function ChristmasCloth({ c }: { c: number }) {
  return (
    <G>
      <Path d={scallops(c, 74, 30, 6.5)} fill="#fbfbf7" />
      <Path d={scallops(c, 74, 30, 6.5)} fill="none" stroke="#d9d9d2" strokeWidth={0.8} />
      <G fill="#d62839">
        {Array.from({ length: 30 }, (_, i) => {
          const [x, y] = at(c, 77, i, 30, 0.5);
          return <Circle key={i} cx={x} cy={y} r={1.6} />;
        })}
      </G>
      <Circle cx={c} cy={c} r={70} fill="url(#xmas)" />
      {/* Candy-cane band. */}
      <Circle cx={c} cy={c} r={63} fill="none" stroke="#ffffff" strokeWidth={3.4} />
      <Circle cx={c} cy={c} r={63} fill="none" stroke="#d62839" strokeWidth={3.4} strokeDasharray="3.3 3.3" />
      {Array.from({ length: 22 }, (_, i) => {
        const [x, y] = at(c, i % 2 ? 50 : 34, i, 22, 0.3);
        return <Snowflake key={i} x={x} y={y} r={i % 3 ? 2 : 2.8} />;
      })}
      <G fill="#f2c14e" opacity={0.8}>
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = at(c, 57, i, 8, 0.5);
          return <Circle key={i} cx={x} cy={y} r={1.2} />;
        })}
      </G>
      {Array.from({ length: 4 }, (_, i) => {
        const [x, y] = at(c, 63, i, 4, 0.125);
        return <Holly key={i} x={x} y={y} rot={(i + 0.125) * 90 + 90} />;
      })}
    </G>
  );
}
