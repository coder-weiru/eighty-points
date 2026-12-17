import type { CardId, Rank, Suit } from '@eighty-points/engine';
import { useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { cardAt, handLayout, isSwipeUp, type HandGeometry } from '../lib/hand';
import { Card } from './Card';

type Props = {
  cards: CardId[];
  level: Rank | null;
  kingSuit: Suit | null;
  selected: ReadonlySet<CardId>;
  /** Sets one card's selection. Without it the hand can only be looked at. */
  onSelect?: (id: CardId, on: boolean) => void;
  /** A quick upward flick on the hand: play (or bury) what is selected. */
  onSwipeUp?: () => void;
  /** Called when the finger lands on another card, for a light haptic tick. */
  onHover?: () => void;
  dimmed?: ReadonlySet<CardId>;
  /** Card size: 1 on a phone held upright, bigger on its side and on tablets. */
  scale?: number;
  /** Cards to call attention to (a level card or pair that can be declared): boxed in gold and raised. */
  glow?: ReadonlySet<CardId>;
};

/**
 * A gently curved fan, wrapping to two rows when the hand is large (33 cards while burying).
 *
 * Touch: the card under the finger grows and pops up so it can be read. A tap selects or deselects it. Sliding
 * along the hand selects (or, starting on a selected card, deselects) every card the finger passes over. A quick
 * flick up plays the selection. With a mouse, the card under the pointer grows too.
 */
export function Hand({ cards, level, kingSuit, selected, onSelect, onSwipeUp, onHover, dimmed, glow, scale = 1 }: Props) {
  const [width, setWidth] = useState(360);
  const [focus, setFocus] = useState<CardId | null>(null);
  const ref = useRef<ComponentRef<typeof View>>(null);
  const origin = useRef({ x: 0, y: 0 });
  const gesture = useRef<{ start: { x: number; y: number }; first: CardId | null; paint: boolean | null; touched: Set<CardId> } | null>(null);

  const geo: HandGeometry = handLayout(cards.length, width, scale);
  const measure = () => ref.current?.measureInWindow((x: number, y: number) => (origin.current = { x, y }));
  const onLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
    measure();
  };

  const at = (e: GestureResponderEvent, raised = 0) => {
    const { pageX, pageY } = e.nativeEvent;
    const i = cardAt(geo, pageX - origin.current.x, pageY - origin.current.y, raised);
    return i === null ? null : (cards[i] ?? null);
  };
  const hover = (id: CardId | null) => {
    if (id !== focus) {
      if (id) onHover?.();
      setFocus(id);
    }
  };

  const responder = {
    onStartShouldSetResponderCapture: () => true,
    onMoveShouldSetResponderCapture: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: (e: GestureResponderEvent) => {
      measure();
      const id = at(e, 26);
      gesture.current = { start: { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }, first: id, paint: null, touched: new Set(id ? [id] : []) };
      hover(id);
    },
    onResponderMove: (e: GestureResponderEvent) => {
      const g = gesture.current;
      if (!g) return;
      const id = at(e);
      hover(id);
      // Sliding onto a second card starts painting: every card passed over takes the opposite of the first card's state.
      if (onSelect && id && !g.touched.has(id) && g.first) {
        if (g.paint === null) {
          g.paint = !selected.has(g.first);
          onSelect(g.first, g.paint);
        }
        g.touched.add(id);
        onSelect(id, g.paint);
      }
    },
    onResponderRelease: (e: GestureResponderEvent) => {
      const g = gesture.current;
      gesture.current = null;
      setFocus(null);
      if (!g) return;
      const dx = e.nativeEvent.pageX - g.start.x;
      const dy = e.nativeEvent.pageY - g.start.y;
      if (g.paint === null && isSwipeUp(dx, dy)) return onSwipeUp?.();
      // A tap toggles the card it started on. Taps are handled here on every platform, not by the card's
      // own press handler: a card that pops up under the pointer could otherwise miss or swallow the tap.
      if (g.paint === null && g.first && onSelect) onSelect(g.first, !selected.has(g.first));
    },
    onResponderTerminate: () => {
      gesture.current = null;
      setFocus(null);
    },
  };
  const hoverProps =
    Platform.OS === 'web'
      ? {
          onPointerMove: (e: { nativeEvent: { pageX: number; pageY: number } }) => {
            if (!gesture.current) hover(at(e as unknown as GestureResponderEvent));
          },
          onPointerLeave: () => setFocus(null),
        }
      : {};

  let index = 0;
  return (
    <View ref={ref} onLayout={onLayout} style={styles.wrap} accessibilityLabel={`Your hand, ${cards.length} cards`} {...responder} {...hoverProps}>
      {geo.rows.map((row, r) => (
        <View key={r} style={[styles.row, { width: row.width, height: geo.rowHeight }]}>
          {row.cards.map((c) => {
            const id = cards[index++]!;
            const big = id === focus;
            return (
              <View
                key={id}
                style={{
                  position: 'absolute',
                  left: c.left,
                  top: c.top,
                  zIndex: big ? 50 : 0,
                  elevation: big ? 10 : 0,
                  transform: [{ rotate: `${c.rotate}deg` }, ...(big ? [{ translateY: -26 }, { scale: 1.35 }] : [])],
                }}
              >
                <Card
                  id={id}
                  level={level}
                  kingSuit={kingSuit}
                  scale={scale}
                  selected={selected.has(id)}
                  dim={dimmed?.has(id) ?? false}
                  glow={glow?.has(id) ?? false}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 6, paddingBottom: 14 },
  row: { position: 'relative', marginTop: -6 },
});
