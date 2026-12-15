import type { CardId, Rank, Suit } from '@eighty-points/engine';
import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Card, CARD_H, CARD_W } from './Card';

type Props = {
  cards: CardId[];
  level: Rank | null;
  kingSuit: Suit | null;
  selected: ReadonlySet<CardId>;
  onToggle?: (id: CardId) => void;
  dimmed?: ReadonlySet<CardId>;
};

/** A gently curved fan, wrapping to two rows when the hand is large (33 cards while burying). */
export function Hand({ cards, level, kingSuit, selected, onToggle, dimmed }: Props) {
  const [width, setWidth] = useState(360);
  const half = Math.ceil(cards.length / 2);
  const rows = cards.length > 18 ? [cards.slice(0, half), cards.slice(half)] : [cards];
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  return (
    <View onLayout={onLayout} style={styles.wrap} accessibilityLabel={`Your hand, ${cards.length} cards`}>
      {rows.map((row, r) => {
        const n = row.length;
        const step = n <= 1 ? 0 : Math.min(CARD_W + 2, (width - CARD_W - 12) / (n - 1));
        const mid = (n - 1) / 2;
        const tilt = Math.min(1.6, 24 / Math.max(n, 1));
        const sag = n > 1 ? 10 / (mid * mid || 1) : 0;
        return (
          <View key={r} style={[styles.row, { width: CARD_W + step * Math.max(0, n - 1), height: CARD_H + 22 }]}>
            {row.map((id, i) => {
              const d = i - mid;
              return (
                <View
                  key={id}
                  style={{ position: 'absolute', left: i * step, top: 16 + sag * d * d, transform: [{ rotate: `${d * tilt}deg` }] }}
                >
                  <Card
                    id={id}
                    level={level}
                    kingSuit={kingSuit}
                    selected={selected.has(id)}
                    dim={dimmed?.has(id) ?? false}
                    {...(onToggle ? { onPress: () => onToggle(id) } : {})}
                  />
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 6, paddingBottom: 14 },
  row: { position: 'relative', marginTop: -6 },
});
