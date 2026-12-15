import { parseCard, rankLabel, type CardId, type Rank, type Suit } from '@eighty-points/engine';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { G, Rect, Svg, Text as SvgText } from 'react-native-svg';
import { cardLabel, isKingCard } from '../lib/cards';
import { colors } from '../theme';
import { CardBackArt, CrownShape, StarShape, SuitShape, suitColor } from './art';

import { CARD_H, CARD_W } from '../lib/cardSize';
export { CARD_H, CARD_W };
const FONT = Platform.select({ web: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif', ios: 'Helvetica Neue', default: 'sans-serif' });

type Props = {
  id: CardId;
  level: Rank | null;
  kingSuit: Suit | null;
  selected?: boolean;
  dim?: boolean;
  /** Boxed in gold and raised, to say "you can call with this". */
  glow?: boolean;
  /** 1 is full size. */
  scale?: number;
  onPress?: () => void;
};

/**
 * A card face. The index (rank, suit, and a crown on King cards) sits in the left strip,
 * which is all that shows when cards overlap in a hand.
 */
export function Card({ id, level, kingSuit, selected, dim, glow, scale = 1, onPress }: Props) {
  const w = CARD_W * scale;
  const h = CARD_H * scale;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={cardLabel(id, level, kingSuit)}
      accessibilityState={{ selected: !!selected }}
      style={[styles.card, { width: w, height: h, transform: [{ translateY: selected ? -14 * scale : glow ? -10 * scale : 0 }] }, selected && styles.selected, glow && styles.glow, dim && styles.dim]}
    >
      <Svg width={w} height={h} viewBox={`0 0 ${CARD_W} ${CARD_H}`}>
        <CardFace id={id} king={isKingCard(id, level, kingSuit)} selected={!!selected} />
      </Svg>
    </Pressable>
  );
}

function CardFace({ id, king, selected }: { id: CardId; king: boolean; selected: boolean }) {
  const c = parseCard(id);
  const paper = selected ? '#fff6d8' : colors.paper;
  const frame = <Rect x={0.5} y={0.5} width={CARD_W - 1} height={CARD_H - 1} rx={6} fill={paper} stroke={selected ? colors.gold : '#d2cab8'} strokeWidth={selected ? 2 : 1} />;

  if (c.kind === 'joker') {
    const color = c.size === 'big' ? colors.red : colors.ink;
    return (
      <G>
        {frame}
        {'JOKER'.split('').map((ch, i) => (
          <SvgText key={i} x={8} y={13 + i * 9} fontSize={9} fontFamily={FONT} fontWeight="800" fill={color} textAnchor="middle">{ch}</SvgText>
        ))}
        <StarShape cx={33} cy={40} r={14} fill={color} />
        <StarShape cx={33} cy={40} r={6} fill={c.size === 'big' ? colors.gold : '#9aa0a6'} />
      </G>
    );
  }

  const color = suitColor(c.suit);
  const rank = rankLabel(c.rank);
  return (
    <G>
      {frame}
      <SvgText x={8.5} y={16} fontSize={rank.length > 1 ? 12 : 14} fontFamily={FONT} fontWeight="800" fill={color} textAnchor="middle" letterSpacing={rank.length > 1 ? -1 : 0}>{rank}</SvgText>
      <SuitShape suit={c.suit} x={3} y={20} size={11} />
      {king && <CrownShape x={3} y={35} size={11} />}
      <SuitShape suit={c.suit} x={17} y={26} size={21} />
      <G transform={`rotate(180 ${CARD_W / 2} ${CARD_H / 2})`}>
        <SvgText x={8.5} y={16} fontSize={rank.length > 1 ? 12 : 14} fontFamily={FONT} fontWeight="800" fill={color} textAnchor="middle" letterSpacing={rank.length > 1 ? -1 : 0}>{rank}</SvgText>
        <SuitShape suit={c.suit} x={3} y={20} size={11} />
      </G>
    </G>
  );
}

export function CardBack({ scale = 1 }: { scale?: number }) {
  return (
    <View style={[styles.card, { width: CARD_W * scale, height: CARD_H * scale }]}>
      <CardBackArt width={CARD_W * scale} height={CARD_H * scale} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 6,
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  selected: { shadowColor: colors.gold, shadowOpacity: 0.8, shadowRadius: 6 },
  dim: { opacity: 0.45 },
  glow: { borderWidth: 3, borderColor: colors.gold, borderRadius: 7, shadowColor: colors.gold, shadowOpacity: 1, shadowRadius: 10, elevation: 8 },
});
