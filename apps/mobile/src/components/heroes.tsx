/**
 * Three Kingdoms theme: original cartoon heroes from the classic novel, drawn here in SVG in the same boxes as
 * the animal figures (head 64×56, body 64×36). Each animal figure maps to a hero; bots get their own heroes.
 */
import type { Figure } from '@eighty-points/protocol';
import { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

export type HeroId =
  | 'liubei' | 'guanyu' | 'zhangfei' | 'zhuge' | 'caocao' | 'zhaoyun' | 'sunquan'
  | 'lubu' | 'zhouyu' | 'simayi' | 'huangzhong';

type Hat = 'crown' | 'scholar' | 'hood' | 'helmet' | 'pheasant' | 'headband' | 'cap';
type Beard = 'none' | 'long' | 'bristly' | 'goatee' | 'mustache' | 'whiteLong' | 'purple';
type Weapon = 'swords' | 'blade' | 'spear' | 'fan' | 'sword' | 'lance' | 'halberd' | 'bow' | 'flute' | 'scroll' | 'saber';

type Hero = {
  name: string;
  zh: string;
  skin: string;
  hat: Hat;
  hatColor: string;
  plume?: string;
  beard: Beard;
  robe: string;
  trim: string;
  armor: boolean;
  weapon: Weapon;
};

const SKIN = '#f3c9a0';
const BLACK = '#1d1a18';

export const HEROES: Record<HeroId, Hero> = {
  liubei: { name: 'Liu Bei', zh: '刘备', skin: SKIN, hat: 'crown', hatColor: '#d4a537', beard: 'mustache', robe: '#2f6f3e', trim: '#e8c86a', armor: false, weapon: 'swords' },
  guanyu: { name: 'Guan Yu', zh: '关羽', skin: '#c8443a', hat: 'hood', hatColor: '#2e7d4f', beard: 'long', robe: '#2e7d4f', trim: '#d4a537', armor: true, weapon: 'blade' },
  zhangfei: { name: 'Zhang Fei', zh: '张飞', skin: '#e2b48a', hat: 'headband', hatColor: '#222', beard: 'bristly', robe: '#3a3a44', trim: '#b23a3a', armor: true, weapon: 'spear' },
  zhuge: { name: 'Zhuge Liang', zh: '诸葛亮', skin: SKIN, hat: 'scholar', hatColor: '#2b2b33', beard: 'goatee', robe: '#f1ede2', trim: '#3d5a80', armor: false, weapon: 'fan' },
  caocao: { name: 'Cao Cao', zh: '曹操', skin: SKIN, hat: 'cap', hatColor: '#1f2a44', beard: 'goatee', robe: '#1f2a44', trim: '#c9a227', armor: true, weapon: 'sword' },
  zhaoyun: { name: 'Zhao Yun', zh: '赵云', skin: SKIN, hat: 'helmet', hatColor: '#e9eef2', plume: '#d62f3a', beard: 'none', robe: '#e9eef2', trim: '#7fa7c9', armor: true, weapon: 'lance' },
  sunquan: { name: 'Sun Quan', zh: '孙权', skin: SKIN, hat: 'crown', hatColor: '#d4a537', beard: 'purple', robe: '#b2312f', trim: '#e8c86a', armor: true, weapon: 'saber' },
  lubu: { name: 'Lü Bu', zh: '吕布', skin: SKIN, hat: 'pheasant', hatColor: '#c9a227', plume: '#8a3b2a', beard: 'none', robe: '#6b2230', trim: '#c9a227', armor: true, weapon: 'halberd' },
  zhouyu: { name: 'Zhou Yu', zh: '周瑜', skin: SKIN, hat: 'cap', hatColor: '#b2312f', beard: 'none', robe: '#d9534f', trim: '#f5f0e1', armor: false, weapon: 'flute' },
  simayi: { name: 'Sima Yi', zh: '司马懿', skin: '#ecc39b', hat: 'scholar', hatColor: '#3b2a4a', beard: 'goatee', robe: '#4b3260', trim: '#b9a6d1', armor: false, weapon: 'scroll' },
  huangzhong: { name: 'Huang Zhong', zh: '黄忠', skin: '#e6bf98', hat: 'helmet', hatColor: '#c9a227', plume: '#d62f3a', beard: 'whiteLong', robe: '#8a6d2b', trim: '#f2d98b', armor: true, weapon: 'bow' },
};

const FIGURE_HERO: Record<Exclude<Figure, 'robot'>, HeroId> = {
  bear: 'liubei', fox: 'guanyu', frog: 'zhangfei', bunny: 'zhuge', panda: 'caocao', cat: 'zhaoyun', owl: 'sunquan',
};
/** Bots, by seat. */
export const BOT_HEROES: HeroId[] = ['lubu', 'zhouyu', 'simayi', 'huangzhong'];

export function heroFor(figure: Figure, tint?: number): HeroId {
  return figure === 'robot' ? BOT_HEROES[(tint ?? 0) % BOT_HEROES.length]! : FIGURE_HERO[figure];
}

function Face({ h, blink }: { h: Hero; blink: boolean }) {
  const eye = (x: number) =>
    blink ? (
      <Path key={x} d={`M${x - 3.5} 32 Q${x} 34.5 ${x + 3.5} 32`} stroke={BLACK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    ) : (
      <G key={x}>
        <Ellipse cx={x} cy={32} rx={3.4} ry={3.9} fill="#fff" />
        <Circle cx={x + 0.6} cy={32.6} r={2.2} fill={BLACK} />
        <Circle cx={x + 1.3} cy={31.4} r={0.8} fill="#fff" />
      </G>
    );
  const brow = h.beard === 'bristly' || h.name === 'Guan Yu' || h.name === 'Cao Cao' || h.name === 'Lü Bu';
  return (
    <G>
      <Circle cx={32} cy={33} r={18} fill={h.skin} />
      {[24, 40].map(eye)}
      <Path d={brow ? 'M19 26 L28 28.5 M45 26 L36 28.5' : 'M20 27 Q24 25 28 26.5 M44 27 Q40 25 36 26.5'} stroke={BLACK} strokeWidth={brow ? 2.4 : 1.6} strokeLinecap="round" fill="none" />
      <G opacity={0.5}>
        <Ellipse cx={19} cy={38} rx={3} ry={1.9} fill="#ff8f8f" />
        <Ellipse cx={45} cy={38} rx={3} ry={1.9} fill="#ff8f8f" />
      </G>
      {h.beard === 'none' && <Path d="M28.5 41 Q32 44 35.5 41" stroke={BLACK} strokeWidth={1.6} fill="none" strokeLinecap="round" />}
    </G>
  );
}

function BeardArt({ h }: { h: Hero }) {
  switch (h.beard) {
    case 'long':
    case 'whiteLong': {
      const c = h.beard === 'long' ? BLACK : '#f4f4f4';
      return (
        <G>
          <Path d="M20 38 Q22 47 28 51 Q32 56 32 56 Q32 56 36 51 Q42 47 44 38 Q38 44 32 44 Q26 44 20 38 Z" fill={c} stroke={h.beard === 'whiteLong' ? '#ccc' : 'none'} strokeWidth={0.6} />
          <Path d="M24 41 Q28 39 32 41 Q36 39 40 41" stroke={c} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        </G>
      );
    }
    case 'bristly':
      return (
        <G>
          <Path d="M15 34 L18 40 L16 42 L21 45 L20 49 L25 48 L27 52 L31 49 L33 53 L36 49 L40 52 L42 47 L46 48 L45 44 L49 42 L47 39 L50 34 Q44 43 32 43 Q20 43 15 34 Z" fill={BLACK} />
          <Path d="M27 40.5 Q32 38 37 40.5" stroke="#fff" strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.6} />
        </G>
      );
    case 'goatee':
      return (
        <G>
          <Path d="M26 41 Q29 39 32 40.5 Q35 39 38 41" stroke={BLACK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <Path d="M30 45 Q32 52 34 45 Z" fill={BLACK} />
        </G>
      );
    case 'mustache':
      return <Path d="M25 41.5 Q29 39 32 41 Q35 39 39 41.5" stroke={BLACK} strokeWidth={2} fill="none" strokeLinecap="round" />;
    case 'purple':
      return (
        <G>
          <Path d="M25 41.5 Q29 39 32 41 Q35 39 39 41.5" stroke="#6b3d8a" strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <Path d="M28 45 Q32 51 36 45 Z" fill="#6b3d8a" />
        </G>
      );
    default:
      return null;
  }
}

function HatArt({ h }: { h: Hero }) {
  const c = h.hatColor;
  switch (h.hat) {
    case 'crown':
      return (
        <G>
          <Path d="M14 30 Q14 13 32 13 Q50 13 50 30 Q46 20 32 20 Q18 20 14 30 Z" fill={BLACK} />
          <Rect x={25} y={6} width={14} height={10} rx={2} fill={c} stroke="#8a6d1a" strokeWidth={0.8} />
          <Line x1={20} y1={10} x2={44} y2={10} stroke="#8a6d1a" strokeWidth={1.4} strokeLinecap="round" />
          <Circle cx={32} cy={11} r={1.8} fill="#2e9e6a" />
        </G>
      );
    case 'scholar':
      return (
        <G>
          <Path d="M14 29 Q14 14 32 14 Q50 14 50 29 Q45 21 32 21 Q19 21 14 29 Z" fill={BLACK} />
          <Path d="M20 18 L22 3 L42 3 L44 18 Z" fill={c} />
          <Path d="M22 8 L42 8" stroke="#fff" strokeOpacity={0.25} strokeWidth={1} />
          <Path d="M44 14 Q52 18 54 28 M20 14 Q12 18 10 28" stroke={c} strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'hood':
      return (
        <G>
          <Path d="M12 33 Q10 10 32 9 Q54 10 52 33 Q48 19 32 18 Q16 19 12 33 Z" fill={c} />
          <Path d="M24 11 Q32 6 40 11" stroke="#1d5a36" strokeWidth={1.4} fill="none" />
          <Path d="M50 22 Q57 26 56 36" stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'headband':
      return (
        <G>
          <Path d="M13 31 L12 20 L16 22 L17 13 L22 17 L25 8 L29 14 L32 6 L35 14 L39 8 L42 17 L47 13 L48 22 L52 20 L51 31 Q46 20 32 20 Q18 20 13 31 Z" fill={BLACK} />
          <Rect x={14} y={19} width={36} height={4.5} rx={2} fill="#b23a3a" />
          <Path d="M50 21 L57 18 M50 22 L57 25" stroke="#b23a3a" strokeWidth={2} strokeLinecap="round" />
        </G>
      );
    case 'cap':
      return (
        <G>
          <Path d="M13 30 Q13 12 32 12 Q51 12 51 30 Q46 20 32 20 Q18 20 13 30 Z" fill={c} />
          <Rect x={23} y={5} width={18} height={9} rx={4} fill={c} />
          <Path d="M18 13 L6 15 M46 13 L58 15" stroke={c} strokeWidth={2.4} strokeLinecap="round" />
          <Circle cx={32} cy={17} r={2} fill="#d4a537" />
        </G>
      );
    case 'helmet':
    case 'pheasant':
      return (
        <G>
          {h.hat === 'pheasant' && (
            <G>
              <Path d="M28 10 Q18 -6 4 2 Q16 -2 24 12 Z" fill={h.plume} />
              <Path d="M36 10 Q46 -6 60 2 Q48 -2 40 12 Z" fill={h.plume} />
              <Path d="M27 9 Q18 -3 7 2 M37 9 Q46 -3 57 2" stroke="#e8c86a" strokeWidth={0.8} fill="none" />
            </G>
          )}
          <Path d="M12 30 Q12 9 32 9 Q52 9 52 30 L47 30 Q46 19 32 19 Q18 19 17 30 Z" fill={c} stroke="#6f6a5e" strokeWidth={0.8} />
          <Path d="M14 25 L50 25" stroke="#6f6a5e" strokeWidth={1} opacity={0.5} />
          <Path d="M29 19 L32 12 L35 19 Z" fill={h.trim} />
          {h.plume && h.hat === 'helmet' && <Path d="M32 9 Q28 0 33 -1 Q38 0 32 9 Z" fill={h.plume} />}
          {h.plume && h.hat === 'helmet' && <Rect x={30.6} y={6} width={2.8} height={4} fill="#8a8578" />}
        </G>
      );
  }
}

/** Head art for a hero, in a 64×56 box. */
export function HeroHead({ hero, blink }: { hero: HeroId; blink: boolean }) {
  const h = HEROES[hero];
  return (
    <G>
      {h.weapon === 'swords' && (
        <G>
          <Line x1={7} y1={9} x2={14} y2={30} stroke="#cfd6dc" strokeWidth={2.2} strokeLinecap="round" />
          <Line x1={57} y1={9} x2={50} y2={30} stroke="#cfd6dc" strokeWidth={2.2} strokeLinecap="round" />
          <Line x1={4.5} y1={1} x2={6.5} y2={7} stroke="#8a6d1a" strokeWidth={3} strokeLinecap="round" />
          <Line x1={59.5} y1={1} x2={57.5} y2={7} stroke="#8a6d1a" strokeWidth={3} strokeLinecap="round" />
          <Line x1={3.5} y1={9} x2={10} y2={7.2} stroke="#d4a537" strokeWidth={2} strokeLinecap="round" />
          <Line x1={60.5} y1={9} x2={54} y2={7.2} stroke="#d4a537" strokeWidth={2} strokeLinecap="round" />
        </G>
      )}
      <Face h={h} blink={blink} />
      <BeardArt h={h} />
      <HatArt h={h} />
    </G>
  );
}

/** Body art for a hero, in a 64×36 box: robe or armour, collar, belt and their weapon. */
export function HeroBody({ hero }: { hero: HeroId }) {
  const h = HEROES[hero];
  return (
    <G>
      <WeaponBack h={h} />
      <Ellipse cx={12} cy={17} rx={5} ry={8.5} fill={h.robe} transform="rotate(24 12 17)" />
      <Ellipse cx={52} cy={17} rx={5} ry={8.5} fill={h.robe} transform="rotate(-24 52 17)" />
      <Path d="M15 33 Q13 6 32 4 Q51 6 49 33 Z" fill={h.robe} stroke={h.robe === '#f1ede2' || h.robe === '#e9eef2' ? '#c9c4b8' : 'none'} strokeWidth={0.8} />
      {h.armor ? (
        <G>
          {[11, 16, 21].map((y) => <Path key={y} d={`M18 ${y} Q32 ${y + 4} 46 ${y}`} stroke={h.trim} strokeWidth={1.2} fill="none" opacity={0.8} />)}
          <Circle cx={32} cy={13} r={3.6} fill={h.trim} stroke="#6f5a1a" strokeWidth={0.6} />
          <Path d="M10 9 Q14 3 20 6 M54 9 Q50 3 44 6" stroke={h.trim} strokeWidth={3} fill="none" strokeLinecap="round" />
        </G>
      ) : (
        <Path d="M24 5 L32 18 L40 5" stroke={h.trim} strokeWidth={2.6} fill="none" strokeLinejoin="round" />
      )}
      <Rect x={16} y={24} width={32} height={3.6} rx={1.5} fill={h.trim} />
      {h.beard === 'long' && <Path d="M27 0 Q32 14 37 0 Z" fill={BLACK} />}
      {h.beard === 'whiteLong' && <Path d="M27 0 Q32 12 37 0 Z" fill="#f4f4f4" />}
      <WeaponFront h={h} />
      <Ellipse cx={24} cy={33} rx={7.5} ry={3.4} fill={BLACK} />
      <Ellipse cx={40} cy={33} rx={7.5} ry={3.4} fill={BLACK} />
    </G>
  );
}

function Pole({ x }: { x: number }) {
  return <Line x1={x} y1={36} x2={x} y2={0} stroke="#6b4a2b" strokeWidth={2.2} strokeLinecap="round" />;
}

function WeaponBack({ h }: { h: Hero }) {
  switch (h.weapon) {
    case 'blade':
      return (
        <G>
          <Pole x={58} />
          <Path d="M58 0 Q50 2 52 12 Q55 6 58 8 Z" fill="#cfd6dc" stroke="#7a8591" strokeWidth={0.6} />
          <Path d="M58 8 Q61 5 62 1" stroke="#2e7d4f" strokeWidth={1.6} fill="none" />
        </G>
      );
    case 'spear':
      return (
        <G>
          <Pole x={58} />
          <Path d="M58 10 Q55 8 57 5 Q59 3 57 0 L60 3 Q61 7 59 10 Z" fill="#cfd6dc" stroke="#7a8591" strokeWidth={0.5} />
          <Path d="M55.5 11 L60.5 11 L58 15 Z" fill="#b23a3a" />
        </G>
      );
    case 'lance':
      return (
        <G>
          <Pole x={58} />
          <Path d="M58 0 L60.5 8 L55.5 8 Z" fill="#e9eef2" stroke="#7a8591" strokeWidth={0.6} />
          <Path d="M55 9 Q58 14 61 9" fill="#d62f3a" />
        </G>
      );
    case 'halberd':
      return (
        <G>
          <Pole x={58} />
          <Path d="M58 0 L59.6 6 L56.4 6 Z" fill="#cfd6dc" />
          <Path d="M58 6 Q50 6 50 12 Q54 10 58 11 Z M58 6 Q64 5 64 11 Q61 10 58 11 Z" fill="#cfd6dc" stroke="#7a8591" strokeWidth={0.5} />
        </G>
      );
    case 'bow':
      return (
        <G>
          <Path d="M6 2 Q-2 18 6 34" stroke="#8a5a2b" strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <Line x1={6} y1={2} x2={6} y2={34} stroke="#ddd" strokeWidth={0.6} />
        </G>
      );
    default:
      return null;
  }
}

function WeaponFront({ h }: { h: Hero }) {
  switch (h.weapon) {
    case 'fan':
      return (
        <G transform="rotate(-18 47 18)">
          <Line x1={47} y1={30} x2={47} y2={20} stroke="#8a6d1a" strokeWidth={1.6} />
          <Path d="M47 21 Q37 14 39 4 Q47 0 55 4 Q57 14 47 21 Z" fill="#fff" stroke="#bbb" strokeWidth={0.6} />
          <Path d="M47 20 L43 6 M47 20 L47 3 M47 20 L51 6" stroke="#ccc" strokeWidth={0.6} />
        </G>
      );
    case 'sword':
    case 'saber':
      return (
        <G>
          <Line x1={20} y1={26} x2={6} y2={36} stroke={h.weapon === 'saber' ? '#d4a537' : '#3b3b44'} strokeWidth={3} strokeLinecap="round" />
          <Rect x={18} y={23} width={6} height={2.4} fill="#8a6d1a" transform="rotate(-35 21 24)" />
        </G>
      );
    case 'flute':
      return <Line x1={40} y1={22} x2={56} y2={10} stroke="#6b8f3a" strokeWidth={2.4} strokeLinecap="round" />;
    case 'scroll':
      return (
        <G>
          <Rect x={41} y={14} width={13} height={9} rx={1} fill="#f2e6c4" stroke="#a08850" strokeWidth={0.6} />
          <Rect x={40} y={13} width={2.4} height={11} rx={1} fill="#6b4a2b" />
          <Rect x={53} y={13} width={2.4} height={11} rx={1} fill="#6b4a2b" />
        </G>
      );
    default:
      return null;
  }
}

/**
 * A hero as a joker face, in the card's 52×74 box: Guan Yu on the big joker (red), Cao Cao on the small joker
 * (black). The left strip keeps the JOKER index.
 */
export function HeroJoker({ big }: { big: boolean }) {
  const hero: HeroId = big ? 'guanyu' : 'caocao';
  const ink = big ? '#b3202a' : '#1d1a18';
  return (
    <G>
      <Rect x={0.5} y={0.5} width={51} height={73} rx={5.5} fill={big ? '#fbf1df' : '#f7f5f0'} stroke="#c9b48a" strokeWidth={1} />
      <Rect x={14} y={3} width={35} height={68} rx={3} fill="none" stroke={ink} strokeWidth={0.6} opacity={0.5} />
      <G transform="translate(13.5 5) scale(0.56)">
        <HeroHead hero={hero} blink={false} />
      </G>
      <G transform="translate(13.5 35.5) scale(0.56)">
        <HeroBody hero={hero} />
      </G>
      <Rect x={22} y={57.5} width={19} height={12} rx={1.5} fill={ink} />
      <SvgText x={31.5} y={66.6} fontSize={8} fontWeight="700" fill="#fff" textAnchor="middle">{HEROES[hero].zh}</SvgText>
    </G>
  );
}
