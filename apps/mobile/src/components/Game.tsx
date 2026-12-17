import type { CardId, Rank, Seat, SeatPlay, Suit } from '@eighty-points/engine';
import { parseCard, pointsIn, rankLabel } from '@eighty-points/engine';
import type { PublicEvent, TableView } from '@eighty-points/protocol';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { gameLayout } from '../lib/layout';
import { sortHand } from '../lib/cards';
import type { TableConnection } from '../lib/connection';
import { controlsFor, resultHeadline } from '../lib/controls';
import { isPartner, positionOf, type Position } from '../lib/seats';
import { colors, nativeDriver, radius, shadow } from '../theme';
import { SuitIcon } from './art';
import { Avatar } from './Avatar';
import { RevealPanel } from './RevealPanel';
import { Button } from './Button';
import { Card, CardBack, CARD_H, CARD_W } from './Card';
import { Hand } from './Hand';
import { TableTop } from './TableTop';
import { buzz } from '../lib/buzz';
import { useFestive, useWorld } from '../lib/theme';
import { setLang, tr, useLang } from '../lib/lang';
import { SoundButton } from './SoundButton';
import { EmojiFlight, EMOJI_FLIGHT_MS } from './EmojiFlight';
import { SpeechBubble } from './SpeechBubble';
import { EMOJIS } from '../lib/emoji';
import { useAnnouncer, useNudges, usePlayCalls, useQuickLines, useSpeech, type SpokenLine } from './useAnnouncer';
import { QUICK_LINES } from '../lib/announce';

type Props = { table: TableView; me: Seat; isCreator: boolean; last: PublicEvent | null; send: TableConnection['send']; rejected?: number; said?: { seat: Seat; line: number; n: number } | null; reacted?: { seat: Seat; emoji: number; n: number } | null };

const SEATS: Seat[] = [0, 1, 2, 3];
const TRICK_SCALE = 0.82;
/** How long a finished trick stays face up before it is collected and turned over (SPEC: Playing tricks). */
const TRICK_FACE_UP_MS = 1800;

