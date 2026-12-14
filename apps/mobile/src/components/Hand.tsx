import type { CardId, Rank, Suit } from '@eighty-points/engine';
import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Card, CARD_W } from './Card';

type Props = {
  cards: CardId[];
  level: Rank | null;
  kingSuit: Suit | null;
  selected: ReadonlySet<CardId>;
  onToggle?: (id: CardId) => void;
  dimmed?: ReadonlySet<CardId>;
};

/** Overlapping fan, wrapping to two rows when the hand is large (33 cards while burying). */
export function Hand({ cards, level, kingSuit, selected, onToggle, dimmed }: Props) {
  const [width, setWidth] = useState(360);
  const rows = cards.length > 18 ? [cards.slice(0, Math.ceil(cards.length / 2)), cards.slice(Math.ceil(cards.length / 2))] : [cards];
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  return (
    <View onLayout={onLayout} style={styles.wrap}>
      {rows.map((row, r) => {
        const n = row.length;
        const step = n <= 1 ? 0 : Math.min(CARD_W + 4, (width - CARD_W - 8) / (n - 1));
        return (
          <View key={r} style={[styles.row, { width: CARD_W + step * Math.max(0, n - 1) }]}>
            {row.map((id, i) => (
              <View key={id} style={{ position: 'absolute', left: i * step, top: 14 }}>
                <Card
                  id={id}
                  level={level}
                  kingSuit={kingSuit}
                  selected={selected.has(id)}
                  dim={dimmed?.has(id) ?? false}
                  {...(onToggle ? { onPress: () => onToggle(id) } : {})}
                />
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 4, paddingBottom: 10 },
  row: { height: 84, position: 'relative' },
});
