import type { Seat } from '@eighty-points/engine';
import { rankLabel } from '@eighty-points/engine';
import type { TableView } from '@eighty-points/protocol';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { resultHeadline } from '../lib/controls';
import { tr } from '../lib/lang';
import { useFestive, useHoliday, useWorld } from '../lib/theme';
import { HolidayTop, type Holiday } from './holidays';
import type { WorldId } from '../lib/themes';
import { nativeDriver, radius, shadow } from '../theme';
import { Card } from './Card';
import { Lights, XMAS } from './festive';

/** Each world's result screen: a two-colour backdrop, an accent, lettering and the confetti it throws. */
type Look = { top: string; bottom: string; accent: string; font?: string; confetti: string[] };

const LOOKS: Record<WorldId, Look> = {
  classic: { top: '#24336e', bottom: '#0a1026', accent: '#ffe28a', confetti: ['🌙', '✨', '🍉', '⭐', '🪭', '🎉'] },
  threekingdoms: { top: '#9b2323', bottom: '#3f0909', accent: '#f2c14e', font: 'serif', confetti: ['⚔️', '🏮', '🐉', '🪭', '⭐'] },
  squad: { top: '#56633a', bottom: '#222a12', accent: '#e8d36a', font: 'monospace', confetti: ['🎖️', '📻', '⭐', '🪖', '🎉'] },
  watermargin: { top: '#3d5246', bottom: '#141413', accent: '#e0b25a', font: 'serif', confetti: ['🍶', '🌊', '🏴', '🥋', '⭐'] },
  redchamber: { top: '#c8443a', bottom: '#5e1422', accent: '#ffd3dc', font: 'serif', confetti: ['🌸', '🌺', '🪭', '🎐', '✨'] },
  journeywest: { top: '#d39a2f', bottom: '#6e2f0a', accent: '#fff1b8', font: 'serif', confetti: ['☁️', '🐒', '🍑', '🔥', '✨'] },
  foursymbols: { top: '#2e6f66', bottom: '#14221f', accent: '#f2d98b', font: 'serif', confetti: ['🐉', '🐅', '🔥', '🐢', '☯️'] },
  immortals: { top: '#2f7fa0', bottom: '#0f2f44', accent: '#ffe7a3', font: 'serif', confetti: ['🍑', '🌊', '☁️', '🪷', '🎋'] },
  beauties: { top: '#d06a8a', bottom: '#5a1a36', accent: '#ffe3ec', font: 'serif', confetti: ['🌸', '🌙', '🐟', '🪿', '✨'] },
  tangpoets: { top: '#5a5248', bottom: '#1d1a18', accent: '#f2e6c4', font: 'serif', confetti: ['🖌️', '🌙', '🍶', '📜', '🍂'] },
  liaozhai: { top: '#2f4a3c', bottom: '#0b1510', accent: '#cfe8d6', font: 'serif', confetti: ['🏮', '🦊', '👻', '🌙', '🕯️'] },
};

const CHRISTMAS: Pick<Look, 'top' | 'bottom' | 'confetti'> = {
  top: XMAS.redDark,
  bottom: XMAS.greenDark,
  confetti: ['🎄', '🎁', '❄️', '⭐', '🔔'],
};

const HOLIDAY: Record<Holiday, Pick<Look, 'top' | 'bottom' | 'confetti'>> = {
  spring: { top: '#c0262d', bottom: '#6e0d12', confetti: ['🧧', '🏮', '🧨', '🌸', '✨'] },
  midautumn: { top: '#1f2a5a', bottom: '#0a0f26', confetti: ['🥮', '🌕', '🐇', '🏮', '✨'] },
};

type ShownLook = Look & { festive: boolean; holiday: Holiday | null };

function useLook(): ShownLook {
  const world = useWorld();
  const festive = useFestive();
  const holiday = useHoliday();
  const base = LOOKS[world] ?? LOOKS.classic;
  if (festive) return { ...base, ...CHRISTMAS, festive, holiday };
  if (holiday) return { ...base, ...HOLIDAY[holiday], festive, holiday };
  return { ...base, festive, holiday };
}

/**
 * What a hand's end looks like: the result on a backdrop in the table's world (red and green at
 * Christmas), a medal for every hand each side has won, and confetti for the side that just won.
 * When the game is over, the winning team gets a trophy.
 */