export function Game({ table, me, isCreator, last, send, rejected = 0, said = null, reacted = null }: Props) {
  const lang = useLang();
  const game = table.game!;
  const t = game.table;
  const level = t?.level ?? null;
  const kingSuit = t?.kingSuit ?? null;
  const nameOf = (s: Seat) => table.seats[s]?.name ?? `Seat ${s + 1}`;
  const controls = controlsFor(game, me, nameOf);
  const hand = useMemo(() => sortHand(game.hand, level, kingSuit), [game.hand, level, kingSuit]);
  const [selected, setSelected] = useState<Set<CardId>>(new Set());
  // Test tables: whose cards are laid open ('all', one seat, or none).
  const [peek, setPeek] = useState<Seat | 'all' | null>(null);
  const canPeek = !!table.testMode && !!table.reveal;

  // Drop selections that left the hand; buzz when I'm asked to act or the King suit changes.
  useEffect(() => {
    setSelected((sel) => new Set([...sel].filter((id) => game.hand.includes(id))));
  }, [game.hand]);
  useEffect(() => {
    if (game.prompt) buzz('medium');
  }, [game.prompt]);
  // A strong buzz the moment I can call, so a level card drawn mid-draw isn't missed.
  const canCall = controls.declare.length > 0;
  const callable = useMemo(() => new Set(controls.declare.flat()), [controls.declare.map((o) => o.join()).join('|')]);
  // While I bury, the 8 cards I took from the bottom glow so I can tell them apart.
  const bottomCards = useMemo(() => new Set<CardId>(t?.bottom ?? []), [t?.bottom?.join()]);
  const [muted, setMuted] = useState(false);
  const world = useWorld();
  const { speech, say } = useSpeech(table, muted, world);
  useAnnouncer(table, say);
  usePlayCalls(table, last, say);
  useQuickLines(said, say);
  const [chatOpen, setChatOpen] = useState(false);
  const festive = useFestive();
  useNudges(table, say, world, festive);
  useEffect(() => {
    if (canCall) buzz('strong');
  }, [canCall]);
  useEffect(() => {
    if (last?.type === 'Declared' || last?.type === 'Overturned' || last?.type === 'StrengthenPassed') buzz('strong');
  }, [last]);

  const select = (id: CardId, on: boolean) => {
    setSelected((sel) => {
      if (sel.has(id) === on) return sel;
      // Burying takes exactly 8: a 9th card can't be picked until one is put back.
      if (on && controls.bury && sel.size >= 8) return sel;
      buzz('tick');
      const next = new Set(sel);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  };
  const selectedIds = hand.filter((id) => selected.has(id));
  const selectedPoints = pointsIn(selectedIds.map(parseCard));
  const paused = table.status === 'paused';
  const scored = game.phase === 'scored' || game.phase === 'over';
  // One move per turn: a second tap or a swipe right after Play would reach the server after the
  // turn has passed and come back as "It is not your turn". The lock lifts when a new view arrives.
  const [sentFor, setSentFor] = useState<object | null>(null);
  const waiting = sentFor === game;
  // A refused move (say, an illegal play) brings no new view, so unlock for another try.
  useEffect(() => setSentFor(null), [rejected]);
  const sendMove = (m: { t: 'play' | 'bury'; cardIds: CardId[] }) => {
    if (waiting) return;
    setSentFor(game);
    send(m);
  };
  const submit = () => {
    if (controls.play && selectedIds.length > 0) sendMove({ t: 'play', cardIds: selectedIds });
    else if (controls.bury && selectedIds.length === 8) sendMove({ t: 'bury', cardIds: selectedIds });
  };

  const win = useWindowDimensions();
  const layout = gameLayout(win.width, win.height);
  const tableView = (
    <>
      <Scoreboard table={table} me={me} />
      <TableArea table={table} me={me} max={layout.tableMax} speech={speech} reacted={reacted} onPeek={canPeek ? (s) => setPeek(s) : undefined}>
        {scored && <ResultPanel table={table} me={me} />}
        {table.game!.phase === 'redealPending' && table.game!.redealClaim && <RebelPanel table={table} me={me} canAgree={controls.agreeRedeal} onAgree={() => send({ t: 'agreeRedeal' })} />}
        {chatOpen && (
          <QuickLinePicker
            onPick={(line) => {
              send({ t: 'say', line });
              setChatOpen(false);
            }}
            onEmoji={(emoji) => send({ t: 'react', emoji })}
            onClose={() => setChatOpen(false)}
          />
        )}
      </TableArea>
      {canPeek && peek !== null && <RevealPanel table={table} me={me} only={peek === 'all' ? null : peek} onClose={() => setPeek(null)} />}
    </>
  );
  const controlsView = (
      <View style={styles.controls}>
        <View style={styles.statusLine}>
          <View style={[styles.statusPill, (canCall || controls.play || controls.bury || controls.lastCall || controls.strengthenPrompt || controls.forgiveOrClaim) && styles.statusActive]}>
            <Text style={styles.status} accessibilityLiveRegion="polite">{tr(paused ? 'Paused by the table creator.' : controls.status)}</Text>
          </View>
        </View>
        <View style={styles.statusRow}>
          <SoundButton
            muted={muted}
            setMuted={setMuted}
            voice={table.seats[me]?.voice ?? { kind: 'auto', pitch: 'normal' }}
            onVoice={(v) => send({ t: 'voice', ...v })}
            onTest={() => say(me, tr('This is my voice. Your turn!'), 'chat')}
          />
          <Button small kind="ghost" title={lang === 'zh' ? 'EN' : '中'} onPress={() => setLang(lang === 'zh' ? 'en' : 'zh')} />
          <Button small kind="ghost" title="💬" onPress={() => setChatOpen((o) => !o)} />
          {canPeek && <Button small kind="ghost" title={tr(peek === 'all' ? 'Hide hands' : 'Show hands')} onPress={() => setPeek((p) => (p === 'all' ? null : 'all'))} />}
          {isCreator && table.status === 'playing' && !scored && <Button small kind="ghost" title={tr('Pause')} onPress={() => send({ t: 'pause' })} />}
          {isCreator && paused && <Button small title={tr('Resume')} onPress={() => send({ t: 'resume' })} />}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.buttons}>
          {controls.declare.map((opt) => {
            const c = parseCard(opt[0]!);
            return (
              <Button
                key={opt.join()}
                title={tr(opt.length === 2 ? 'Pair' : 'Declare')}
                icon={c.kind === 'normal' ? <SuitIcon suit={c.suit} size={16} /> : undefined}
                onPress={() => send({ t: 'declare', cardIds: opt })}
              />
            );
          })}
          {controls.strengthenPrompt && (
            <>
              <Button
                title={tr('Strengthen')}
                disabled={!controls.strengthenWith}
                onPress={() => controls.strengthenWith && send({ t: 'strengthen', cardId: controls.strengthenWith })}
              />
              <Button title={tr('Let it go')} kind="secondary" onPress={() => send({ t: 'pass' })} />
            </>
          )}
          {controls.lastCall && <Button title={tr('Pass')} kind="secondary" onPress={() => send({ t: 'pass' })} />}
          {controls.bury && (
            <Button
              title={tr(`Bury ${selectedIds.length}/8${selectedPoints ? ` · ${selectedPoints} pts` : ''}`)}
              disabled={selectedIds.length !== 8 || waiting}
              onPress={() => sendMove({ t: 'bury', cardIds: selectedIds })}
            />
          )}
          {controls.play && <Button title={tr('Play')} disabled={selectedIds.length === 0 || waiting} onPress={() => sendMove({ t: 'play', cardIds: selectedIds })} />}
          {controls.forgiveOrClaim && (
            <>
              <Button title={tr('Forgive')} kind="secondary" onPress={() => send({ t: 'forgive' })} />
              <Button title={tr('Take the win')} onPress={() => send({ t: 'claim' })} />
            </>
          )}
          {controls.rebel && <Button title={tr('Rebel (redeal)')} kind="danger" onPress={() => send({ t: 'rebel' })} />}
          {controls.agreeRedeal && <Button title={tr('Agree, redeal')} onPress={() => send({ t: 'agreeRedeal' })} />}
          {controls.nextHand && <Button title={tr('Next hand')} onPress={() => send({ t: 'nextHand' })} />}
          {scored && <Button title={tr('History')} kind="secondary" onPress={() => router.push(`/history/${table.code}`)} />}
        </ScrollView>
        {controls.bury && selectedPoints > 0 && (
          <Text style={styles.warn}>{tr('Buried points count double or more if the other team wins the last trick.')}</Text>
        )}
      </View>
  );
  const handView = !scored && (
        <Hand
          scale={layout.handScale}
          cards={hand}
          level={level}
          kingSuit={kingSuit}
          selected={selected}
          onHover={() => buzz('tick')}
          glow={controls.bury ? bottomCards : callable}
          {...(controls.play || controls.bury ? { onSelect: select, onSwipeUp: submit } : {})}
        />
  );

  if (layout.landscape) {
    return (
      <View style={[styles.screen, styles.sideBySide]}>
        <View style={{ width: layout.tableColumn }}>{tableView}</View>
        <View style={styles.handColumn}>
          {controlsView}
          {handView}
        </View>
      </View>
    );
  }
  return (
    <View style={styles.screen}>
      {tableView}
      {controlsView}
      {handView}
    </View>
  );
}

function Scoreboard({ table, me }: { table: TableView; me: Seat }) {
  const game = table.game!;
  const t = game.table;
  const us = me % 2;
  const hostTeam = t?.hostSeat != null ? t.hostSeat % 2 : null;
  const team = (n: number) => (
    <View style={[styles.teamPill, { borderColor: n === us ? colors.us : colors.them }]}>
      <Text style={[styles.teamName, { color: n === us ? colors.us : colors.them }]}>{tr(n === us ? 'Us' : 'Them')}</Text>
      <Text style={styles.teamLevel}>{rankLabel(game.teams[n]!.level)}</Text>
      {hostTeam === n && <Text style={styles.hostTag}>{tr('host')}</Text>}
    </View>
  );
  return (
    <View>
    <Text style={styles.tableCode} accessibilityLabel={tr(`Table code ${table.code}`)}>
      {table.testMode && <Text style={styles.testBadge}>🧪 {tr('TEST TABLE')} · </Text>}
      {tr(`Table code ${table.code.slice(0, 3)} ${table.code.slice(3)}`)}
    </Text>
    <View style={styles.scoreboard}>
      {team(us)}
      <View style={styles.kingChip} accessibilityLabel={tr(t?.kingSuit ? `Playing ${t.level}, King suit ${t.kingSuit}` : 'No King suit yet')}>
        <Text style={styles.kingLabel}>{tr('KING')}</Text>
        <Text style={styles.kingRank}>{t?.level ? rankLabel(t.level) : '?'}</Text>
        {t?.kingSuit ? <SuitIcon suit={t.kingSuit} size={18} /> : <Text style={styles.kingRank}>–</Text>}
      </View>
      {team(1 - us)}
    </View>
    </View>
  );
}

/** Offsets from the table centre where each seat's played cards land, and where seats sit. */
const PLAY_OFFSET: Record<Position, { x: number; y: number }> = {
  bottom: { x: 0, y: 72 },
  top: { x: 0, y: -62 },
  left: { x: -88, y: 4 },
  right: { x: 88, y: 4 },
};

function TableArea({ table, me, max = 290, speech, reacted, onPeek, children }: { table: TableView; me: Seat; max?: number; speech?: SpokenLine | null; reacted?: { seat: Seat; emoji: number; n: number } | null; onPeek?: (s: Seat) => void; children?: ReactNode }) {
  const flights = useFlights(reacted ?? null);
  const world = useWorld();
  const festive = useFestive();
  const [size, setSize] = useState({ w: 360, h: 360 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const game = table.game!;
  const t = game.table;
  const cx = size.w / 2;
  const cy = size.h / 2 + 10;
  // The call stays on show until the bottom is buried, so everyone sees which cards set the King suit.
  const drawing = t && (t.phase === 'drawing' || t.phase === 'finalCall' || t.phase === 'bottom');
  const d = Math.max(180, Math.min(size.w - 150, size.h - 60, max));

  return (
    <View style={styles.tableArea} onLayout={onLayout}>
      <View style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2 }} pointerEvents="none">
        <TableTop size={d} />
      </View>
      {SEATS.filter((s) => s !== me).map((s) => {
        const pos = positionOf(s, me);
        const info = table.seats[s]!;
        const style = pos === 'top' ? { top: 0, left: cx - 42 } : pos === 'left' ? { left: 4, top: cy - 70 } : { right: 4, top: cy - 70 };
        const active =
          game.phase === 'hand' &&
          !!t &&
          ((t.phase === 'playing' && t.turn === s) ||
            (t.pendingOverturn !== null && t.declaration?.seat === s) ||
            (t.phase === 'bottom' && t.hostSeat === s));
        return (
          <Pressable key={s} style={[styles.seat, style]} disabled={!onPeek} onPress={() => onPeek?.(s)} accessibilityRole={onPeek ? 'button' : undefined} accessibilityHint={onPeek ? tr('Shows this player\'s cards') : undefined}>
            <Avatar
              name={info.name ?? '?'}
              figure={info.figure}
              seat={s}
              team={isPartner(s, me) ? 'us' : 'them'}
              host={t?.hostSeat === s}
              active={active}
              away={!info.connected}
              cards={t?.cardCounts[s] ?? 0}
            />
          </Pressable>
        );
      })}
      {/* Me, in the bottom-left corner, clear of the cards played in front of me. */}
      <View style={[styles.seat, { left: 4, bottom: 0 }]}>
        <Avatar
          name={table.seats[me]?.name ?? '?'}
          label={tr('You')}
          figure={table.seats[me]?.figure}
          seat={me}
          team="us"
          host={t?.hostSeat === me}
          active={game.phase === 'hand' && !!t && ((t.phase === 'playing' && t.turn === me) || (t.phase === 'bottom' && t.hostSeat === me))}
          size={40}
        />
      </View>
      {t && t.pointPile.seat !== null && t.pointPile.cardIds.length > 0 && (
        <PointPile cardIds={t.pointPile.cardIds} points={t.opponentsPoints ?? 0} pos={positionOf(t.pointPile.seat, me)} cx={cx} cy={cy} level={t.level} kingSuit={t.kingSuit} />
      )}
      {drawing && t && <DrawCenter table={table} cx={cx} cy={cy} />}
      {drawing && t && <CallCards table={table} me={me} cx={cx} cy={cy} />}
      {t && !drawing && <TrickArea table={table} me={me} cx={cx} cy={cy} />}
      {flights.map((f) => (
        <EmojiFlight key={f.n} emoji={f.emoji} pos={positionOf(f.seat, me)} w={size.w} h={size.h} cx={cx} cy={cy} />
      ))}
      {speech && <SpeechBubble key={speech.id} text={speech.text} kind={speech.kind} pos={positionOf(speech.seat, me)} cx={cx} cy={cy} world={world} festive={festive} />}
      {children && <View style={styles.overlay}>{children}</View>}
    </View>
  );
}

/**
 * The point cards (5, 10, K) the non-host side has won, face up by the first of them to score, with the total.
 * Cards overlap so only each card's rank and suit strip shows.
 */
function PointPile({ cardIds, points, pos, cx, cy, level, kingSuit }: { cardIds: CardId[]; points: number; pos: Position; cx: number; cy: number; level: Rank | null; kingSuit: Suit | null }) {
  const sorted = useMemo(() => sortHand(cardIds, level, kingSuit), [cardIds.join(), level, kingSuit]);
  const scale = 0.5;
  const step = 15 * scale + 6;
  const perRow = pos === 'left' || pos === 'right' ? 6 : 12;
  const rows: CardId[][] = [];
  for (let i = 0; i < sorted.length; i += perRow) rows.push(sorted.slice(i, i + perRow));
  const where =
    pos === 'top' ? { top: 104, left: cx + 46 }
      : pos === 'left' ? { left: 4, top: cy + 30 }
        : pos === 'right' ? { right: 4, top: cy + 30, alignItems: 'flex-end' as const }
          : { left: 58, bottom: 4 };
  return (
    <View style={[styles.pointPile, where]} pointerEvents="none" accessibilityLabel={tr(`Points won by the other side: ${points}`)}>
      <View style={styles.pointPileBadge}><Text style={styles.pointPileText}>{points}</Text></View>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', height: CARD_H * scale * 0.62, overflow: 'hidden' }}>
          {row.map((id, i) => (
            <View key={id} style={{ marginLeft: i === 0 ? 0 : step - CARD_W * scale }}>
              <Card id={id} level={level} kingSuit={kingSuit} scale={scale} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Emoji in flight: each throw stays on the table until its animation ends, so quick throws overlap. */
function useFlights(reacted: { seat: Seat; emoji: number; n: number } | null) {
  const [flights, setFlights] = useState<{ seat: Seat; emoji: number; n: number }[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (!reacted) return;
    const f = reacted;
    setFlights((fs) => [...fs.slice(-5), f]);
    // Each throw clears itself when its flight ends, even if another arrives first.
    timers.current.push(setTimeout(() => setFlights((fs) => fs.filter((x) => x.n !== f.n)), EMOJI_FLIGHT_MS));
  }, [reacted?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  return flights;
}

/** The ready-made lines: tap one and everyone at the table sees and hears it. */
function QuickLinePicker({ onPick, onEmoji, onClose }: { onPick: (line: number) => void; onEmoji: (emoji: number) => void; onClose: () => void }) {
  return (
    <View style={styles.picker}>
      <View style={styles.emojiGrid}>
        {EMOJIS.map((e, i) => (
          <Pressable key={i} style={styles.emojiKey} onPress={() => onEmoji(i)} accessibilityRole="button" accessibilityLabel={e.char}>
            <Text style={styles.emojiChar}>{e.char}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.pickerList}>
        {QUICK_LINES.map((line, i) => (
          <Pressable key={i} style={styles.pickerItem} onPress={() => onPick(i)} accessibilityRole="button">
            <Text style={styles.pickerText}>{tr(line)}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Button small kind="ghost" title={tr('Close')} onPress={onClose} />
    </View>
  );
}

function DrawCenter({ table, cx, cy }: { table: TableView; cx: number; cy: number }) {
  const t = table.game!.table!;
  const left = 100 - t.drawn;
  const caption = useCallCaption(table);
  return (
    <View style={[styles.centerBox, { left: cx - 80, top: cy - 78 }]} pointerEvents="none">
      {left > 0 && (
        <View style={styles.deck}>
          {[2, 1, 0].map((i) => (
            <View key={i} style={{ position: 'absolute', left: i * 2, top: -i * 2 }}>
              <CardBack scale={0.8} />
            </View>
          ))}
        </View>
      )}
      <Text style={styles.centerText}>{tr(left > 0 ? `${left} cards left to draw` : t.phase === 'bottom' ? `${table.seats[t.hostSeat!]!.name} takes the bottom` : 'All cards drawn')}</Text>
      {caption && <Text style={[styles.centerText, styles.callCaption]}>{tr(caption)}</Text>}
    </View>
  );
}

/** The line under the deck that says who called and who overturned whom. */
function useCallCaption(table: TableView): string | null {
  const t = table.game!.table!;
  const first = useRef<Seat | null>(null);
  const d = t.declaration;
  if (!d) first.current = null;
  else if (first.current === null) first.current = d.seat;
  const name = (s: Seat) => table.seats[s]!.name;
  if (t.pendingOverturn && d) return `${name(t.pendingOverturn.seat)} tries to overturn with a pair! ${name(d.seat)}, can you hold on?`;
  if (!d) return null;
  if (first.current !== null && first.current !== d.seat) return `${name(d.seat)} overturned ${name(first.current)}'s call! Sorry, ${name(first.current)}!`;
  return d.cardIds.length === 2 ? `${name(d.seat)} set the King suit with a pair` : `${name(d.seat)} declared`;
}

/** Where calling cards lie: a little further out than played cards, clear of the deck and its caption. */
const CALL_OFFSET: Record<Position, { x: number; y: number }> = {
  bottom: { x: 0, y: 96 },
  top: { x: 0, y: -84 },
  left: { x: -112, y: 4 },
  right: { x: 112, y: 4 },
};

/** The calling cards, laid on the table in front of the player who showed them, as if played. */
function CallCards({ table, me, cx, cy }: { table: TableView; me: Seat; cx: number; cy: number }) {
  const t = table.game!.table!;
  const shown: SeatPlay[] = [];
  if (t.declaration) shown.push({ seat: t.declaration.seat, cardIds: t.declaration.cardIds });
  if (t.pendingOverturn) shown.push({ seat: t.pendingOverturn.seat, cardIds: t.pendingOverturn.cardIds });
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {shown.map((p) => {
        const pos = positionOf(p.seat, me);
        const off = CALL_OFFSET[pos];
        return (
          <View key={`${p.seat}-${p.cardIds.join()}`} style={[styles.play, { left: cx + off.x - 90, top: cy + off.y - (CARD_H * TRICK_SCALE) / 2 }]}>
            <PlayedCards play={p} from={pos} winner={false} level={t.level} kingSuit={t.kingSuit} />
          </View>
        );
      })}
    </View>
  );
}

function TrickArea({ table, me, cx, cy }: { table: TableView; me: Seat; cx: number; cy: number }) {
  const t = table.game!.table!;
  const finished = t.trick.length === 0 ? t.lastTrick : null;
  const key = finished ? JSON.stringify(finished.plays) : '';
  const [down, setDown] = useState<string | null>(null);
  const collect = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!key) return;
    collect.setValue(0);
    const timer = setTimeout(() => {
      Animated.timing(collect, { toValue: 1, duration: 280, useNativeDriver: nativeDriver }).start(() => setDown(key));
    }, TRICK_FACE_UP_MS);
    return () => clearTimeout(timer);
  }, [key, collect]);

  const faceDown = finished !== null && down === key;
  const plays: SeatPlay[] = t.trick.length > 0 ? t.trick : faceDown ? [] : (finished?.plays ?? []);
  const winnerPos = finished ? positionOf(finished.winner, me) : null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {plays.map((p) => {
        const pos = positionOf(p.seat, me);
        const off = PLAY_OFFSET[pos];
        const target = winnerPos ? PLAY_OFFSET[winnerPos] : off;
        const collecting = finished
          ? {
              opacity: collect.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
              transform: [
                { translateX: collect.interpolate({ inputRange: [0, 1], outputRange: [0, (target.x - off.x) * 0.8] }) },
                { translateY: collect.interpolate({ inputRange: [0, 1], outputRange: [0, (target.y - off.y) * 0.8] }) },
              ],
            }
          : null;
        return (
          <Animated.View key={`${p.seat}-${p.cardIds.join()}`} style={[styles.play, { left: cx + off.x - 90, top: cy + off.y - (CARD_H * TRICK_SCALE) / 2 }, collecting]}>
            <PlayedCards play={p} from={pos} winner={finished?.winner === p.seat} level={t.level} kingSuit={t.kingSuit} />
          </Animated.View>
        );
      })}
      {finished && faceDown && winnerPos && (
        <View
          style={[styles.play, { left: cx + PLAY_OFFSET[winnerPos].x - 90, top: cy + PLAY_OFFSET[winnerPos].y - 30 }]}
          accessibilityLabel={`${table.seats[finished.winner]!.name} took the trick`}
        >
          <View style={styles.pile}>
            <View style={{ position: 'absolute', left: 3, top: -3, transform: [{ rotate: '8deg' }] }}>
              <CardBack scale={0.6} />
            </View>
            <CardBack scale={0.6} />
          </View>
          <Text style={styles.tookIt}>{table.seats[finished.winner]!.name} took it</Text>
        </View>
      )}
    </View>
  );
}

/** One seat's play, sliding in from that seat. */
function PlayedCards({ play, from, winner, level, kingSuit }: { play: SeatPlay; from: Position; winner: boolean; level: Rank | null; kingSuit: Suit | null }) {
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 220, useNativeDriver: nativeDriver }).start();
  }, [enter]);
  const d = { bottom: { x: 0, y: 60 }, top: { x: 0, y: -40 }, left: { x: -50, y: 0 }, right: { x: 50, y: 0 } }[from];
  const n = play.cardIds.length;
  const overlap = n > 3 ? -CARD_W * TRICK_SCALE * 0.55 : -CARD_W * TRICK_SCALE * 0.3;
  return (
    <Animated.View
      style={[
        styles.playRow,
        winner && styles.winner,
        {
          opacity: enter,
          transform: [
            { translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [d.x, 0] }) },
            { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [d.y, 0] }) },
          ],
        },
      ]}
    >
      {play.cardIds.map((id, i) => (
        <View key={id} style={{ marginLeft: i === 0 ? 0 : overlap }}>
          <Card id={id} level={level} kingSuit={kingSuit} scale={TRICK_SCALE} />
        </View>
      ))}
    </Animated.View>
  );
}

