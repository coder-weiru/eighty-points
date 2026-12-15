/**
 * Christmas decorations for the figures, drawn here in SVG: a Santa hat or an elf hat that sits on the head
 * (and bobs with it), and a knitted scarf round the neck. Partners dress alike: seats 0 and 2 wear Santa hats with
 * green scarves, seats 1 and 3 elf hats with red scarves.
 */
import { FIGURES, type Figure } from '@eighty-points/protocol';
import { Circle, G, Line, Path, Rect } from 'react-native-svg';

export type Hat = 'santa' | 'elf';

/** Which hat a figure wears: by seat when we know it (so partners match), else by figure, so the picker mixes. */
export const hatFor = (figure: Figure, seat?: number): Hat => ((seat ?? (FIGURES as readonly Figure[]).indexOf(figure)) % 2 === 0 ? 'santa' : 'elf');

/** Where the hat's brim sits on each head, in the head's 64×56 box: centre, width and tilt in degrees. */
const HAT_SPOT: Record<Figure, { x: number; y: number; w: number; tilt: number }> = {
  bear: { x: 32, y: 15, w: 34, tilt: -8 },
  fox: { x: 32, y: 16, w: 30, tilt: -8 },
  frog: { x: 32, y: 7, w: 17, tilt: -10 },
  bunny: { x: 32, y: 19, w: 28, tilt: -6 },
  panda: { x: 32, y: 15, w: 34, tilt: -8 },
  cat: { x: 32, y: 16, w: 30, tilt: -8 },
  owl: { x: 32, y: 15, w: 32, tilt: -8 },
  robot: { x: 32, y: 14, w: 40, tilt: -6 },
};

/** How far above the head box the hat can reach, in head units. Avatar.tsx draws the hat in a box this much taller. */
export const HAT_HEADROOM = 28;

/** The hat, drawn in head coordinates (use a viewBox of `0 -HAT_HEADROOM 64 56+HAT_HEADROOM`). */
export function FestiveHat({ figure, hat }: { figure: Figure; hat: Hat }) {
  const { x, y, w, tilt } = HAT_SPOT[figure];
  const k = w / 36;
  return (
    <G transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k})`}>
      {hat === 'santa' ? (
        <G>
          <Path d="M-15 -2 C-13 -20 -3 -30 9 -30 C18 -30 25 -24 26 -15 L21 -13 C19 -19 15 -21 11 -19 C8 -15 11 -8 15 -2 Z" fill="#d62839" />
          <Path d="M-6 -20 C-1 -26 6 -28 12 -27" stroke="#ff6b7a" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
          <Circle cx={24} cy={-14} r={5} fill="#ffffff" stroke="#e0e0e0" strokeWidth={0.8} />
          <Rect x={-18} y={-6} width={36} height={9} rx={4.5} fill="#ffffff" stroke="#e0e0e0" strokeWidth={0.8} />
        </G>
      ) : (
        <G>
          <Path d="M-14 -2 C-10 -16 -2 -28 10 -36 C9 -26 11 -12 14 -2 Z" fill="#2e9e5b" />
          <Path d="M-8 -12 C-4 -20 2 -27 8 -31" stroke="#7fd69f" strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
          <Circle cx={10.5} cy={-36} r={3.6} fill="#f2c14e" stroke="#9a7413" strokeWidth={0.8} />
          <Path d="M-18 -6 L-14 -1 L-10 -6 L-6 -1 L-2 -6 L2 -1 L6 -6 L10 -1 L14 -6 L18 -1 L18 3 L-18 3 Z" fill="#d62839" stroke="#a11c2b" strokeWidth={0.6} strokeLinejoin="round" />
        </G>
      )}
    </G>
  );
}

/** A striped scarf round the neck, in the body's 64×36 box. The head hides the top of it, like a chin would. */
export function Scarf({ hat }: { hat: Hat }) {
  const main = hat === 'santa' ? '#2e9e5b' : '#d62839';
  const dark = hat === 'santa' ? '#1d6e3e' : '#9e1b2a';
  return (
    <G>
      <Path d="M16 6 Q32 14 48 6 L48 12 Q32 20 16 12 Z" fill={main} stroke={dark} strokeWidth={0.8} />
      <Path d="M16 9 Q32 17 48 9" stroke="#ffffff" strokeWidth={1.6} strokeDasharray="3 3" fill="none" />
      <G transform="rotate(-8 39 14)">
        <Rect x={35} y={12} width={8} height={15} rx={1.5} fill={main} stroke={dark} strokeWidth={0.8} />
        {[16, 21].map((yy) => <Rect key={yy} x={35} y={yy} width={8} height={2.2} fill="#ffffff" />)}
        {[36.5, 39, 41.5].map((xx) => <Line key={xx} x1={xx} y1={27} x2={xx} y2={30} stroke={main} strokeWidth={1.2} strokeLinecap="round" />)}
      </G>
    </G>
  );
}