export function ResultPanel({ table, me }: { table: TableView; me: Seat }) {
  const g = table.game!;
  const r = g.lastResult;
  const look = useLook();
  if (!r) return null;
  const us = me % 2;
  const over = g.phase === 'over';
  const won = over ? g.winner === us : null;
  const handWon = (r.hostTeam === us) === r.hostTeamKeeps;
  const cheer = won ?? handWon;
  const medals = g.handsWon ?? [0, 0];
  const font = look.font ? { fontFamily: look.font } : null;
  const winners = over && g.winner !== null
    ? ([0, 1, 2, 3] as Seat[]).filter((s) => s % 2 === g.winner).map((s) => (s === me ? tr('You') : table.seats[s]?.name ?? '?'))
    : [];

  return (
    <View style={[styles.panel, shadow]}>
      <Backdrop look={look} />
      {cheer && <Confetti emojis={look.confetti} count={over ? 26 : 16} />}
      <View style={[styles.body, (look.festive || look.holiday === 'spring') && { paddingTop: 22 }]}>
        {over && <Trophy happy={!!won} accent={look.accent} />}
        <Text style={[styles.title, font, { color: cheer ? look.accent : '#ffffff' }]}>
          {tr(won === null ? resultHeadline(r, me) : won ? 'Your team won the game!' : 'The other team won the game')}
        </Text>
        {winners.length > 0 && <Text style={[styles.line, font, styles.center]}>{tr(`Champions: ${winners.join(' & ')}`)}</Text>}

        <View style={styles.medalRow}>
          <MedalTally label={tr('Us')} count={medals[us]!} accent={look.accent} glow={over ? !!won : handWon} />
          <MedalTally label={tr('Them')} count={medals[1 - us]!} accent={look.accent} glow={over ? !won : !handWon} />
        </View>

        <View style={styles.statRow}>
          <Stat label={tr(r.hostTeam === us ? 'Their points' : 'Our points')} value={String(r.opponentsPoints)} font={font} />
          <Stat label={tr('Us')} value={rankLabel(r.levels[us]!)} font={font} />
          <Stat label={tr('Them')} value={rankLabel(r.levels[1 - us]!)} font={font} />
        </View>
        <Text style={[styles.line, font]}>
          {r.multiplier > 0 ? tr(`Includes the bottom: ${r.bottomPoints} × ${r.multiplier}. `) : ''}
          {r.steps ? tr(`Levels +${r.steps}. `) : ''}
          {r.dragged ? tr('Dragged down. ') : ''}
          {over ? '' : tr(`Next host: ${table.seats[r.nextHost]!.name}.`)}
        </Text>
        {r.buried.length > 0 && (
          <>
            <Text style={styles.label}>{tr('The bottom')}</Text>
            <View style={styles.cards}>
              {r.buried.map((id, i) => (
                <View key={id} style={{ marginLeft: i === 0 ? 0 : -18 }}>
                  <Card id={id} level={null} kingSuit={null} scale={0.7} />
                </View>
              ))}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

function Stat({ label, value, font }: { label: string; value: string; font: { fontFamily: string } | null }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, font]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** A side's medals: one 🏅 per hand won, folded into "🏅 × n" past eight. */
function MedalTally({ label, count, accent, glow }: { label: string; count: number; accent: string; glow: boolean }) {
  const shown = Math.min(count, 8);
  return (
    <View style={[styles.tally, glow && { borderColor: accent, backgroundColor: 'rgba(255,255,255,0.16)' }]}>
      <Text style={styles.tallyLabel}>{label}</Text>
      <View style={styles.medals}>
        {count === 0 ? <Text style={styles.noMedal}>—</Text> : Array.from({ length: shown }, (_, i) => <Text key={i} style={styles.medal}>🏅</Text>)}
      </View>
      <Text style={[styles.tallyCount, { color: accent }]}>{tr(`${count} won`)}</Text>
    </View>
  );
}

/** The two-colour backdrop, with a soft glow at the top and lights along it at Christmas. */
function Backdrop({ look }: { look: ShownLook }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout} pointerEvents="none">
      {size.w > 0 && (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={look.top} />
              <Stop offset="1" stopColor={look.bottom} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={size.w} height={size.h} fill="url(#bg)" />
          <Ellipse cx={size.w / 2} cy={0} rx={size.w * 0.6} ry={70} fill="#ffffff" opacity={0.1} />
        </Svg>
      )}
      {size.w > 0 && look.festive && <Lights width={size.w} />}
      {size.w > 0 && look.holiday && <HolidayTop width={size.w} kind={look.holiday} />}
    </View>
  );
}

/** A gold cup that bounces in; the losing side sees it smaller and dimmed. */
function Trophy({ happy, accent }: { happy: boolean; accent: string }) {
  const s = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(s, { toValue: 1, friction: 4, tension: 60, useNativeDriver: nativeDriver }).start();
    if (!happy) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wobble, { toValue: 1, duration: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: nativeDriver }),
        Animated.timing(wobble, { toValue: -1, duration: 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: nativeDriver }),
        Animated.timing(wobble, { toValue: 0, duration: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: nativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [s, wobble, happy]);
  const size = happy ? 96 : 64;
  return (
    <Animated.View
      style={{
        alignSelf: 'center',
        opacity: happy ? 1 : 0.55,
        transform: [{ scale: s }, { rotate: wobble.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] }) }],
      }}
      accessibilityLabel={tr('Trophy')}
    >
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path d="M14 10 Q2 10 4 22 Q6 32 18 32" stroke="#c9952b" strokeWidth={4} fill="none" />
        <Path d="M50 10 Q62 10 60 22 Q58 32 46 32" stroke="#c9952b" strokeWidth={4} fill="none" />
        <Path d="M14 6 H50 V20 Q50 38 32 40 Q14 38 14 20 Z" fill="#f2c14e" stroke="#a8761c" strokeWidth={1.5} />
        <Path d="M20 10 V20 Q20 30 28 34" stroke="#fff6cf" strokeWidth={3} fill="none" opacity={0.7} />
        <Rect x={28} y={40} width={8} height={9} fill="#d9a63a" />
        <Rect x={20} y={49} width={24} height={6} rx={2} fill="#a8761c" />
        <Rect x={16} y={55} width={32} height={6} rx={2} fill="#6b4a12" />
        <Path d="M32 13 L34.4 18 L40 18.6 L35.8 22.2 L37 27.6 L32 24.8 L27 27.6 L28.2 22.2 L24 18.6 L29.6 18 Z" fill={accent} stroke="#a8761c" strokeWidth={0.8} />
      </Svg>
    </Animated.View>
  );
}

