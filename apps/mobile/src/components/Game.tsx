import type { CardId, Seat } from '@eighty-points/engine';
import { parseCard, pointsIn, rankLabel } from '@eighty-points/engine';
import type { PublicEvent, TableView } from '@eighty-points/protocol';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SUIT_SYMBOL, sortHand } from '../lib/cards';
import type { TableConnection } from '../lib/connection';
import { controlsFor, resultHeadline } from '../lib/controls';
import { isPartner, positionOf, type Position } from '../lib/seats';
import { colors, radius } from '../theme';
import { Button } from './Button';
import { Card, CardBack } from './Card';
import { Hand } from './Hand';

type Props = { table: TableView; me: Seat; isCreator: boolean; last: PublicEvent | null; send: TableConnection['send'] };

const haptic = (style: Haptics.ImpactFeedbackStyle) => {
  if (Platform.OS !== 'web') void Haptics.impactAsync(style);
};

export function Game({ table, me, isCreator, last, send }: Props) {
  const game = table.game!;
  const t = game.table;
  const level = t?.level ?? null;
  const kingSuit = t?.kingSuit ?? null;
  const nameOf = (s: Seat) => table.seats[s]?.name ?? `Seat ${s + 1}`;
  const controls = controlsFor(game, me, nameOf);
  const hand = useMemo(() => sortHand(game.hand, level, kingSuit), [game.hand, level, kingSuit]);
  const [selected, setSelected] = useState<Set<CardId>>(new Set());

  // Drop selections that left the hand; buzz when it becomes my turn or I'm asked something.
  useEffect(() => {
    setSelected((sel) => new Set([...sel].filter((id) => game.hand.includes(id))));
  }, [game.hand]);
  useEffect(() => {
    if (game.prompt) haptic(Haptics.ImpactFeedbackStyle.Medium);
  }, [game.prompt]);
  useEffect(() => {
    if (last?.type === 'Declared' || last?.type === 'StrengthenPassed') haptic(Haptics.ImpactFeedbackStyle.Heavy);
  }, [last]);

  const toggle = (id: CardId) => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    setSelected((sel) => {
      const next = new Set(sel);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectedIds = hand.filter((id) => selected.has(id));
  const selectedPoints = pointsIn(selectedIds.map(parseCard));
  const paused = table.status === 'paused';

  return (
    <View style={styles.screen}>
      <TopBar table={table} me={me} />
      <View style={styles.table}>
        {(['top', 'left', 'right'] as Position[]).map((pos) => {
          const seat = ([0, 1, 2, 3] as Seat[]).find((s) => positionOf(s, me) === pos)!;
          return <SeatBadge key={pos} pos={pos} seat={seat} table={table} me={me} />;
        })}
        <TrickArea table={table} me={me} />
      </View>

      <View style={styles.controls}>
        <Text style={styles.status} accessibilityLiveRegion="polite">{paused ? 'Paused by the table creator.' : controls.status}</Text>
        <ScrollView horizontal contentContainerStyle={styles.buttons}>
          {controls.declare.map((opt) => (
            <Button
              key={opt.join()}
              title={`${opt.length === 2 ? 'Pair' : 'Declare'} ${suitOf(opt[0]!)}`}
              onPress={() => send({ t: 'declare', cardIds: opt })}
            />
          ))}
          {controls.strengthenPrompt && (
            <>
              <Button
                title="Strengthen"
                disabled={!controls.strengthenWith}
                onPress={() => controls.strengthenWith && send({ t: 'strengthen', cardId: controls.strengthenWith })}
              />
              <Button title="Let it go" kind="secondary" onPress={() => send({ t: 'pass' })} />
            </>
          )}
          {controls.lastCall && <Button title="Pass" kind="secondary" onPress={() => send({ t: 'pass' })} />}
          {controls.bury && (
            <Button
              title={`Bury ${selectedIds.length}/8${selectedPoints ? ` (${selectedPoints} pts)` : ''}`}
              disabled={selectedIds.length !== 8}
              onPress={() => send({ t: 'bury', cardIds: selectedIds })}
            />
          )}
          {controls.play && (
            <Button title="Play" disabled={selectedIds.length === 0} onPress={() => send({ t: 'play', cardIds: selectedIds })} />
          )}
          {controls.forgiveOrClaim && (
            <>
              <Button title="Forgive" kind="secondary" onPress={() => send({ t: 'forgive' })} />
              <Button title="Take the win" onPress={() => send({ t: 'claim' })} />
            </>
          )}
          {controls.rebel && <Button title="Rebel (redeal)" kind="danger" onPress={() => send({ t: 'rebel' })} />}
          {controls.nextHand && <Button title="Next hand" onPress={() => send({ t: 'nextHand' })} />}
          {isCreator && table.status === 'playing' && <Button title="Pause" kind="secondary" onPress={() => send({ t: 'pause' })} />}
          {isCreator && paused && <Button title="Resume" onPress={() => send({ t: 'resume' })} />}
        </ScrollView>
        {controls.bury && selectedPoints > 0 && (
          <Text style={styles.warn}>Buried points count double or more if the other team wins the last trick.</Text>
        )}
      </View>

      {game.phase === 'scored' || game.phase === 'over' ? (
        <ResultPanel table={table} me={me} />
      ) : (
        <Hand
          cards={hand}
          level={level}
          kingSuit={kingSuit}
          selected={selected}
          {...(controls.play || controls.bury ? { onToggle: toggle } : {})}
        />
      )}
    </View>
  );
}

function suitOf(id: CardId): string {
  const c = parseCard(id);
  return c.kind === 'normal' ? SUIT_SYMBOL[c.suit] : '';
}

function TopBar({ table, me }: { table: TableView; me: Seat }) {
  const game = table.game!;
  const t = game.table;
  const us = me % 2;
  const team = (n: number) => `${n === us ? 'Us' : 'Them'} ${rankLabel(game.teams[n]!.level)}`;
  return (
    <View style={styles.topBar}>
      <Text style={[styles.topText, { color: colors.usTeam }]}>{team(us)}</Text>
      <Text style={[styles.topText, { color: colors.themTeam }]}>{team(1 - us)}</Text>
      <View style={styles.kingBadge} accessibilityLabel={t?.kingSuit ? `King suit ${t.kingSuit}` : 'No King suit yet'}>
        <Text style={styles.kingText}>
          {t?.level ? rankLabel(t.level) : '?'} {t?.kingSuit ? SUIT_SYMBOL[t.kingSuit] : '–'}
        </Text>
      </View>
      {t?.opponentsPoints != null && <Text style={styles.topText}>Points {t.opponentsPoints}</Text>}
    </View>
  );
}

function SeatBadge({ pos, seat, table, me }: { pos: Position; seat: Seat; table: TableView; me: Seat }) {
  const t = table.game!.table;
  const info = table.seats[seat]!;
  const isHost = t?.hostSeat === seat;
  const isTurn = table.game!.phase === 'hand' && t?.phase === 'playing' && t.turn === seat;
  return (
    <View style={[styles.seat, styles[pos], isTurn && styles.turn]}>
      <Text style={[styles.seatName, { color: isPartner(seat, me) ? colors.usTeam : colors.themTeam }]} numberOfLines={1}>
        {info.name}
        {isHost ? ' 👑' : ''}
      </Text>
      <View style={styles.seatRow}>
        <CardBack small />
        <Text style={styles.count}>{t?.cardCounts[seat] ?? 0}</Text>
      </View>
      {!info.connected && <Text style={styles.away}>away</Text>}
    </View>
  );
}

/** How long a finished trick stays face up before it is turned over (SPEC: Playing tricks). */
const TRICK_FACE_UP_MS = 2000;

function TrickArea({ table, me }: { table: TableView; me: Seat }) {
  const t = table.game!.table;
  const finished = t && t.trick.length === 0 ? t.lastTrick : null;
  const key = finished ? JSON.stringify(finished.plays) : '';
  const [flipped, setFlipped] = useState<string | null>(null);
  useEffect(() => {
    if (!key) return;
    const timer = setTimeout(() => setFlipped(key), TRICK_FACE_UP_MS);
    return () => clearTimeout(timer);
  }, [key]);
  if (!t) return null;
  const faceDown = finished !== null && flipped === key;
  const showing = t.trick.length > 0 ? t.trick : faceDown ? [] : (finished?.plays ?? []);
  return (
    <View style={styles.trick} pointerEvents="none">
      {t.declaration && (t.phase === 'drawing' || t.phase === 'finalCall' || t.phase === 'bottom') && (
        <View style={styles.center}>
          <Text style={styles.trickLabel}>{table.seats[t.declaration.seat]!.name} declared</Text>
          <View style={styles.playRow}>
            {t.declaration.cardIds.map((id) => <Card key={id} id={id} level={t.level} kingSuit={t.kingSuit} small />)}
          </View>
        </View>
      )}
      {finished && faceDown && (
        <View style={[styles.play, styles[`play_${positionOf(finished.winner, me)}`]]} accessibilityLabel={`${table.seats[finished.winner]!.name} took the trick`}>
          <CardBack small />
          <Text style={styles.trickLabel}>{table.seats[finished.winner]!.name} took it</Text>
        </View>
      )}
      {showing.map((p) => (
        <View key={p.seat} style={[styles.play, styles[`play_${positionOf(p.seat, me)}`], finished !== null && p.seat === finished.winner && styles.winner]}>
          <View style={styles.playRow}>
            {p.cardIds.map((id) => <Card key={id} id={id} level={t.level} kingSuit={t.kingSuit} small />)}
          </View>
        </View>
      ))}
    </View>
  );
}

function ResultPanel({ table, me }: { table: TableView; me: Seat }) {
  const r = table.game!.lastResult;
  if (!r) return null;
  const headline = resultHeadline(r, me);
  return (
    <View style={styles.result}>
      <Text style={styles.resultTitle}>{headline}</Text>
      <Text style={styles.resultLine}>
        Opponents scored {r.opponentsPoints} points
        {r.multiplier > 0 ? `, including the bottom: ${r.bottomPoints} × ${r.multiplier}` : ''}.
      </Text>
      <Text style={styles.resultLine}>
        Levels: Us {rankLabel(r.levels[me % 2]!)}, Them {rankLabel(r.levels[1 - (me % 2)]!)}
        {r.steps ? ` (+${r.steps})` : ''}
        {r.dragged ? ' · dragged down' : ''}
      </Text>
      <Text style={styles.resultLine}>Next host: {table.seats[r.nextHost]!.name}</Text>
      {r.buried.length > 0 && <Text style={styles.resultLine}>Buried cards:</Text>}
      {r.buried.length > 0 && (
        <View style={styles.playRow}>
          {r.buried.map((id) => <Card key={id} id={id} level={null} kingSuit={null} small />)}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: colors.feltDark },
  topText: { color: colors.white, fontWeight: '700' },
  kingBadge: { backgroundColor: colors.paper, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 3 },
  kingText: { fontWeight: '800', color: colors.ink },
  table: { flex: 1, position: 'relative', minHeight: 260 },
  seat: { position: 'absolute', alignItems: 'center', padding: 6, borderRadius: radius, backgroundColor: 'rgba(0,0,0,0.18)', maxWidth: 110 },
  top: { top: 8, alignSelf: 'center', left: '50%', transform: [{ translateX: -50 }] },
  left: { left: 6, top: '38%' },
  right: { right: 6, top: '38%' },
  bottom: {},
  turn: { borderWidth: 2, borderColor: colors.gold },
  seatName: { fontWeight: '700', maxWidth: 100 },
  seatRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  count: { color: colors.white, fontWeight: '700' },
  away: { color: '#ffd7a0', fontSize: 11 },
  trick: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  center: { position: 'absolute', top: '30%', alignSelf: 'center', alignItems: 'center', left: 0, right: 0 },
  trickLabel: { color: colors.white, marginBottom: 4 },
  play: { position: 'absolute', alignItems: 'center' },
  play_bottom: { bottom: 6, left: 0, right: 0 },
  play_top: { top: 90, left: 0, right: 0 },
  play_left: { left: 100, top: '40%' },
  play_right: { right: 100, top: '40%' },
  playRow: { flexDirection: 'row', gap: 2, flexWrap: 'wrap', justifyContent: 'center' },
  winner: { borderWidth: 2, borderColor: colors.gold, borderRadius: 8, padding: 2 },
  controls: { paddingHorizontal: 10, gap: 6 },
  status: { color: colors.white, fontWeight: '600', textAlign: 'center' },
  buttons: { gap: 8, paddingVertical: 4, flexGrow: 1, justifyContent: 'center' },
  warn: { color: '#ffd7a0', textAlign: 'center', fontSize: 12 },
  result: { margin: 12, padding: 14, borderRadius: radius, backgroundColor: colors.paper, gap: 6 },
  resultTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  resultLine: { color: colors.ink },
});
