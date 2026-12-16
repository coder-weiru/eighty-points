/** A table's finished hands: results, a trick-by-trick replay, and a JSON export. */
import { rankLabel, type Seat } from '@eighty-points/engine';
import type { TableHistory } from '@eighty-points/protocol';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { themedSeats } from '../../src/components/themedNames';
import { isWorld, TableLookProvider, usePhoneWorld } from '../../src/lib/theme';
import { tr, useLang } from '../../src/lib/lang';
import { Felt } from '../../src/components/Felt';
import { SuitIcon } from '../../src/components/art';
import { fetchHistory, normalizeCode } from '../../src/lib/api';
import { tablePath } from '../../src/lib/config';
import { exportJson, handsFrom, runningPoints, type HandSummary } from '../../src/lib/history';
import { positionOf, type Position } from '../../src/lib/seats';
import { deviceToken } from '../../src/lib/storage';
import { colors, radius } from '../../src/theme';

export default function HistoryScreen() {
  const lang = useLang();
  const params = useLocalSearchParams<{ code: string }>();
  const code = normalizeCode(String(params.code ?? ''));
  const [history, setHistory] = useState<TableHistory | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    void deviceToken()
      .then((token) => fetchHistory(code, token))
      .then((h) => {
        if (!live) return;
        setHistory(h);
        setState(h ? 'ready' : 'missing');
      })
      .catch(() => live && setState('error'));
    return () => { live = false; };
  }, [code]);

  const phoneWorld = usePhoneWorld();
  const look = history?.look ?? null;
  const theme = look && isWorld(look.world) ? look.world : phoneWorld;
  const shownHistory = useMemo(() => (history ? themedSeats(history, theme, lang) : null), [history, theme, lang]);
  const hands = useMemo(() => (history ? handsFrom(history.events) : []), [history]);
  const shown = hands.find((h) => h.number === open) ?? null;

  const back = () => (router.canGoBack() ? router.back() : router.replace(tablePath(code)));

  return (
    <TableLookProvider value={look}>
    <Felt>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Button small kind="ghost" title={tr('‹ Back')} onPress={shown ? () => setOpen(null) : back} />
          <Text style={styles.title}>{tr(shown ? `Hand ${shown.number}` : `History · ${code.slice(0, 3)} ${code.slice(3)}`)}</Text>
          {history && (hands.length > 0 || history.raw) ? <Button small kind="secondary" title={tr('Export')} onPress={() => void exportHistory(history)} /> : <View style={{ width: 70 }} />}
        </View>
        {state === 'loading' && <ActivityIndicator color={colors.white} style={{ marginTop: 40 }} />}
        {state === 'missing' && <Text style={styles.note}>{tr('No history here. Only players seated at this table can see it.')}</Text>}
        {state === 'error' && <Text style={styles.note}>{tr('Could not reach the server. Check your connection and try again.')}</Text>}
        {state === 'ready' && shownHistory && (
          shown ? <Replay history={shownHistory} hand={shown} key={shown.number} /> : (
            <ScrollView contentContainerStyle={styles.list}>
              {hands.length === 0 && <Text style={styles.note}>{tr('No hands finished yet. Each hand shows up here once it is scored.')}</Text>}
              {hands.map((h) => <HandRow key={h.number} history={shownHistory} hand={h} onPress={() => setOpen(h.number)} />)}
            </ScrollView>
          )
        )}
      </SafeAreaView>
    </Felt>
    </TableLookProvider>
  );
}

const nameOf = (h: TableHistory, s: Seat) => h.seats[s]?.name ?? `Seat ${s + 1}`;

function HandRow({ history, hand, onPress }: { history: TableHistory; hand: HandSummary; onPress: () => void }) {
  const r = hand.result;
  const us = history.you % 2;
  const good = (r.hostTeam === us) === r.hostTeamKeeps;
  const side = (team: number) => (team === us ? 'Us' : 'Them');
  const nonHost = side(1 - r.hostTeam);
  const outcome = r.winner !== null
    ? (r.winner === us ? 'Your team won the game' : 'The other team won the game')
    : r.hostTeamKeeps
      ? `${side(r.hostTeam)} kept the host${r.steps ? `, up ${r.steps}` : ''}`
      : `${nonHost} took the host${r.steps ? `, up ${r.steps}` : ''}`;
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={tr(`Replay hand ${hand.number}`)}>
      <View style={styles.rowTop}>
        <Text style={styles.rowTitle}>{tr(`Hand ${hand.number}`)}</Text>
        <View style={styles.king}>
          <Text style={styles.kingText}>{hand.level ? rankLabel(hand.level) : '?'}</Text>
          {hand.kingSuit ? <SuitIcon suit={hand.kingSuit} size={15} /> : <Text style={styles.kingText}>–</Text>}
        </View>
      </View>
      <Text style={styles.rowLine}>
        {tr(`Host ${nameOf(history, r.hostSeat)} (${side(r.hostTeam).toLowerCase()})${hand.call ? `, called by ${nameOf(history, hand.call.seat)}` : ''}.`)} {tr(`${nonHost === 'Us' ? 'We' : 'They'} took ${r.opponentsPoints} points.`)}
      </Text>
      <Text style={[styles.rowLine, { color: good ? '#9be3b9' : '#ffc1b8', fontWeight: '800' }]}>
        {tr(outcome)}{'  '}· {tr('Us')} {rankLabel(r.levels[us]!)}, {tr('Them')} {rankLabel(r.levels[1 - us]!)}  ›
      </Text>
    </Pressable>
  );
}