/** Confetti from the world (or Christmas) falling through the panel. */
function Confetti({ emojis, count }: { emojis: string[]; count: number }) {
  const bits = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      emoji: emojis[i % emojis.length]!,
      x: ((i * 41) % 100) / 100,
      delay: (i * 233) % 2200,
      duration: 2600 + ((i * 577) % 1800),
      spin: (i % 2 ? 1 : -1) * (180 + ((i * 53) % 260)),
      size: 14 + ((i * 7) % 10),
    })),
    [emojis, count],
  );
  const [h, setH] = useState(0);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={(e) => setH(e.nativeEvent.layout.height)}>
      {h > 0 && bits.map((b, i) => <Bit key={i} {...b} height={h} />)}
    </View>
  );
}

function Bit({ emoji, x, delay, duration, spin, size, height }: { emoji: string; x: number; delay: number; duration: number; spin: number; size: number; height: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: nativeDriver }));
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [t, duration, delay]);
  return (
    <Animated.Text
      style={{
        position: 'absolute',
        left: `${x * 92}%`,
        top: -24,
        fontSize: size,
        opacity: t.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, height + 30] }) },
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${spin}deg`] }) },
        ],
      }}
    >
      {emoji}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius + 6, overflow: 'hidden', maxWidth: 440, width: '100%', alignSelf: 'center' },
  body: { padding: 16, gap: 10 },
  title: { fontSize: 22, fontWeight: '900', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  center: { textAlign: 'center' },
  line: { color: '#fdf6e3' },
  label: { color: 'rgba(255,255,255,0.75)', fontWeight: '700', fontSize: 12 },
  cards: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  statRow: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '900', color: '#ffffff' },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
  medalRow: { flexDirection: 'row', gap: 10 },
  tally: { flex: 1, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 6, borderRadius: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(0,0,0,0.18)' },
  tallyLabel: { color: '#ffffff', fontWeight: '800', fontSize: 13 },
  medals: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', minHeight: 26, marginVertical: 2 },
  medal: { fontSize: 18 },
  noMedal: { color: 'rgba(255,255,255,0.5)', fontSize: 18 },
  tallyCount: { fontWeight: '800', fontSize: 12 },
});
