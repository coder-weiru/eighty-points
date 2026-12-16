/**
 * Test tables only: every player's hand, the bottom and the buried cards, face up. Opened from the
 * "Show hands" button (everyone) or by tapping a figure (just that player, plus the bottom if they host). Cards overlap so only each
 * card's corner shows; the gap shrinks to fit the panel's width.
 */
import type { CardId, Rank, Seat, Suit } from '@eighty-points/engine';
import type { TableView } from '@eighty-points/protocol';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { sortHand } from '../lib/cards';
import { tr } from '../lib/lang';
import { isPartner } from '../lib/seats';
import { colors, radius } from '../theme';
import { Card, CARD_H, CARD_W } from './Card';

const SCALE = 0.5;

export function RevealPanel({ table, me, only, onClose }: { table: TableView; me: Seat; only: Seat | null; onClose: () => void }) {
  const [width, setWidth] = useState(320);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const reveal = table.reveal;
  const t = table.game?.table;
  const level = t?.level ?? null;
  const kingSuit = t?.kingSuit ?? null;
  if (!reveal) return null;
  const seats = only !== null ? [only] : ([0, 1, 2, 3] as Seat[]);
  // A single player's peek also shows the bottom and the buried cards when that player is the host.
  const withBottom = only === null || t?.hostSeat === only;
  const nameOf = (s: Seat) => (s === me ? tr('You') : table.seats[s]?.name ?? `Seat ${s + 1}`);

  return (
    <View style={styles.backdrop}>
      <View style={styles.panel} onLayout={onLayout}>
        <View style={styles.header}>
          <Text style={styles.title}>{tr(only !== null ? `${nameOf(only)}'s hand` : 'All hands')}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={tr('Close')} hitSlop={10}>
            <Text style={styles.close}>✕</Text>
          </Pressable>
        </View>
        <ScrollView style={{ maxHeight: 420 }}>
          {seats.map((s) => (
            <Row
              key={s}
              label={`${nameOf(s)}${t?.hostSeat === s ? ` · ${tr('host')}` : ''}`}
              color={isPartner(s, me) ? colors.us : colors.them}
              cardIds={reveal.hands[s] ?? []}
              width={width}
              level={level}
              kingSuit={kingSuit}
            />
          ))}
          {withBottom && reveal.bottom.length > 0 && <Row label={tr('Bottom, as dealt')} cardIds={reveal.bottom} width={width} level={level} kingSuit={kingSuit} />}
          {withBottom && reveal.buried.length > 0 && <Row label={tr('Buried by the host')} cardIds={reveal.buried} width={width} level={level} kingSuit={kingSuit} />}
        </ScrollView>
      </View>
    </View>
  );
}

function Row({ label, color, cardIds, width, level, kingSuit }: { label: string; color?: string; cardIds: CardId[]; width: number; level: Rank | null; kingSuit: Suit | null }) {
  const sorted = useMemo(() => sortHand(cardIds, level, kingSuit), [cardIds.join(), level, kingSuit]);
  const w = CARD_W * SCALE;
  const inner = width - 24;
  // As wide a gap as fits, from a full card down to just the corner; wrap to a second row if even that is too wide.
  const minStep = 12;
  const perRow = Math.max(1, Math.floor((inner - w) / minStep) + 1);
  const rows: CardId[][] = [];
  for (let i = 0; i < sorted.length; i += perRow) rows.push(sorted.slice(i, i + perRow));
  return (
    <View style={styles.row}>
      <Text style={[styles.label, color ? { color } : null]}>
        {label} <Text style={styles.count}>({cardIds.length})</Text>
      </Text>
      {rows.length === 0 && <Text style={styles.count}>—</Text>}
      {rows.map((r, ri) => {
        const step = r.length > 1 ? Math.min(w + 2, (inner - w) / (r.length - 1)) : 0;
        return (
          <View key={ri} style={{ flexDirection: 'row', height: CARD_H * SCALE * 0.62, overflow: 'hidden', marginBottom: 2 }}>
            {r.map((id, i) => (
              <View key={id} style={{ marginLeft: i === 0 ? 0 : step - w }}>
                <Card id={id} level={level} kingSuit={kingSuit} scale={SCALE} />
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 8, zIndex: 20 },
  panel: { backgroundColor: 'rgba(20,30,24,0.96)', borderRadius: radius, padding: 12, borderWidth: 1, borderColor: 'rgba(255,215,0,0.6)' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { color: colors.white, fontWeight: '900', fontSize: 15 },
  close: { color: colors.white, fontSize: 18, fontWeight: '900', paddingHorizontal: 6 },
  row: { marginBottom: 8 },
  label: { color: colors.white, fontWeight: '800', fontSize: 12, marginBottom: 3 },
  count: { color: 'rgba(255,255,255,0.6)', fontWeight: '600', fontSize: 11 },
});
