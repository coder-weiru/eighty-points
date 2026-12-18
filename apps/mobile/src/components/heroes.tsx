/**
 * Hero figures for the worlds that replace the animals, drawn in SVG in the same boxes as the animal figures
 * (head 64×56, body 64×36). Three Kingdoms: original cartoon heroes from the classic novel. Time-Travel Squad:
 * five original modern soldiers stranded in the Northern Song, with real Song heroes alongside them. Water Margin:
 * the outlaws of Liangshan from the classic novel. Red Chamber: the young people of the Jia mansion, from Dream of
 * the Red Chamber. Journey to the West: the pilgrim monk, his disciples and the white dragon horse.
 * Each animal figure maps to a hero per world; bots get their own heroes.
 */
import { BLACK, HEROES, JOKER_HEROES, type Hero, type HeroId, type HeroWorld } from './heroCast';
import { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

export { HEROES, heroFor, type HeroId } from './heroCast';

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
  const brow = h.beard === 'bristly' || h.name === 'Guan Yu' || h.name === 'Cao Cao' || h.name === 'Lü Bu' || h.face === 'bull';
  return (
    <G>
      {h.face === 'monkey' && (
        <G>
          <Circle cx={13} cy={34} r={5.5} fill="#b5763a" />
          <Circle cx={51} cy={34} r={5.5} fill="#b5763a" />
          <Circle cx={13} cy={34} r={3} fill={h.skin} />
          <Circle cx={51} cy={34} r={3} fill={h.skin} />
          <Circle cx={32} cy={33} r={19} fill="#b5763a" />
        </G>
      )}
      {h.face === 'monkey' ? (
        <Path d="M32 52 Q17 50 17 37 Q17 27 24 26 Q29 25.5 32 29 Q35 25.5 40 26 Q47 27 47 37 Q47 50 32 52 Z" fill={h.skin} />
      ) : (
        <Circle cx={32} cy={33} r={18} fill={h.skin} />
      )}
      {[24, 40].map(eye)}
      <Path d={brow ? 'M19 26 L28 28.5 M45 26 L36 28.5' : 'M20 27 Q24 25 28 26.5 M44 27 Q40 25 36 26.5'} stroke={BLACK} strokeWidth={brow ? 2.4 : 1.6} strokeLinecap="round" fill="none" />
      <G opacity={0.5}>
        <Ellipse cx={19} cy={38} rx={3} ry={1.9} fill="#ff8f8f" />
        <Ellipse cx={45} cy={38} rx={3} ry={1.9} fill="#ff8f8f" />
      </G>
      {h.beard === 'none' && !h.face && <Path d="M28.5 41 Q32 44 35.5 41" stroke={BLACK} strokeWidth={1.6} fill="none" strokeLinecap="round" />}
      {h.face === 'monkey' && <Path d="M27 42 Q32 46 37 42" stroke={BLACK} strokeWidth={1.6} fill="none" strokeLinecap="round" />}
      {h.face === 'pig' && (
        <G>
          <Ellipse cx={32} cy={41} rx={7.5} ry={5.2} fill="#e98d9c" stroke="#c96a7a" strokeWidth={0.8} />
          <Ellipse cx={29.2} cy={41} rx={1.4} ry={2} fill="#8a3a4a" />
          <Ellipse cx={34.8} cy={41} rx={1.4} ry={2} fill="#8a3a4a" />
          <Path d="M27 48 Q32 50.5 37 48" stroke={BLACK} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </G>
      )}
      {h.face === 'dragon' && (
        <G>
          <Path d="M22 39 Q22 49 32 50 Q42 49 42 39 Q32 36 22 39 Z" fill="#e3e9ee" stroke="#b8c4cc" strokeWidth={0.8} />
          <Circle cx={28.5} cy={42} r={1} fill="#5a6a78" />
          <Circle cx={35.5} cy={42} r={1} fill="#5a6a78" />
          <Path d="M23 44 Q14 44 9 50 M41 44 Q50 44 55 50" stroke="#d4a537" strokeWidth={1.2} fill="none" strokeLinecap="round" />
          <Path d="M28 46.5 Q32 48 36 46.5" stroke="#5a6a78" strokeWidth={1.1} fill="none" strokeLinecap="round" />
        </G>
      )}
      {h.face === 'bull' && (
        <G>
          <Ellipse cx={32} cy={43} rx={9} ry={6} fill="#c99a72" />
          <Ellipse cx={28.5} cy={42.5} rx={1.4} ry={1.9} fill="#3a241a" />
          <Ellipse cx={35.5} cy={42.5} rx={1.4} ry={1.9} fill="#3a241a" />
          <Circle cx={32} cy={47.5} r={3} fill="none" stroke="#d4a537" strokeWidth={1.4} />
        </G>
      )}
      {h.face === 'tiger' && (
        <G>
          <Path d="M15 28 L21 30 M14 34 L20 34.5 M49 28 L43 30 M50 34 L44 34.5 M29 17 L30 22 M35 17 L34 22 M32 16 L32 21" stroke="#3a2a1a" strokeWidth={1.6} strokeLinecap="round" />
          <Ellipse cx={32} cy={43} rx={8} ry={5.5} fill="#fbfaf6" />
          <Path d="M29.5 39.5 L34.5 39.5 L32 42.5 Z" fill="#d9707a" />
          <Path d="M27.5 45 Q32 47.5 36.5 45" stroke={BLACK} strokeWidth={1.3} fill="none" strokeLinecap="round" />
          <Path d="M24 42 L17 41 M24 44 L17 45.5 M40 42 L47 41 M40 44 L47 45.5" stroke="#8a7a6a" strokeWidth={0.7} />
        </G>
      )}
      {h.face === 'bird' && (
        <G>
          <Path d="M27 39 Q32 37 37 39 L32 48 Z" fill="#f2a93b" stroke="#b8752a" strokeWidth={0.8} />
          <Path d="M28 41.5 L36 41.5" stroke="#b8752a" strokeWidth={0.7} />
        </G>
      )}
      {h.face === 'tortoise' && (
        <G>
          <Ellipse cx={32} cy={43} rx={7} ry={4.5} fill="#b9cdb6" />
          <Circle cx={29.5} cy={41.5} r={0.9} fill="#3a4a3a" />
          <Circle cx={34.5} cy={41.5} r={0.9} fill="#3a4a3a" />
          <Path d="M28 45.5 Q32 47.5 36 45.5" stroke={BLACK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
          {([[22, 22], [42, 22], [32, 18]] as const).map(([x, y]) => <Path key={x} d={`M${x - 3} ${y} l3 -2 l3 2 l0 3 l-3 2 l-3 -2 Z`} fill="none" stroke="#6b8a68" strokeWidth={0.7} />)}
        </G>
      )}
      {h.face === 'qilin' && (
        <G>
          <Ellipse cx={32} cy={43} rx={8.5} ry={5.5} fill="#f6e4c0" stroke="#c9a86a" strokeWidth={0.6} />
          <Ellipse cx={29} cy={42} rx={1.2} ry={1.6} fill="#6b4a2b" />
          <Ellipse cx={35} cy={42} rx={1.2} ry={1.6} fill="#6b4a2b" />
          <Path d="M27.5 46 Q32 48.5 36.5 46" stroke={BLACK} strokeWidth={1.3} fill="none" strokeLinecap="round" />
          {([[17, 33], [47, 33], [20, 40], [44, 40]] as const).map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={1.6} fill="none" stroke="#5a9a6a" strokeWidth={0.7} />)}
        </G>
      )}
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
    case 'redBristly':
      return (
        <G>
          <Path d="M15 34 L18 40 L16 42 L21 45 L20 49 L25 48 L27 52 L31 49 L33 53 L36 49 L40 52 L42 47 L46 48 L45 44 L49 42 L47 39 L50 34 Q44 43 32 43 Q20 43 15 34 Z" fill={h.beard === 'redBristly' ? '#b8352f' : BLACK} />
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
    case 'stubble':
      return (
        <G fill="#6b5a4a" opacity={0.45}>
          {([[24, 42], [28, 44], [32, 45], [36, 44], [40, 42], [26, 46], [30, 47.5], [34, 47.5], [38, 46]] as const).map(([x, y]) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={0.9} />)}
        </G>
      );
    case 'mask':
      // Di Qing's bronze war mask, pushed up off his face onto his brow.
      return (
        <G>
          <Path d="M17 25 Q32 17 47 25 L46 29 Q32 23 18 29 Z" fill="#b08d57" stroke="#6f5a1a" strokeWidth={0.6} />
          <Path d="M22 26 L27 25 M37 25 L42 26" stroke="#4a3a1a" strokeWidth={1.4} strokeLinecap="round" />
        </G>
      );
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
    case 'beret':
      return (
        <G>
          <Path d="M14 30 Q14 16 32 15 Q50 16 50 30 Q45 22 32 22 Q19 22 14 30 Z" fill="#3a2a1f" />
          <Path d="M13 22 Q14 9 33 9 Q52 10 54 19 Q44 15 30 19 Q20 21 13 22 Z" fill={c} />
          <Rect x={18} y={17} width={7} height={6} rx={1} fill="#d4a537" transform="rotate(-10 21 20)" />
        </G>
      );
    case 'ghillie':
      return (
        <G>
          <Path d="M11 34 Q9 9 32 8 Q55 9 53 34 Q49 20 32 19 Q15 20 11 34 Z" fill={c} />
          {([[14, 14], [22, 8], [32, 5], [42, 8], [50, 14], [10, 24], [54, 24]] as const).map(([x, y], i) => (
            <Path key={i} d={`M${x} ${y + 4} Q${x - 4} ${y - 3} ${x + 1} ${y - 4} Q${x + 3} ${y} ${x} ${y + 4} Z`} fill={i % 2 ? '#7a8f3a' : '#3d5222'} />
          ))}
          <Rect x={17} y={22} width={30} height={4} rx={2} fill="#2f421b" opacity={0.7} />
        </G>
      );
    case 'combat':
    case 'headset':
    case 'medic':
      return (
        <G>
          <Path d="M11 31 Q10 9 32 8 Q54 9 53 31 L48 31 Q47 19 32 19 Q17 19 16 31 Z" fill={c} stroke={h.hat === 'medic' ? '#b9bdb2' : '#3d4022'} strokeWidth={0.8} />
          <Path d="M12 24 Q32 19 52 24" stroke="#000" strokeOpacity={0.18} strokeWidth={2} fill="none" />
          {h.hat === 'combat' && (
            <G>
              <Rect x={19} y={14} width={26} height={5} rx={2.5} fill="#2b2b2b" />
              <Ellipse cx={26} cy={16.5} rx={4.2} ry={3.2} fill="#7fc4e6" stroke="#2b2b2b" strokeWidth={1.2} />
              <Ellipse cx={38} cy={16.5} rx={4.2} ry={3.2} fill="#7fc4e6" stroke="#2b2b2b" strokeWidth={1.2} />
            </G>
          )}
          {h.hat === 'medic' && (
            <G>
              <Rect x={28.5} y={9.5} width={7} height={7} rx={1} fill="#fff" />
              <Rect x={30.7} y={10.3} width={2.6} height={5.4} fill="#d62f3a" />
              <Rect x={29.3} y={11.7} width={5.4} height={2.6} fill="#d62f3a" />
            </G>
          )}
          {h.hat === 'headset' && (
            <G>
              <Path d="M12 30 Q10 12 32 11 Q54 12 52 30" stroke="#2b2b2b" strokeWidth={2.4} fill="none" />
              <Rect x={8} y={27} width={7} height={11} rx={3} fill="#2b2b2b" />
              <Rect x={49} y={27} width={7} height={11} rx={3} fill="#2b2b2b" />
              <Path d="M11 37 Q14 45 24 44" stroke="#2b2b2b" strokeWidth={1.6} fill="none" strokeLinecap="round" />
              <Circle cx={25} cy={44} r={2} fill="#2b2b2b" />
              <Line x1={51} y1={10} x2={56} y2={-2} stroke="#2b2b2b" strokeWidth={1.2} />
            </G>
          )}
        </G>
      );
    case 'bald':
      // A monk's shaved head with the six ordination dots.
      return (
        <G>
          <Path d="M14 30 Q14 12 32 12 Q50 12 50 30 Q46 22 32 21 Q18 22 14 30 Z" fill={c} />
          <Path d="M18 18 Q32 10 46 18" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} fill="none" strokeLinecap="round" />
          {[26, 32, 38].map((x) => <Circle key={x} cx={x} cy={16} r={1.1} fill="#7a4a2a" />)}
          {[29, 35].map((x) => <Circle key={x} cx={x} cy={19.5} r={1.1} fill="#7a4a2a" />)}
        </G>
      );
    case 'bun':
      return (
        <G>
          <Path d="M13 33 Q11 12 32 12 Q53 12 51 33 Q47 21 32 20 Q17 21 13 33 Z" fill={c} />
          <Circle cx={32} cy={8} r={8} fill={c} />
          <Line x1={20} y1={4} x2={45} y2={10} stroke="#d4a537" strokeWidth={1.6} strokeLinecap="round" />
          <Circle cx={45} cy={10} r={2} fill="#d4a537" />
          <G>
            {[0, 72, 144, 216, 288].map((a) => (
              <Ellipse key={a} cx={19} cy={14} rx={1.8} ry={3} fill={h.robe === '#c8443a' ? '#f2c14e' : '#f29bb2'} transform={`rotate(${a} 19 17)`} />
            ))}
            <Circle cx={19} cy={17} r={1.4} fill="#f2c14e" />
          </G>
        </G>
      );
    case 'goldcrown':
      // A small gold crown on a topknot, a red pompom, and a band across the brow.
      return (
        <G>
          <Path d="M14 31 Q13 13 32 13 Q51 13 50 31 Q46 21 32 21 Q18 21 14 31 Z" fill={BLACK} />
          <Rect x={14} y={21} width={36} height={3.4} rx={1.7} fill="#c8443a" />
          <Circle cx={32} cy={22.7} r={2.1} fill="#e8f0f4" stroke="#d4a537" strokeWidth={0.6} />
          <Path d="M23 14 L24 4 L28 9 L32 2 L36 9 L40 4 L41 14 Z" fill={c} stroke="#8a6d1a" strokeWidth={0.8} />
          <Circle cx={32} cy={2} r={2.6} fill={h.flower ?? '#d62f3a'} />
          <Circle cx={32} cy={10} r={1.5} fill="#2e9e6a" />
        </G>
      );
    case 'updo':
    case 'phoenix':
      // Hair pinned up in two loops, with a dangling hairpin and a flower; Xifeng wears a gold phoenix.
      return (
        <G>
          <Path d="M13 34 Q11 12 32 12 Q53 12 51 34 Q47 21 32 20 Q17 21 13 34 Z" fill={c} />
          <Ellipse cx={22} cy={8} rx={8} ry={6} fill={c} transform="rotate(-20 22 8)" />
          <Ellipse cx={42} cy={8} rx={8} ry={6} fill={c} transform="rotate(20 42 8)" />
          {h.hat === 'phoenix' ? (
            <G>
              <Path d="M24 6 Q32 -6 42 2 Q36 1 34 6 Q40 6 46 10 Q36 11 32 8 Q28 10 24 6 Z" fill="#d4a537" stroke="#8a6d1a" strokeWidth={0.6} />
              <Circle cx={39} cy={2.5} r={1} fill="#d62f3a" />
            </G>
          ) : (
            <G>
              {[0, 72, 144, 216, 288].map((a) => (
                <Ellipse key={a} cx={44} cy={14} rx={1.8} ry={3} fill={h.flower ?? '#f29bb2'} transform={`rotate(${a} 44 17)`} />
              ))}
              <Circle cx={44} cy={17} r={1.4} fill="#f2c14e" />
            </G>
          )}
          <Line x1={14} y1={10} x2={26} y2={14} stroke="#d4a537" strokeWidth={1.4} strokeLinecap="round" />
          <Line x1={15} y1={11} x2={13} y2={22} stroke="#d4a537" strokeWidth={0.6} />
          <Circle cx={13} cy={23} r={1.4} fill={h.hat === 'phoenix' ? '#d62f3a' : (h.flower ?? '#f29bb2')} />
        </G>
      );
    case 'kerchief':
      // Grandma Liu: grey hair under a blue headscarf, knotted on top.
      return (
        <G>
          <Path d="M14 31 Q13 16 32 16 Q51 16 50 31 Q46 23 32 23 Q18 23 14 31 Z" fill="#c9c4bc" />
          <Path d="M12 26 Q12 8 32 8 Q52 8 52 26 Q44 19 32 19 Q20 19 12 26 Z" fill={c} />
          <Path d="M28 9 Q24 2 29 2 Q32 5 32 8 Q32 5 35 2 Q40 2 36 9 Z" fill={c} stroke="#2e4a66" strokeWidth={0.6} />
          {[20, 28, 36, 44].map((x) => <Circle key={x} cx={x} cy={14} r={1} fill="#fff" opacity={0.6} />)}
        </G>
      );
    case 'vairocana':
      // The pilgrim's five-panel crown over a shaved head.
      return (
        <G>
          <Path d="M14 30 Q14 13 32 13 Q50 13 50 30 Q46 22 32 21 Q18 22 14 30 Z" fill={h.skin} />
          {[-2, -1, 0, 1, 2].map((i) => (
            <G key={i} transform={`rotate(${i * 18} 32 26)`}>
              <Path d="M28 18 L28 8 Q32 3 36 8 L36 18 Z" fill={c} stroke="#8a6d1a" strokeWidth={0.7} />
              <Circle cx={32} cy={11} r={1.6} fill={i === 0 ? '#d62f3a' : '#2e7d9e'} />
            </G>
          ))}
          <Rect x={16} y={17} width={32} height={3.2} rx={1.6} fill={c} stroke="#8a6d1a" strokeWidth={0.6} />
          <Path d="M16 19 Q9 24 10 34 M48 19 Q55 24 54 34" stroke="#d62f3a" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'circlet':
      // The monkey's furry crown and the golden headband.
      return (
        <G>
          <Path d="M14 28 Q14 11 32 11 Q50 11 50 28 Q44 19 32 19 Q20 19 14 28 Z" fill="#9a5f2c" />
          <Path d="M15 24 Q32 15 49 24 L49 27.5 Q32 18.5 15 27.5 Z" fill={c} stroke="#8a6d1a" strokeWidth={0.6} />
          <Circle cx={32} cy={20.5} r={2} fill={c} stroke="#8a6d1a" strokeWidth={0.6} />
          <Path d="M28 11 Q30 5 32 10 Q34 5 36 11" stroke="#9a5f2c" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'pigears':
      return (
        <G>
          <Path d="M17 20 Q2 14 5 34 Q12 30 19 27 Z" fill={c} stroke="#c96a7a" strokeWidth={0.8} />
          <Path d="M47 20 Q62 14 59 34 Q52 30 45 27 Z" fill={c} stroke="#c96a7a" strokeWidth={0.8} />
          <Path d="M20 21 Q20 9 32 9 Q44 9 44 21 Q38 17 32 17 Q26 17 20 21 Z" fill={BLACK} />
          <Rect x={20} y={18} width={24} height={3.4} rx={1.7} fill="#d4a537" />
        </G>
      );
    case 'dragonhorns':
      return (
        <G>
          <Path d="M22 16 Q16 6 18 -2 M19 7 Q13 5 11 0 M42 16 Q48 6 46 -2 M45 7 Q51 5 53 0" stroke={c} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <Path d="M16 27 Q14 12 32 13 Q50 12 48 27 Q44 19 32 19 Q20 19 16 27 Z" fill="#7fb7d9" />
          <Path d="M24 14 Q26 8 29 13 Q31 7 33 13 Q35 7 37 13 Q40 8 40 14" stroke="#5a9ac4" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'veil':
      // A white hood and veil with a jewel at the brow.
      return (
        <G>
          <Path d="M10 46 Q8 9 32 8 Q56 9 54 46 Q51 40 49 30 Q46 19 32 19 Q18 19 15 30 Q13 40 10 46 Z" fill={c} stroke="#d9d4c4" strokeWidth={0.8} />
          <Path d="M18 21 Q32 14 46 21" stroke="#d4a537" strokeWidth={1.4} fill="none" />
          <Circle cx={32} cy={17} r={2.4} fill="#2e9e6a" stroke="#d4a537" strokeWidth={0.8} />
        </G>
      );
    case 'tufts':
      // A boy's two little topknots.
      return (
        <G>
          <Path d="M16 27 Q15 14 32 14 Q49 14 48 27 Q44 20 32 20 Q20 20 16 27 Z" fill={c} opacity={0.85} />
          <Circle cx={20} cy={11} r={5.5} fill={c} />
          <Circle cx={44} cy={11} r={5.5} fill={c} />
          <Rect x={16.5} y={14} width={7} height={2.4} rx={1.2} fill="#d62f3a" />
          <Rect x={40.5} y={14} width={7} height={2.4} rx={1.2} fill="#d62f3a" />
        </G>
      );
    case 'bullhorns':
      return (
        <G>
          <Path d="M17 22 Q4 20 3 6 Q10 14 20 16 Z" fill={c} stroke="#a89a78" strokeWidth={0.8} />
          <Path d="M47 22 Q60 20 61 6 Q54 14 44 16 Z" fill={c} stroke="#a89a78" strokeWidth={0.8} />
          <Path d="M15 29 Q14 13 32 13 Q50 13 49 29 Q44 20 32 20 Q20 20 15 29 Z" fill={BLACK} />
        </G>
      );
    case 'goldhorn':
      return (
        <G>
          <Path d="M13 31 L12 20 L17 22 L18 13 L24 17 L32 10 L40 17 L46 13 L47 22 L52 20 L51 31 Q46 20 32 20 Q18 20 13 31 Z" fill="#3b2a4a" />
          <Path d="M28 14 Q32 -6 36 14 Z" fill={c} stroke="#8a6d1a" strokeWidth={0.8} />
          <Rect x={15} y={19} width={34} height={3.4} rx={1.7} fill={c} />
        </G>
      );
    case 'tigerears':
      return (
        <G>
          <Path d="M14 22 Q10 8 22 13 Z" fill={c} stroke="#3a2a1a" strokeWidth={0.8} />
          <Path d="M50 22 Q54 8 42 13 Z" fill={c} stroke="#3a2a1a" strokeWidth={0.8} />
          <Path d="M15.5 19 Q13.5 12 20 14 Z M48.5 19 Q50.5 12 44 14 Z" fill="#f2b8b8" />
          <Path d="M22 15 Q32 9 42 15" stroke="#3a2a1a" strokeWidth={0.6} fill="none" />
          <SvgText x={32} y={22} fontSize={6.5} fontWeight="900" fill="#3a2a1a" textAnchor="middle">王</SvgText>
        </G>
      );
    case 'crest':
      // A crest of long tail feathers.
      return (
        <G>
          <Path d="M16 27 Q15 13 32 13 Q49 13 48 27 Q44 19 32 19 Q20 19 16 27 Z" fill={c} />
          <Path d="M30 14 Q22 0 26 -4 Q30 4 32 13 Q34 4 38 -4 Q42 0 34 14 Z" fill={h.plume ?? c} stroke={c} strokeWidth={0.8} />
          <Circle cx={26} cy={-3} r={2} fill={c} />
          <Circle cx={38} cy={-3} r={2} fill={c} />
          <Circle cx={32} cy={4} r={2.4} fill={c} stroke={h.plume} strokeWidth={0.8} />
        </G>
      );
    case 'shell':
      // A tortoise shell worn as a helmet.
      return (
        <G>
          <Path d="M11 28 Q11 8 32 8 Q53 8 53 28 Q46 20 32 20 Q18 20 11 28 Z" fill={c} stroke="#7fa79a" strokeWidth={1} />
          <Path d="M27 10 L37 10 L40 16 L32 20 L24 16 Z M17 18 L24 16 M47 18 L40 16 M32 20 L32 20" stroke="#7fa79a" strokeWidth={0.9} fill="none" />
        </G>
      );
    case 'qilinhorn':
      return (
        <G>
          <Path d="M16 27 Q15 13 32 13 Q49 13 48 27 Q44 19 32 19 Q20 19 16 27 Z" fill={h.plume ?? c} />
          <Path d="M17 22 Q12 26 13 33 M47 22 Q52 26 51 33" stroke={h.plume ?? c} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M30 14 Q31 2 34 0 Q34 6 34 14 Z" fill={c} stroke="#8a6d1a" strokeWidth={0.6} />
          {[16, 22, 42, 48].map((x) => <Path key={x} d={`M${x} 17 q2 -5 4 0`} stroke="#fbfaf6" strokeWidth={0.8} fill="none" opacity={0.7} />)}
        </G>
      );
    case 'foxears':
      // Black hair in a bun, with a fox spirit's ears peeking out.
      return (
        <G>
          <Path d="M14 18 Q12 4 22 12 Z" fill={c} stroke="#8a5a2a" strokeWidth={0.8} />
          <Path d="M50 18 Q52 4 42 12 Z" fill={c} stroke="#8a5a2a" strokeWidth={0.8} />
          <Path d="M15.5 15.5 Q15 8.5 20 12.5 Z M48.5 15.5 Q49 8.5 44 12.5 Z" fill="#f2b8b8" />
          <Path d="M14 31 Q12 13 32 13 Q52 13 50 31 Q45 21 32 21 Q19 21 14 31 Z" fill={BLACK} />
          {h.flower && <Circle cx={45} cy={18} r={2.6} fill={h.flower} />}
        </G>
      );
    case 'futou':
      // A Tang official's black cap with long wings.
      return (
        <G>
          <Path d="M17 26 Q17 12 32 12 Q47 12 47 26 Z" fill={c} />
          <Rect x={23} y={6} width={18} height={10} rx={5} fill={c} />
          <Path d="M17 22 L1 18 L1 21 L17 25 Z M47 22 L63 18 L63 21 L47 25 Z" fill={c} />
          <Rect x={17} y={22} width={30} height={2.6} fill="#d4a537" opacity={0.8} />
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
      {h.modern ? (
        <G>
          {([[20, 10, 5], [42, 8, 4], [27, 26, 4], [44, 22, 5], [12, 18, 3], [53, 15, 3]] as const).map(([x, y, r]) => (
            <Ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.6} fill={h.trim} opacity={0.55} />
          ))}
          <Path d="M20 8 Q32 13 44 8 L44 23 L20 23 Z" fill={h.trim} opacity={0.9} />
          <Rect x={22} y={14} width={8} height={7} rx={1} fill={h.robe} stroke={h.trim} strokeWidth={0.8} />
          <Rect x={34} y={14} width={8} height={7} rx={1} fill={h.robe} stroke={h.trim} strokeWidth={0.8} />
          <Path d="M26 5 L32 11 L38 5" stroke="#d8d2b8" strokeWidth={1.4} fill="none" />
          {h.weapon === 'medkit' && <Rect x={10} y={13} width={6} height={6} rx={1} fill="#fff" transform="rotate(24 13 16)" />}
          {h.weapon === 'medkit' && <Path d="M13 14 L13 18 M11 16 L15 16" stroke="#d62f3a" strokeWidth={1.4} transform="rotate(24 13 16)" />}
        </G>
      ) : h.armor ? (
        <G>
          {[11, 16, 21].map((y) => <Path key={y} d={`M18 ${y} Q32 ${y + 4} 46 ${y}`} stroke={h.trim} strokeWidth={1.2} fill="none" opacity={0.8} />)}
          <Circle cx={32} cy={13} r={3.6} fill={h.trim} stroke="#6f5a1a" strokeWidth={0.6} />
          <Path d="M10 9 Q14 3 20 6 M54 9 Q50 3 44 6" stroke={h.trim} strokeWidth={3} fill="none" strokeLinecap="round" />
        </G>
      ) : (
        <Path d="M24 5 L32 18 L40 5" stroke={h.trim} strokeWidth={2.6} fill="none" strokeLinejoin="round" />
      )}
      <Rect x={16} y={24} width={32} height={3.6} rx={1.5} fill={h.modern ? '#2b2b2b' : h.trim} />
      {h.beard === 'long' && <Path d="M27 0 Q32 14 37 0 Z" fill={BLACK} />}
      {h.beard === 'whiteLong' && <Path d="M27 0 Q32 12 37 0 Z" fill="#f4f4f4" />}
      {(h.hat === 'bald' || h.beads) && (
        <G>
          {Array.from({ length: 11 }, (_, i) => {
            const a = Math.PI * (0.1 + (0.8 * i) / 10);
            return <Circle key={i} cx={32 - 13 * Math.cos(a)} cy={3 + 11 * Math.sin(a)} r={1.7} fill="#6b3a1a" />;
          })}
        </G>
      )}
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
    case 'crutch':
      return (
        <G>
          <Path d="M52 36 Q49 18 51 4" stroke="#3a3a3a" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <Path d="M45 5 Q51 1 57 5" stroke="#3a3a3a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <Circle cx={56} cy={14} r={3.4} fill="#d4a537" stroke="#8a6d1a" strokeWidth={0.6} />
          <Circle cx={56} cy={9.5} r={2.3} fill="#d4a537" stroke="#8a6d1a" strokeWidth={0.6} />
        </G>
      );
    case 'fishdrum':
      return (
        <G>
          <Path d="M50 34 L54 6" stroke="#b9a07a" strokeWidth={4} strokeLinecap="round" />
          <Ellipse cx={54} cy={6} rx={2.6} ry={1.2} fill="#8a6d4a" />
          <Line x1={44} y1={22} x2={58} y2={14} stroke="#6b4a2b" strokeWidth={1.2} />
        </G>
      );
    case 'pipa':
      return (
        <G>
          <Path d="M44 30 Q36 22 44 14 Q52 10 56 18 Q58 26 50 31 Z" fill="#c98a3a" stroke="#7a4a1a" strokeWidth={0.8} />
          <Line x1={52} y1={14} x2={60} y2={0} stroke="#7a4a1a" strokeWidth={2} strokeLinecap="round" />
          <Path d="M45 25 L55 15 M46 27 L56 17" stroke="#f2e6c4" strokeWidth={0.4} />
          <Circle cx={48} cy={23} r={2} fill="#5a3a1a" />
        </G>
      );
    case 'qin':
      return (
        <G>
          <Rect x={2} y={20} width={60} height={8} rx={3} fill="#5a3a1a" stroke="#2b1a0a" strokeWidth={0.6} />
          {[22, 23.5, 25, 26.5].map((y) => <Line key={y} x1={6} y1={y} x2={58} y2={y} stroke="#f2e6c4" strokeWidth={0.35} />)}
        </G>
      );
    case 'ribbon':
      return (
        <G>
          <Path d="M50 24 Q60 10 50 2 Q38 -4 30 6 Q24 14 12 8 Q4 4 6 -2" stroke="#7fb7e0" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <Path d="M50 24 Q58 12 52 4" stroke="#f29bb2" strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'snake':
      return (
        <G>
          <Path d="M8 34 Q2 20 12 14 Q22 8 14 2 Q10 -1 14 -4" stroke="#3d6a4a" strokeWidth={3.2} fill="none" strokeLinecap="round" />
          <Circle cx={14} cy={-4} r={3} fill="#3d6a4a" />
          <Circle cx={15} cy={-5} r={0.8} fill="#f2c14e" />
          <Path d="M17 -4 L20 -3 M17 -4 L20 -5" stroke="#d62f3a" strokeWidth={0.6} />
        </G>
      );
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
    case 'ringstaff':
      return (
        <G>
          <Line x1={58} y1={36} x2={58} y2={4} stroke="#d4a537" strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M58 4 Q51 2 53 -4 Q58 -9 63 -4 Q65 2 58 4 Z" fill="none" stroke="#d4a537" strokeWidth={1.6} />
          {([[53, -2], [63, -2], [55, 2.5], [61, 2.5]] as const).map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={1.6} fill="none" stroke="#d4a537" strokeWidth={0.9} />)}
        </G>
      );
    case 'goldstaff':
      return (
        <G transform="rotate(16 56 18)">
          <Rect x={54.6} y={-4} width={3} height={42} rx={1.5} fill="#b8352f" />
          <Rect x={54} y={-5} width={4.2} height={6} rx={1} fill="#d4a537" />
          <Rect x={54} y={33} width={4.2} height={6} rx={1} fill="#d4a537" />
        </G>
      );
    case 'rake':
      return (
        <G>
          <Pole x={58} />
          <Rect x={50} y={0} width={14} height={4} rx={1} fill="#9aa3ab" stroke="#6a737b" strokeWidth={0.6} />
          {[51, 53, 55, 57, 59, 61, 63].map((x) => <Line key={x} x1={x} y1={4} x2={x} y2={9} stroke="#9aa3ab" strokeWidth={1.1} strokeLinecap="round" />)}
        </G>
      );
    case 'firespear':
      return (
        <G>
          <Pole x={58} />
          <Path d="M58 10 L60 3 L58 -2 L56 3 Z" fill="#cfd6dc" stroke="#7a8591" strokeWidth={0.5} />
          <Path d="M58 2 Q50 -2 55 -10 Q56 -4 58 -6 Q60 -12 64 -6 Q66 0 58 2 Z" fill="#f28c28" opacity={0.85} />
          <Path d="M58 0 Q55 -3 57 -7 Q59 -4 61 -6 Q62 -2 58 0 Z" fill="#f2d14e" />
        </G>
      );
    case 'hoe':
      return (
        <G>
          <Line x1={58} y1={36} x2={58} y2={2} stroke="#8a5a2b" strokeWidth={1.8} strokeLinecap="round" />
          <Path d="M58 2 L64 4 L63 9 L58 6 Z" fill="#cfd6dc" stroke="#7a8591" strokeWidth={0.5} />
          <Path d="M54 14 Q58 10 62 14 L61 22 L55 22 Z" fill="#c9a26a" stroke="#8a6d3a" strokeWidth={0.5} />
          {([[56, 13], [59, 12], [61, 14]] as const).map(([x, y]) => <Circle key={x} cx={x} cy={y} r={1.4} fill="#f29bb2" />)}
        </G>
      );
    case 'kite':
      return (
        <G>
          <Path d="M1 6 L8 0 L14 7 L7 14 Z" fill="#f2c14e" stroke="#b8352f" strokeWidth={0.8} />
          <Path d="M1 6 L14 7 M8 0 L7 14" stroke="#b8352f" strokeWidth={0.5} />
          <Path d="M7 14 Q5 19 8 23 Q5 27 7 31" stroke="#b8352f" strokeWidth={0.8} fill="none" />
          <Path d="M12 9 Q17 15 16 24" stroke="#ccc" strokeWidth={0.6} fill="none" />
        </G>
      );
    case 'monkspade':
      return (
        <G>
          <Line x1={58} y1={36} x2={58} y2={2} stroke="#9aa3ab" strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M53 2 Q58 -4 63 2 Q58 0 53 2 Z" fill="#cfd6dc" stroke="#7a8591" strokeWidth={0.6} />
          <Path d="M55 36 Q58 30 61 36 Z" fill="#cfd6dc" />
        </G>
      );
    case 'rifle':
      return (
        <G transform="rotate(14 56 18)">
          <Rect x={54.5} y={-2} width={3} height={36} rx={1} fill="#2b2b2b" />
          <Rect x={52.5} y={6} width={7} height={4} rx={1.5} fill="#1a1a1a" />
          <Circle cx={56} cy={6} r={2.2} fill="#7fc4e6" stroke="#1a1a1a" strokeWidth={0.8} />
          <Rect x={54} y={24} width={4} height={10} rx={1} fill="#6b4a2b" />
        </G>
      );
    case 'radio':
      return (
        <G>
          <Rect x={46} y={6} width={14} height={18} rx={2} fill="#4a5230" stroke="#2b2f1a" strokeWidth={0.8} />
          <Circle cx={50} cy={11} r={1.6} fill="#d4a537" />
          <Rect x={52.5} y={9.5} width={5} height={3} rx={0.6} fill="#7fe07a" />
          <Line x1={57} y1={6} x2={62} y2={-10} stroke="#2b2b2b" strokeWidth={1.2} />
          <Circle cx={62} cy={-10} r={1} fill="#d62f3a" />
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
    case 'binoculars':
      return (
        <G>
          <Rect x={23} y={13} width={8} height={10} rx={2.4} fill="#2b2b2b" />
          <Rect x={33} y={13} width={8} height={10} rx={2.4} fill="#2b2b2b" />
          <Rect x={30} y={15} width={4} height={4} fill="#444" />
          <Circle cx={27} cy={14.5} r={2.6} fill="#7fc4e6" />
          <Circle cx={37} cy={14.5} r={2.6} fill="#7fc4e6" />
        </G>
      );
    case 'wrench':
      return (
        <G>
          <G transform="rotate(-40 48 20)">
            <Rect x={46.5} y={14} width={3.6} height={17} rx={1.4} fill="#9aa3ab" />
            <Path d="M44 14 Q44 7 48.3 7 Q52.6 7 52.6 14 L50.4 14 L50.4 10 L46.2 10 L46.2 14 Z" fill="#9aa3ab" />
          </G>
          <G transform="translate(6 18) rotate(-20)">
            <Line x1={0} y1={0} x2={12} y2={0} stroke="#6b4a2b" strokeWidth={2.2} />
            <Path d="M2 -6 Q-2 0 2 6" stroke="#6b4a2b" strokeWidth={1.6} fill="none" />
            <Line x1={2} y1={-6} x2={2} y2={6} stroke="#ddd" strokeWidth={0.5} />
          </G>
        </G>
      );
    case 'medkit':
      return (
        <G>
          <Rect x={40} y={16} width={14} height={11} rx={2} fill="#fff" stroke="#c9c4b8" strokeWidth={0.8} />
          <Rect x={45.6} y={17.8} width={2.8} height={7.4} fill="#d62f3a" />
          <Rect x={43.3} y={20.1} width={7.4} height={2.8} fill="#d62f3a" />
          <Path d="M44 16 Q47 12 50 16" stroke="#9a9a9a" strokeWidth={1.2} fill="none" />
        </G>
      );
    case 'brush':
      return (
        <G>
          <Rect x={6} y={16} width={14} height={11} rx={1} fill="#f5efe0" stroke="#b9ad8c" strokeWidth={0.6} />
          <Path d="M9 19 L9 25 M12 19 L12 24 M15 19 L15 25" stroke="#333" strokeWidth={0.9} strokeLinecap="round" />
          <Line x1={44} y1={26} x2={54} y2={10} stroke="#6b4a2b" strokeWidth={1.8} strokeLinecap="round" />
          <Path d="M54 10 L57 5 L55 10 Z" fill="#222" />
        </G>
      );
    case 'axes':
      return (
        <G>
          {([[44, 26, 56, 8, 1], [20, 26, 8, 8, -1]] as const).map(([x1, y1, x2, y2, d]) => (
            <G key={x1}>
              <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#6b4a2b" strokeWidth={2.2} strokeLinecap="round" />
              <Path d={`M${x2} ${y2} Q${x2! + 8 * d!} ${y2! - 2} ${x2! + 7 * d!} ${y2! + 7} Q${x2! + 3 * d!} ${y2! + 4} ${x2! - 1 * d!} ${y2! + 5} Z`} fill="#cfd6dc" stroke="#7a8591" strokeWidth={0.6} />
            </G>
          ))}
        </G>
      );
    case 'drumsticks':
      return (
        <G>
          <Line x1={42} y1={24} x2={56} y2={8} stroke="#8a5a2b" strokeWidth={1.8} strokeLinecap="round" />
          <Line x1={22} y1={24} x2={8} y2={8} stroke="#8a5a2b" strokeWidth={1.8} strokeLinecap="round" />
          <Circle cx={56} cy={8} r={2.4} fill="#d62f3a" />
          <Circle cx={8} cy={8} r={2.4} fill="#d62f3a" />
        </G>
      );
    case 'jade':
      return (
        <G>
          <Path d="M26 5 Q32 14 38 5" stroke="#d62f3a" strokeWidth={0.9} fill="none" />
          <Ellipse cx={32} cy={15} rx={3.6} ry={4.6} fill="#5fc18a" stroke="#2e7d4f" strokeWidth={0.8} />
          <Ellipse cx={31} cy={13.5} rx={1} ry={1.6} fill="#fff" opacity={0.6} />
          <Path d="M30.5 19.5 L29 24 M33.5 19.5 L35 24" stroke="#d62f3a" strokeWidth={0.9} />
        </G>
      );
    case 'roundfan':
      return (
        <G>
          <Line x1={47} y1={30} x2={47} y2={20} stroke="#8a6d1a" strokeWidth={1.6} />
          <Circle cx={47} cy={13} r={8} fill="#fbf6ea" stroke="#c9a227" strokeWidth={1} />
          <Path d="M44 12 Q46 9 47 12 Q48 9 50 12 Q48 14 47 13 Q46 14 44 12 Z" fill="#7fa7c9" />
        </G>
      );
    case 'abacus':
      return (
        <G>
          <Rect x={39} y={13} width={17} height={12} rx={1} fill="none" stroke="#6b3a1a" strokeWidth={1.6} />
          <Line x1={39} y1={17} x2={56} y2={17} stroke="#6b3a1a" strokeWidth={1} />
          {[42, 45, 48, 51, 54].map((x) => (
            <G key={x}>
              <Line x1={x} y1={13} x2={x} y2={25} stroke="#6b3a1a" strokeWidth={0.5} />
              <Circle cx={x} cy={15} r={1.2} fill="#a0522d" />
              <Circle cx={x} cy={20} r={1.2} fill="#a0522d" />
              <Circle cx={x} cy={22.6} r={1.2} fill="#a0522d" />
            </G>
          ))}
        </G>
      );
    case 'basket':
      return (
        <G>
          <Path d="M8 12 Q14 4 20 12" stroke="#8a6d3a" strokeWidth={1.4} fill="none" />
          <Path d="M5 13 L23 13 L20 25 L8 25 Z" fill="#c9a26a" stroke="#8a6d3a" strokeWidth={0.6} />
          <Path d="M6 17 L22 17 M7 21 L21 21" stroke="#8a6d3a" strokeWidth={0.5} />
          <Circle cx={10} cy={11} r={3} fill="#7ab648" />
          <Circle cx={16} cy={10.5} r={3.2} fill="#d9534f" />
        </G>
      );
    case 'peony':
      return (
        <G>
          <Line x1={45} y1={28} x2={48} y2={16} stroke="#4f7a3a" strokeWidth={1.4} />
          {[0, 60, 120, 180, 240, 300].map((a) => <Ellipse key={a} cx={48} cy={10} rx={3} ry={5} fill="#e86a92" transform={`rotate(${a} 48 13)`} />)}
          <Circle cx={48} cy={13} r={2.6} fill="#f2c14e" />
          <Path d="M46 20 Q42 18 41 21 Q44 22 46 20 Z" fill="#4f7a3a" />
        </G>
      );
    case 'teapot':
      return (
        <G>
          <Ellipse cx={47} cy={20} rx={7} ry={5.6} fill="#f4f6f8" stroke="#7fa7c9" strokeWidth={0.8} />
          <Path d="M54 18 Q59 15 58 12" stroke="#7fa7c9" strokeWidth={1.6} fill="none" strokeLinecap="round" />
          <Path d="M40 17 Q36 20 40 23" stroke="#7fa7c9" strokeWidth={1.4} fill="none" />
          <Rect x={44.5} y={12.5} width={5} height={2.4} rx={1} fill="#7fa7c9" />
          <Path d="M43 20 Q47 22 51 20" stroke="#7fa7c9" strokeWidth={0.6} fill="none" />
        </G>
      );
    case 'pearl':
      return (
        <G>
          <Circle cx={32} cy={15} r={6} fill="#f2f8ff" opacity={0.5} />
          <Circle cx={32} cy={15} r={3.8} fill="#e8f2fb" stroke="#9fc3df" strokeWidth={0.8} />
          <Circle cx={30.8} cy={13.8} r={1.1} fill="#fff" />
        </G>
      );
    case 'vase':
      return (
        <G>
          <Path d="M44 14 Q40 20 43 26 L51 26 Q54 20 50 14 L49 10 L45 10 Z" fill="#fbfaf6" stroke="#b9c4cc" strokeWidth={0.8} />
          <Path d="M47 10 Q46 2 50 -2 M47 8 Q52 4 56 4" stroke="#6b9a3a" strokeWidth={1} fill="none" />
          {([[49, 1], [52, 4.5], [55, 3.5]] as const).map(([x, y]) => <Ellipse key={x} cx={x} cy={y} rx={0.9} ry={2} fill="#7ab648" transform={`rotate(40 ${x} ${y})`} />)}
        </G>
      );
    case 'palmfan':
      return (
        <G>
          <Line x1={46} y1={30} x2={48} y2={20} stroke="#6b4a2b" strokeWidth={1.8} />
          <Path d="M48 21 Q36 14 40 2 Q48 -4 58 2 Q62 14 48 21 Z" fill="#5a8a3a" stroke="#3d6a24" strokeWidth={0.8} />
          <Path d="M48 20 L44 6 M48 20 L49 2 M48 20 L55 6" stroke="#3d6a24" strokeWidth={0.6} />
        </G>
      );
    case 'gourd':
      return (
        <G>
          <Circle cx={47} cy={23} r={5} fill="#d4a537" stroke="#8a6d1a" strokeWidth={0.6} />
          <Circle cx={47} cy={15.5} r={3.4} fill="#d4a537" stroke="#8a6d1a" strokeWidth={0.6} />
          <Rect x={45.8} y={10} width={2.4} height={3} rx={0.6} fill="#6b4a2b" />
          <Path d="M44 19 Q47 20.5 50 19" stroke="#d62f3a" strokeWidth={1} fill="none" />
        </G>
      );
    case 'feather':
      return (
        <G>
          <Path d="M46 26 Q46 10 58 2 Q58 16 46 26 Z" fill="#f2c14e" stroke="#d62f3a" strokeWidth={0.8} />
          <Path d="M46 26 Q51 14 57 4" stroke="#d62f3a" strokeWidth={0.7} fill="none" />
          <Circle cx={54} cy={8} r={1.6} fill="#2e9e8a" />
        </G>
      );
    case 'coin':
      return (
        <G>
          <Circle cx={50} cy={18} r={6} fill="#f2c14e" stroke="#a8761c" strokeWidth={0.8} />
          <Rect x={48} y={16} width={4} height={4} fill="none" stroke="#a8761c" strokeWidth={0.8} />
        </G>
      );
    case 'lotus':
      return (
        <G>
          <Line x1={48} y1={28} x2={50} y2={10} stroke="#5a8a3a" strokeWidth={1.4} />
          {[-40, -15, 15, 40].map((a) => <Ellipse key={a} cx={50} cy={6} rx={2.4} ry={5} fill="#f6a0b8" stroke="#d9708a" strokeWidth={0.5} transform={`rotate(${a} 50 10)`} />)}
          <Circle cx={50} cy={8} r={1.6} fill="#f2c14e" />
        </G>
      );
    case 'castanets':
      return (
        <G>
          {[0, 1, 2].map((i) => <Rect key={i} x={45 + i * 2.5} y={8 + i} width={4} height={14} rx={1} fill="#e8dcc0" stroke="#a08850" strokeWidth={0.6} transform={`rotate(${-12 + i * 8} 50 20)`} />)}
        </G>
      );
    case 'peach':
      return (
        <G>
          <Path d="M50 24 Q41 22 42 15 Q44 8 50 9 Q56 8 58 15 Q59 22 50 24 Z" fill="#f6a0a8" />
          <Path d="M50 9 Q52 16 50 24" stroke="#e07a8a" strokeWidth={0.6} fill="none" />
          <Path d="M50 9 Q44 5 41 8 Q45 10 50 9 Z" fill="#6b9a3a" />
        </G>
      );
    case 'silk':
      return (
        <G>
          <Path d="M40 22 Q46 14 52 20 Q58 26 62 18 L62 28 Q56 34 50 28 Q44 22 40 30 Z" fill="#cfe8f2" stroke="#7fb7d9" strokeWidth={0.6} />
          <Path d="M42 26 Q48 22 52 26" stroke="#7fb7d9" strokeWidth={0.5} fill="none" />
        </G>
      );
    case 'lychee':
      return (
        <G>
          <Path d="M44 24 L56 24 L54 28 L46 28 Z" fill="#d4a537" />
          {([[47, 21], [52, 21], [49.5, 17.5]] as const).map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={2.8} fill="#d62f3a" stroke="#8a1a1a" strokeWidth={0.5} strokeDasharray="0.8 0.8" />)}
          <Path d="M50 15 Q53 11 56 12" stroke="#5a8a3a" strokeWidth={0.8} fill="none" />
        </G>
      );
    case 'wine':
      return (
        <G>
          <Path d="M47 12 Q43 18 45 26 L55 26 Q57 18 53 12 Z" fill="#c9b48a" stroke="#7a5a2a" strokeWidth={0.7} />
          <Rect x={47.5} y={8} width={5} height={4} fill="#b8352f" />
          <Path d="M44 18 Q40 18 41 23" stroke="#7a5a2a" strokeWidth={0.8} fill="none" />
          <SvgText x={50} y={22} fontSize={4.5} fill="#3a2a1a" textAnchor="middle">酒</SvgText>
        </G>
      );
    case 'lantern':
      return (
        <G>
          <Line x1={44} y1={26} x2={52} y2={4} stroke="#6b4a2b" strokeWidth={1.2} />
          <Line x1={52} y1={4} x2={52} y2={8} stroke="#3a2a1a" strokeWidth={0.6} />
          <Ellipse cx={52} cy={14} rx={5} ry={6} fill="#f4f1ea" stroke="#9fc3df" strokeWidth={0.8} />
          <Ellipse cx={52} cy={14} rx={3} ry={4} fill="#fff6c8" opacity={0.8} />
          <Rect x={49.5} y={7.5} width={5} height={1.6} fill="#3a2a1a" />
          <Rect x={49.5} y={19} width={5} height={1.6} fill="#3a2a1a" />
        </G>
      );
    case 'cricket':
      return (
        <G>
          <Rect x={44} y={16} width={12} height={9} rx={4.5} fill="#c9a86a" stroke="#7a5a2a" strokeWidth={0.7} />
          <Ellipse cx={50} cy={14} rx={3.4} ry={1.8} fill="#3a2a1a" />
          <Path d="M47 13 Q44 8 41 8 M53 13 Q56 8 59 8" stroke="#3a2a1a" strokeWidth={0.5} fill="none" />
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
 * A hero as a joker face, in the card's 52×74 box. Three Kingdoms: Guan Yu on the big joker (red), Cao Cao on
 * the small joker (black). Time-Travel Squad: the Captain on the big joker, the Sniper on the small one. Water
 * Margin: Wu Song on the big joker, Li Kui, the Black Whirlwind, on the small one. Red Chamber: Baoyu and Daiyu.
 * Journey to the West: Sun Wukong and Zhu Bajie. The left strip keeps the JOKER index.
 */
export function HeroJoker({ big, world = 'threekingdoms' }: { big: boolean; world?: HeroWorld }) {
  const hero: HeroId = JOKER_HEROES[world][big ? 0 : 1];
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
      <SvgText x={31.5} y={66.6} fontSize={HEROES[hero].zh.length > 2 ? 5.6 : 8} fontWeight="700" fill="#fff" textAnchor="middle">{HEROES[hero].zh}</SvgText>
    </G>
  );
}