function Replay({ history, hand }: { history: TableHistory; hand: HandSummary }) {
  const total = hand.tricks.length;
  // Step 0 shows the call; steps 1..total show each trick; total + 1 shows the bottom.
  const [step, setStep] = useState(1);
  const me = history.you;
  const trick = step >= 1 && step <= total ? hand.tricks[step - 1]! : null;
  const level = hand.level;
  const kingSuit = hand.kingSuit;
  const hostTeam = hand.result.hostTeam;

  return (
    <View style={styles.replay}>
      <View style={styles.square}>
        {trick ? (
          trick.plays.map((p) => (
            <View key={p.seat} style={[styles.spot, SPOT[positionOf(p.seat, me)]]}>
              <Text style={[styles.player, p.seat === trick.winner && styles.winner]} numberOfLines={1}>
                {p.seat === trick.winner ? '★ ' : ''}{p.seat === me ? 'You' : nameOf(history, p.seat)}{p === trick.plays[0] ? ' · led' : ''}
              </Text>
              <View style={styles.cards}>
                {p.cardIds.map((id, i) => (
                  <View key={id} style={{ marginLeft: i === 0 ? 0 : -26 }}>
                    <Card id={id} level={level} kingSuit={kingSuit} scale={0.62} />
                  </View>
                ))}
              </View>
            </View>
          ))
        ) : step === 0 ? (
          <View style={styles.center}>
            <Text style={styles.caption}>
              {tr(hand.call ? `${nameOf(history, hand.call.seat)} called the King suit` : 'Nobody called: the bottom set the King suit')}
            </Text>
            {hand.call && (
              <View style={styles.cards}>
                {hand.call.cardIds.map((id) => <Card key={id} id={id} level={level} kingSuit={kingSuit} scale={0.7} />)}
              </View>
            )}
            <Text style={styles.caption}>{tr(`Host: ${nameOf(history, hand.result.hostSeat)}`)}</Text>
          </View>
        ) : (
          <View style={styles.center}>
            <Text style={styles.caption}>{tr(`The bottom (${hand.result.bottomPoints} points${hand.result.multiplier > 0 ? `, × ${hand.result.multiplier} to the other side` : ''})`)}</Text>
            <View style={styles.cards}>
              {hand.result.buried.map((id, i) => (
                <View key={id} style={{ marginLeft: i === 0 ? 0 : -22 }}>
                  <Card id={id} level={level} kingSuit={kingSuit} scale={0.62} />
                </View>
              ))}
            </View>
            <Text style={styles.caption}>{tr(`${hand.result.hostTeam === me % 2 ? 'They' : 'We'} finished with ${hand.result.opponentsPoints} points.`)}</Text>
          </View>
        )}
      </View>

      <Text style={styles.stepLine}>
        {tr(trick
          ? `Trick ${step} of ${total} · ${trick.points ? `${trick.points} points to ${trick.winner % 2 === me % 2 ? 'us' : 'them'}` : 'no points'} · ${hostTeam === me % 2 ? 'they have' : 'we have'} ${runningPoints(hand, step)}`
          : step === 0 ? 'The call' : 'The bottom')}
      </Text>
      <View style={styles.controls}>
        <Button small kind="secondary" title={tr('« First')} disabled={step === 0} onPress={() => setStep(0)} />
        <Button small kind="secondary" title={tr('‹ Prev')} disabled={step === 0} onPress={() => setStep((s) => Math.max(0, s - 1))} />
        <Button small title={tr('Next ›')} disabled={step === total + 1} onPress={() => setStep((s) => Math.min(total + 1, s + 1))} />
        <Button small kind="secondary" title={tr('Last »')} disabled={step === total + 1} onPress={() => setStep(total + 1)} />
      </View>
    </View>
  );
}

async function exportHistory(h: TableHistory) {
  const text = exportJson(h);
  const file = `80-points-${h.code}-${new Date().toISOString().slice(0, 10)}.json`;
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  await Share.share({ title: file, message: text });
}

const SPOT: Record<Position, object> = {
  bottom: { bottom: 6, left: 0, right: 0, alignItems: 'center' },
  top: { top: 6, left: 0, right: 0, alignItems: 'center' },
  left: { left: 6, top: '34%', alignItems: 'flex-start' },
  right: { right: 6, top: '34%', alignItems: 'flex-end' },
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  title: { color: colors.white, fontWeight: '900', fontSize: 18, flexShrink: 1, textAlign: 'center' },
  note: { color: 'rgba(255,255,255,0.85)', textAlign: 'center', margin: 24, fontSize: 15 },
  list: { padding: 14, gap: 10, maxWidth: 520, width: '100%', alignSelf: 'center' },
  row: { backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: radius + 2, padding: 14, gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowTitle: { color: colors.white, fontWeight: '900', fontSize: 17 },
  rowLine: { color: 'rgba(255,255,255,0.85)', fontSize: 14 },
  king: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.paper, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  kingText: { color: colors.ink, fontWeight: '900', fontSize: 15 },
  replay: { flex: 1, padding: 12, gap: 10, justifyContent: 'center', maxWidth: 520, width: '100%', alignSelf: 'center' },
  square: { flex: 1, minHeight: 360, maxHeight: 460, backgroundColor: 'rgba(0,0,0,0.18)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  spot: { position: 'absolute', gap: 2 },
  player: { color: 'rgba(255,255,255,0.85)', fontWeight: '700', fontSize: 13, maxWidth: 120 },
  winner: { color: colors.gold, fontWeight: '900' },
  cards: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 12 },
  caption: { color: colors.white, fontWeight: '700', fontSize: 15, textAlign: 'center' },
  stepLine: { color: colors.white, textAlign: 'center', fontWeight: '700' },
  controls: { flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap', paddingBottom: 8 },
});
