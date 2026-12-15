/**
 * The cartoon figures players sit at the table as. Original artwork drawn here in SVG: each figure has a head
 * (which bobs on its own) and a body (which hops). Head art uses a 64×56 box, body art a 64×36 box.
 */
import type { Figure } from '@eighty-points/protocol';
import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';

type Palette = { main: string; light: string; dark: string; accent: string };

export const FIGURE_INFO: Record<Figure, { name: string; palette: Palette }> = {
  bear: { name: 'Bear', palette: { main: '#a9713f', light: '#ecd0a6', dark: '#3b2414', accent: '#d9534f' } },
  fox: { name: 'Fox', palette: { main: '#ea7a2c', light: '#fff4e8', dark: '#2b1a10', accent: '#3a7bd5' } },
  frog: { name: 'Frog', palette: { main: '#58b453', light: '#d2f2b0', dark: '#1f3d1b', accent: '#f2c14e' } },
  bunny: { name: 'Bunny', palette: { main: '#f3efeb', light: '#ffffff', dark: '#4a3f3a', accent: '#f59ab4' } },
  panda: { name: 'Panda', palette: { main: '#fafafa', light: '#ffffff', dark: '#222222', accent: '#5bc0de' } },
  cat: { name: 'Cat', palette: { main: '#9aa4b2', light: '#eef1f5', dark: '#2c3440', accent: '#f59ab4' } },
  owl: { name: 'Owl', palette: { main: '#8b5e3c', light: '#f4ddb9', dark: '#2a1a0e', accent: '#f39c12' } },
  robot: { name: 'Robot', palette: { main: '#8fb3d9', light: '#d8e7f5', dark: '#2f3f52', accent: '#e74c3c' } },
};

/** Robot colours by seat, so each bot at a table looks different. */
export const ROBOT_TINTS: Palette[] = [
  { main: '#8fb3d9', light: '#d8e7f5', dark: '#2f3f52', accent: '#e74c3c' },
  { main: '#9fd19a', light: '#e1f4de', dark: '#244a2c', accent: '#f39c12' },
  { main: '#c3a6e6', light: '#efe4fb', dark: '#3c2a55', accent: '#1abc9c' },
  { main: '#f0b37e', light: '#fbe7d4', dark: '#4d3016', accent: '#3498db' },
];

function Eyes({ y, gap = 8, blink, dark, r = 4.2 }: { y: number; gap?: number; blink: boolean; dark: string; r?: number }) {
  return (
    <G>
      {[32 - gap, 32 + gap].map((x) =>
        blink ? (
          <Path key={x} d={`M${x - r} ${y} Q${x} ${y + 2.5} ${x + r} ${y}`} stroke={dark} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        ) : (
          <G key={x}>
            <Ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill="#fff" />
            <Circle cx={x + 0.8} cy={y + 0.6} r={r * 0.55} fill={dark} />
            <Circle cx={x + 1.6} cy={y - 0.6} r={r * 0.2} fill="#fff" />
          </G>
        ),
      )}
    </G>
  );
}

const Cheeks = ({ y = 38, gap = 14, color = '#ff8fa3' }: { y?: number; gap?: number; color?: string }) => (
  <G opacity={0.55}>
    <Ellipse cx={32 - gap} cy={y} rx={3.6} ry={2.2} fill={color} />
    <Ellipse cx={32 + gap} cy={y} rx={3.6} ry={2.2} fill={color} />
  </G>
);

const Smile = ({ y, w = 4, color }: { y: number; w?: number; color: string }) => (
  <Path d={`M${32 - w} ${y} Q32 ${y + w * 0.9} ${32 + w} ${y}`} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" />
);

