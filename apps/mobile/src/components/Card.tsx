import type { CardId, Rank, Suit } from '@eighty-points/engine';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cardFace, cardLabel, isKingCard } from '../lib/cards';
import { colors } from '../theme';

export const CARD_W = 46;
export const CARD_H = 66;

type Props = {
  id: CardId;
  level: Rank | null;
  kingSuit: Suit | null;
  selected?: boolean;
  dim?: boolean;
  small?: boolean;
  onPress?: () => void;
};

export function Card({ id, level, kingSuit, selected, dim, small, onPress }: Props) {
  const f = cardFace(id);
  const color = f.red ? colors.red : colors.ink;
  const king = isKingCard(id, level, kingSuit);
  const scale = small ? 0.75 : 1;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={cardLabel(id, level, kingSuit)}
      accessibilityState={{ selected: !!selected }}
      style={[
        styles.card,
        { width: CARD_W * scale, height: CARD_H * scale, transform: [{ translateY: selected ? -12 : 0 }] },
        selected && styles.selected,
        dim && styles.dim,
      ]}
    >
      {f.joker ? (
        <View style={styles.corner}>
          <Text style={[styles.jokerText, { color }]}>{'J\nO\nK\nE\nR'}</Text>
        </View>
      ) : (
        <View style={styles.corner}>
          <Text style={[styles.rank, { color, fontSize: 15 * scale }]}>{f.rank}</Text>
          <Text style={[styles.suit, { color, fontSize: 14 * scale }]}>{f.suit}</Text>
        </View>
      )}
      {king && !f.joker && <View style={styles.crown} accessibilityElementsHidden />}
    </Pressable>
  );
}

export function CardBack({ small }: { small?: boolean }) {
  const scale = small ? 0.6 : 1;
  return <View style={[styles.card, styles.back, { width: CARD_W * scale, height: CARD_H * scale }]} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paper,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#c9c4b8',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
    padding: 3,
  },
  selected: { borderColor: colors.gold, borderWidth: 2 },
  dim: { opacity: 0.45 },
  corner: { alignItems: 'center', width: 16 },
  rank: { fontWeight: '700' },
  suit: { marginTop: -2 },
  jokerText: { fontSize: 8, fontWeight: '800', lineHeight: 9 },
  crown: { position: 'absolute', left: 6, bottom: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold },
  back: { backgroundColor: '#8e2b2b', borderColor: '#f3e3c3', borderWidth: 2 },
});
