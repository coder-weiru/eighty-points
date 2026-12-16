import { parseCard, rankLabel, type CardId, type Rank, type Suit } from '@eighty-points/engine';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { memo } from 'react';
import { G, Rect, Svg, SvgXml, Text as SvgText } from 'react-native-svg';
import { FACES } from '../cardArt/faces';
import { cardLabel, isKingCard } from '../lib/cards';
import { colors } from '../theme';
import { useFestive, useWorld } from '../lib/theme';
import { HeroJoker } from './heroes';
import { SantaJoker } from './festive';
import { CardBackArt, CrownShape, SuitShape, suitColor } from './art';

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
  const festive = useFestive();
  const world = useWorld();
  const heroes = world !== 'classic';
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={cardLabel(id, level, kingSuit)}
      accessibilityState={{ selected: !!selected }}
      style={[styles.card, { width: w, height: h, transform: [{ translateY: selected ? -14 * scale : glow ? -10 * scale : 0 }] }, selected && styles.selected, glow && styles.glow, dim && styles.dim]}
    >
      {heroes && id.includes('JK') ? (
        <Svg width={w} height={h} viewBox={`0 0 ${CARD_W} ${CARD_H}`}>
          <HeroJoker big={id.startsWith('BJK')} world={world as Exclude<typeof world, 'classic'>} />
        </Svg>
      ) : festive && id.includes('JK') ? (
        <Svg width={w} height={h} viewBox={`0 0 ${CARD_W} ${CARD_H}`}>
          <SantaJoker big={id.startsWith('BJK')} />
        </Svg>
      ) : (
        <ClassicFace face={faceKey(id)} w={w} h={h} />
      )}
      <Svg width={w} height={h} viewBox={`0 0 ${CARD_W} ${CARD_H}`} style={StyleSheet.absoluteFill}>
        <CardIndex id={id} king={isKingCard(id, level, kingSuit)} selected={!!selected} />
      </Svg>
    </Pressable>
  );
}

/** The classic face art for a card (public-domain designs, see src/cardArt). */
const ClassicFace = memo(function ClassicFace({ face, w, h }: { face: string; w: number; h: number }) {
  return <SvgXml xml={FACES[face]!} width={w} height={h} />;
});

/**
 * Over the classic art, a larger index in the left strip (the part that shows when cards overlap), with a crown
 * on King cards, plus a gold wash when the card is selected.
 */
function CardIndex({ id, king, selected }: { id: CardId; king: boolean; selected: boolean }) {
  const c = parseCard(id);
  const wash = selected && <Rect x={1} y={1} width={CARD_W - 2} height={CARD_H - 2} rx={5.5} fill={colors.gold} opacity={0.16} stroke={colors.gold} strokeWidth={2} />;
  if (c.kind === 'joker') {
    const color = c.size === 'big' ? colors.red : colors.ink;
    return (
      <G>
        <Rect x={1.5} y={2} width={11.5} height={50} rx={3} fill={colors.paper} />
        {'JOKER'.split('').map((ch, i) => (
          <SvgText key={i} x={7.2} y={11 + i * 9.5} fontSize={9} fontFamily={FONT} fontWeight="800" fill={color} textAnchor="middle">{ch}</SvgText>
        ))}
        {wash}
      </G>
    );
  }
  const color = suitColor(c.suit);
  const rank = rankLabel(c.rank);
  return (
    <G>
      <Rect x={1.5} y={2} width={14} height={king ? 46 : 33} rx={3} fill={colors.paper} />
      <SvgText x={8.5} y={15} fontSize={rank.length > 1 ? 12 : 14} fontFamily={FONT} fontWeight="800" fill={color} textAnchor="middle" letterSpacing={rank.length > 1 ? -1 : 0}>{rank}</SvgText>
      <SuitShape suit={c.suit} x={3} y={19} size={11} />
      {king && <CrownShape x={3} y={34} size={11} />}
      {wash}
    </G>
  );
}

const faceKey = (id: CardId): string => {
  const c = parseCard(id);
  return c.kind === 'joker' ? (c.size === 'big' ? 'BJK' : 'SJK') : `${c.suit}${rankLabel(c.rank)}`;
};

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