/** Head art for a figure, in a 64×56 box. */
export function FigureHead({ figure, blink, tint }: { figure: Figure; blink: boolean; tint?: number }): ReactNode {
  const { main: m, light: l, dark: d, accent: a } = paletteOf(figure, tint);
  switch (figure) {
    case 'bear':
      return (
        <G>
          <Circle cx={15} cy={16} r={8} fill={m} />
          <Circle cx={49} cy={16} r={8} fill={m} />
          <Circle cx={15} cy={16} r={4} fill={l} />
          <Circle cx={49} cy={16} r={4} fill={l} />
          <Circle cx={32} cy={33} r={21} fill={m} />
          <Ellipse cx={32} cy={41} rx={10} ry={7.5} fill={l} />
          <Ellipse cx={32} cy={37.5} rx={3.4} ry={2.4} fill={d} />
          <Smile y={42} w={3} color={d} />
          <Eyes y={29} blink={blink} dark={d} />
          <Cheeks y={39} gap={15} />
        </G>
      );
    case 'fox':
      return (
        <G>
          <Polygon points="10,26 15,3 29,15" fill={m} />
          <Polygon points="54,26 49,3 35,15" fill={m} />
          <Polygon points="14,19 16,8 23,14" fill={d} />
          <Polygon points="50,19 48,8 41,14" fill={d} />
          <Circle cx={32} cy={33} r={20} fill={m} />
          <Path d="M12 33 Q20 54 32 53 Q44 54 52 33 Q44 41 32 39 Q20 41 12 33 Z" fill={l} />
          <Ellipse cx={32} cy={40} rx={3} ry={2.2} fill={d} />
          <Smile y={44} w={3} color={d} />
          <Eyes y={30} blink={blink} dark={d} />
        </G>
      );
    case 'frog':
      return (
        <G>
          <Circle cx={20} cy={17} r={10} fill={m} />
          <Circle cx={44} cy={17} r={10} fill={m} />
          <Ellipse cx={32} cy={35} rx={23} ry={17} fill={m} />
          <Ellipse cx={32} cy={42} rx={15} ry={8} fill={l} opacity={0.6} />
          <Eyes y={16} gap={12} r={5} blink={blink} dark={d} />
          <Path d="M19 38 Q32 49 45 38" stroke={d} strokeWidth={2} fill="none" strokeLinecap="round" />
          <Cheeks y={36} gap={18} />
        </G>
      );
    case 'bunny':
      return (
        <G>
          <Ellipse cx={23} cy={10} rx={5.5} ry={15} fill={m} transform="rotate(-12 23 10)" />
          <Ellipse cx={41} cy={10} rx={5.5} ry={15} fill={m} transform="rotate(12 41 10)" />
          <Ellipse cx={23} cy={11} rx={2.6} ry={11} fill={a} transform="rotate(-12 23 11)" />
          <Ellipse cx={41} cy={11} rx={2.6} ry={11} fill={a} transform="rotate(12 41 11)" />
          <Circle cx={32} cy={35} r={19} fill={m} stroke="#e2dbd4" strokeWidth={1} />
          <Polygon points="29.5,38 34.5,38 32,41" fill={a} />
          <Rect x={30} y={43} width={4} height={3.5} rx={0.8} fill="#fff" stroke="#d6cfc8" strokeWidth={0.6} />
          <Path d="M27 42 Q32 45 37 42" stroke={d} strokeWidth={1.4} fill="none" strokeLinecap="round" />
          <Eyes y={31} blink={blink} dark={d} />
          <Cheeks y={39} gap={13} color={a} />
        </G>
      );
    case 'panda':
      return (
        <G>
          <Circle cx={14} cy={16} r={8} fill={d} />
          <Circle cx={50} cy={16} r={8} fill={d} />
          <Circle cx={32} cy={33} r={21} fill={m} stroke="#e3e3e3" strokeWidth={1} />
          <Ellipse cx={23.5} cy={30} rx={6.5} ry={8} fill={d} transform="rotate(28 23.5 30)" />
          <Ellipse cx={40.5} cy={30} rx={6.5} ry={8} fill={d} transform="rotate(-28 40.5 30)" />
          <Eyes y={30} gap={8.5} r={3.4} blink={blink} dark={d} />
          <Ellipse cx={32} cy={39} rx={3.4} ry={2.4} fill={d} />
          <Smile y={43} w={3} color={d} />
          <Cheeks y={41} gap={15} />
        </G>
      );
    case 'cat':
      return (
        <G>
          <Polygon points="11,25 13,5 28,15" fill={m} />
          <Polygon points="53,25 51,5 36,15" fill={m} />
          <Polygon points="15,20 16,10 23,15" fill={a} />
          <Polygon points="49,20 48,10 41,15" fill={a} />
          <Circle cx={32} cy={33} r={20} fill={m} />
          <Ellipse cx={32} cy={41} rx={9} ry={6.5} fill={l} />
          <Polygon points="29.5,37.5 34.5,37.5 32,40.5" fill={a} />
          <Path d="M28 42.5 Q30 45 32 42.5 Q34 45 36 42.5" stroke={d} strokeWidth={1.4} fill="none" strokeLinecap="round" />
          {[-1, 1].map((s) => (
            <G key={s} stroke={d} strokeWidth={0.9} opacity={0.7}>
              <Line x1={32 + s * 9} y1={40} x2={32 + s * 20} y2={38} />
              <Line x1={32 + s * 9} y1={42} x2={32 + s * 20} y2={43} />
            </G>
          ))}
          <Eyes y={30} blink={blink} dark={d} />
        </G>
      );
    case 'owl':
      return (
        <G>
          <Polygon points="12,22 14,6 24,15" fill={m} />
          <Polygon points="52,22 50,6 40,15" fill={m} />
          <Circle cx={32} cy={33} r={21} fill={m} />
          <Circle cx={23} cy={31} r={8.5} fill={l} />
          <Circle cx={41} cy={31} r={8.5} fill={l} />
          <Eyes y={31} gap={9} r={4.6} blink={blink} dark={d} />
          <Polygon points="29,38 35,38 32,44" fill={a} />
          <Path d="M20 47 Q24 44 28 47 Q32 44 36 47 Q40 44 44 47" stroke={l} strokeWidth={1.4} fill="none" opacity={0.7} />
        </G>
      );
    case 'robot':
      return (
        <G>
          {(tint ?? 0) % 4 === 0 && (
            <G>
              <Line x1={32} y1={14} x2={32} y2={5} stroke={d} strokeWidth={2} />
              <Circle cx={32} cy={5} r={3.6} fill={a} />
            </G>
          )}
          {(tint ?? 0) % 4 === 1 && (
            <G stroke={d} strokeWidth={2}>
              <Line x1={22} y1={14} x2={17} y2={4} />
              <Line x1={42} y1={14} x2={47} y2={4} />
              <Circle cx={17} cy={4} r={3} fill={a} />
              <Circle cx={47} cy={4} r={3} fill={a} />
            </G>
          )}
          {(tint ?? 0) % 4 === 2 && (
            <G>
              <Line x1={32} y1={14} x2={32} y2={7} stroke={d} strokeWidth={2} />
              <Path d="M20 7 Q32 1 44 7 Q32 10 20 7 Z" fill={a} stroke={d} strokeWidth={0.8} />
            </G>
          )}
          {(tint ?? 0) % 4 === 3 && <Path d="M24 14 L24 8 L28 4 L32 8 L36 4 L40 8 L40 14 Z" fill={a} stroke={d} strokeWidth={1} />}
          <Rect x={7} y={27} width={5} height={10} rx={2} fill={d} />
          <Rect x={52} y={27} width={5} height={10} rx={2} fill={d} />
          <Rect x={11} y={13} width={42} height={38} rx={10} fill={m} stroke={d} strokeWidth={1.2} />
          <Rect x={16} y={20} width={32} height={17} rx={6} fill={d} />
          {blink ? (
            <G stroke="#6ff3ff" strokeWidth={2} strokeLinecap="round">
              <Line x1={21} y1={29} x2={27} y2={29} />
              <Line x1={37} y1={29} x2={43} y2={29} />
            </G>
          ) : (
            <G fill="#6ff3ff">
              <Circle cx={24} cy={28.5} r={3.6} />
              <Circle cx={40} cy={28.5} r={3.6} />
            </G>
          )}
          <Rect x={23} y={41} width={18} height={5} rx={2.5} fill={l} stroke={d} strokeWidth={0.8} />
          {[27, 32, 37].map((x) => <Line key={x} x1={x} y1={41} x2={x} y2={46} stroke={d} strokeWidth={0.8} />)}
        </G>
      );
  }
}