function ResultPanel({ table, me }: { table: TableView; me: Seat }) {
  const r = table.game!.lastResult;
  if (!r) return null;
  const us = me % 2;
  const won = table.game!.phase === 'over' ? table.game!.winner === us : null;
  const good = won ?? ((r.hostTeam === us) === r.hostTeamKeeps);
  return (
    <View style={[styles.result, shadow]}>
      <Text style={[styles.resultTitle, { color: good ? '#1b7f4b' : colors.danger }]}>
        {tr(won === null ? resultHeadline(r, me) : won ? 'Your team won the game!' : 'The other team won the game')}
      </Text>
      <View style={styles.resultRow}>
        <Stat label={tr(r.hostTeam === us ? "Their points" : "Our points")} value={String(r.opponentsPoints)} />
        <Stat label={tr('Us')} value={rankLabel(r.levels[us]!)} />
        <Stat label={tr('Them')} value={rankLabel(r.levels[1 - us]!)} />
      </View>
      <Text style={styles.resultLine}>
        {r.multiplier > 0 ? tr(`Includes the bottom: ${r.bottomPoints} × ${r.multiplier}. `) : ''}
        {r.steps ? tr(`Levels +${r.steps}. `) : ''}
        {r.dragged ? tr('Dragged down. ') : ''}
        {tr(`Next host: ${table.seats[r.nextHost]!.name}.`)}
      </Text>
      {r.buried.length > 0 && (
        <>
          <Text style={styles.resultLabel}>{tr('The bottom')}</Text>
          <View style={styles.playRow}>
            {r.buried.map((id, i) => (
              <View key={id} style={{ marginLeft: i === 0 ? 0 : -18 }}>
                <Card id={id} level={null} kingSuit={null} scale={0.7} />
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

/** A poor man's rebellion: the rebel's 25 cards face up for everyone to check, and who has agreed to the redeal. */
function RebelPanel({ table, me, canAgree, onAgree }: { table: TableView; me: Seat; canAgree: boolean; onAgree: () => void }) {
  const g = table.game!;
  const claim = g.redealClaim!;
  const sorted = useMemo(() => sortHand(claim.cardIds, null, null), [claim.cardIds.join()]);
  const rows: CardId[][] = [];
  for (let i = 0; i < sorted.length; i += 9) rows.push(sorted.slice(i, i + 9));
  const name = (s: Seat) => (s === me ? tr('You') : table.seats[s]?.name ?? '?');
  return (
    <View style={[styles.result, shadow]}>
      <Text style={[styles.resultTitle, { color: colors.danger }]}>{tr(claim.seat === me ? `You rebel: ${claim.points} points` : `${name(claim.seat)} rebels: ${claim.points} points`)}</Text>
      <Text style={styles.resultLine}>{tr(`Poor hand: under ${g.config.poorManThreshold} points. Everyone checks, then the cards are redealt.`)}</Text>
      {rows.map((row, ri) => (
        <View key={ri} style={styles.playRow}>
          {row.map((id, i) => (
            <View key={id} style={{ marginLeft: i === 0 ? 0 : -22 }}>
              <Card id={id} level={null} kingSuit={null} scale={0.62} />
            </View>
          ))}
        </View>
      ))}
      <View style={styles.resultRow}>
        {([0, 1, 2, 3] as Seat[]).filter((s) => s !== claim.seat).map((s) => (
          <Text key={s} style={styles.resultLine}>
            {claim.agreed.includes(s) ? '✅' : '⏳'} {name(s)} · {tr(claim.agreed.includes(s) ? 'agreed' : 'waiting')}
          </Text>
        ))}
      </View>
      {canAgree && <Button title={tr('Agree, redeal')} onPress={onAgree} />}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  sideBySide: { flexDirection: 'row' },
  handColumn: { flex: 1, justifyContent: 'flex-end' },
  testBadge: { color: '#ffd84a', fontWeight: '900' },
  tableCode: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textAlign: 'center', paddingTop: 4 },
  scoreboard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 2, paddingBottom: 8 },
  teamPill: { flexDirection: 'row', alignItems: 'baseline', gap: 6, backgroundColor: colors.glass, borderWidth: 1.5, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 5, minWidth: 92 },
  teamName: { fontWeight: '800', fontSize: 13 },
  teamLevel: { color: colors.white, fontWeight: '900', fontSize: 20 },
  hostTag: { color: colors.gold, fontWeight: '800', fontSize: 11 },
  kingChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.paper, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 6, ...shadow },
  kingLabel: { fontSize: 10, fontWeight: '900', color: colors.goldDark, letterSpacing: 1 },
  kingRank: { fontSize: 18, fontWeight: '900', color: colors.ink },
  tableArea: { flex: 1, position: 'relative', minHeight: 300 },
  seat: { position: 'absolute' },
  pointPile: { position: 'absolute', gap: 2, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 8, padding: 4 },
  pointPileBadge: { alignSelf: 'flex-start', backgroundColor: colors.them, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  pointPileText: { color: colors.white, fontWeight: '900', fontSize: 12 },
  centerBox: { position: 'absolute', width: 160, alignItems: 'center', gap: 6 },
  deck: { width: CARD_W * 0.8 + 6, height: CARD_H * 0.8 + 6 },
  centerText: { color: 'rgba(255,255,255,0.9)', fontWeight: '700', textAlign: 'center' },
  bubble: { position: 'absolute', maxWidth: 170, backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6, ...shadow, zIndex: 60, elevation: 12 },
  bubbleText: { color: '#222', fontWeight: '700', fontSize: 13 },
  tail: { position: 'absolute', width: 12, height: 12, backgroundColor: '#fff', transform: [{ rotate: '45deg' }] },
  tailBottom: { bottom: -5, left: 18 },
  tailLeft: { left: -5, top: 10 },
  tailRight: { bottom: -5, right: 18 },
  picker: { backgroundColor: 'rgba(20,40,30,0.95)', borderRadius: 16, padding: 10, maxHeight: 300, width: 280, alignSelf: 'center', gap: 6 },
  pickerList: { gap: 6 },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 2, paddingBottom: 4 },
  emojiKey: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.12)' },
  emojiChar: { fontSize: 24 },
  pickerItem: { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  pickerText: { color: '#222', fontWeight: '600' },
  callCaption: { color: colors.gold, fontSize: 13 },
  play: { position: 'absolute', width: 180, alignItems: 'center' },
  playRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  winner: { borderRadius: 8, shadowColor: colors.gold, shadowOpacity: 0.9, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
  pile: { width: CARD_W * 0.6 + 6, height: CARD_H * 0.6 },
  tookIt: { marginTop: 4, color: colors.white, fontWeight: '700', fontSize: 12 },
  controls: { paddingHorizontal: 12, gap: 6, paddingBottom: 2 },
  statusLine: { alignSelf: 'stretch', paddingHorizontal: 8 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap' },
  statusPill: { backgroundColor: colors.glass, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6, alignSelf: 'stretch' },
  statusActive: { backgroundColor: 'rgba(242,193,78,0.25)', borderWidth: 1, borderColor: colors.gold },
  status: { color: colors.white, fontWeight: '700', textAlign: 'center' },
  buttons: { gap: 10, paddingVertical: 6, paddingHorizontal: 4, flexGrow: 1, justifyContent: 'center' },
  warn: { color: '#ffd7a0', textAlign: 'center', fontSize: 12 },
  overlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 14 },
  result: { padding: 16, borderRadius: radius + 4, backgroundColor: colors.paper, gap: 10, maxWidth: 440, width: '100%', alignSelf: 'center' },
  resultTitle: { fontSize: 20, fontWeight: '900' },
  resultRow: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '900', color: colors.ink },
  statLabel: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  resultLine: { color: colors.ink },
  resultLabel: { color: colors.muted, fontWeight: '700', fontSize: 12 },
});