/** Body art for a figure, in a 64×36 box: torso, arms, belly and feet. */
export function FigureBody({ figure, tint }: { figure: Figure; tint?: number }): ReactNode {
  const { main: m, light: l, dark: d, accent: a } = paletteOf(figure, tint);
  const robot = figure === 'robot';
  return (
    <G>
      <Ellipse cx={12} cy={17} rx={5} ry={8.5} fill={m} transform="rotate(24 12 17)" stroke={robot ? d : 'none'} strokeWidth={1} />
      <Ellipse cx={52} cy={17} rx={5} ry={8.5} fill={m} transform="rotate(-24 52 17)" stroke={robot ? d : 'none'} strokeWidth={1} />
      {robot ? (
        <Rect x={15} y={4} width={34} height={28} rx={7} fill={m} stroke={d} strokeWidth={1.2} />
      ) : (
        <Path d="M15 33 Q13 6 32 4 Q51 6 49 33 Z" fill={m} stroke={figure === 'bunny' || figure === 'panda' ? '#dcd6d0' : 'none'} strokeWidth={1} />
      )}
      {figure === 'panda' && <Path d="M15 14 Q32 6 49 14 L49 19 Q32 11 15 19 Z" fill={d} />}
      {robot ? (
        <G>
          <Rect x={23} y={11} width={18} height={12} rx={3} fill={l} stroke={d} strokeWidth={0.8} />
          <Circle cx={28} cy={17} r={2} fill={a} />
          <Circle cx={36} cy={17} r={2} fill="#2ecc71" />
        </G>
      ) : (
        <Ellipse cx={32} cy={21} rx={10} ry={9} fill={l} opacity={figure === 'bunny' ? 0 : 0.9} />
      )}
      {figure === 'fox' && <Path d="M48 28 Q62 22 60 10 Q56 20 47 22 Z" fill={m} />}
      <Path d="M26 6 L32 11 L38 6" stroke={a} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={robot ? 0 : 0.9} />
      <Ellipse cx={24} cy={33} rx={7.5} ry={3.4} fill={figure === 'panda' ? d : shade(m)} />
      <Ellipse cx={40} cy={33} rx={7.5} ry={3.4} fill={figure === 'panda' ? d : shade(m)} />
    </G>
  );
}

const paletteOf = (figure: Figure, tint?: number): Palette =>
  figure === 'robot' && tint !== undefined ? ROBOT_TINTS[tint % ROBOT_TINTS.length]! : FIGURE_INFO[figure].palette;

/** A darker shade of a #rrggbb colour, for feet. */
function shade(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.72).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}
