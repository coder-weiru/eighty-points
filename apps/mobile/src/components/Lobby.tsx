import type { Seat } from '@eighty-points/engine';
import type { TableView } from '@eighty-points/protocol';
import { useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { inviteLink } from '../lib/config';
import type { TableConnection } from '../lib/connection';
import { isPartner, positionOf } from '../lib/seats';
import { colors, radius, shadow } from '../theme';
import { Avatar } from './Avatar';
import { Button } from './Button';

type Props = { table: TableView; me: Seat; isCreator: boolean; send: TableConnection['send'] };

export function Lobby({ table, me, isCreator, send }: Props) {
  const [copied, setCopied] = useState(false);
  const full = table.seats.every((s) => s.name);
  const waiting = table.seats.filter((s) => !s.name).length;
  const link = inviteLink(table.code);
  const invite = async () => {
    const message = `Join my 80 Points table! Code ${table.code}: ${link}`;
    if (Platform.OS === 'web') {
      await globalThis.navigator?.clipboard?.writeText(message).catch(() => undefined);
      setCopied(true);
      return;
    }
    await Share.share({ message });
  };

  const place = { bottom: styles.bottom, top: styles.top, left: styles.left, right: styles.right };

  return (
    <View style={styles.wrap}>
      <View style={styles.square}>
        <View style={[styles.tableTop, shadow]}>
          <Text style={styles.label}>TABLE CODE</Text>
          <Text style={styles.code} accessibilityLabel={`Table code ${table.code.split('').join(' ')}`}>
            {table.code.slice(0, 3)} {table.code.slice(3)}
          </Text>
          <Text style={styles.waiting}>{full ? 'Everyone is here' : `Waiting for ${waiting} more`}</Text>
        </View>
        {table.seats.map((s) => {
          const pos = positionOf(s.seat, me);
          return (
            <Pressable
              key={s.seat}
              style={[styles.seat, place[pos]]}
              onPress={() => !s.name && send({ t: 'sit', seat: s.seat })}
              accessibilityRole="button"
              accessibilityLabel={s.name ? `Seat ${s.seat + 1}, ${s.name}` : `Seat ${s.seat + 1}, empty. Tap to sit here.`}
            >
              {s.name ? (
                <Avatar name={s.name} label={s.seat === me ? `${s.name} (you)` : s.name} team={isPartner(s.seat, me) || s.seat === me ? 'us' : 'them'} away={!s.connected} size={52} />
              ) : (
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>Empty</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.hint}>Your partner sits across from you.</Text>

      <Button title={copied ? 'Link copied' : Platform.OS === 'web' ? 'Copy invite link' : 'Invite friends'} onPress={invite} kind={full ? 'secondary' : 'primary'} />

      {isCreator ? (
        <View style={styles.creator}>
          <View style={styles.row}>
            <Text style={styles.option}>Swap seats</Text>
            <Button small kind="ghost" title="Left ↔ Across" onPress={() => send({ t: 'swap', a: ((me + 3) % 4) as Seat, b: ((me + 2) % 4) as Seat })} />
            <Button small kind="ghost" title="Right ↔ Across" onPress={() => send({ t: 'swap', a: ((me + 1) % 4) as Seat, b: ((me + 2) % 4) as Seat })} />
          </View>
          <View style={styles.row}>
            <Text style={styles.option}>Warnings per hand</Text>
            {([0, 1, 2] as const).map((n) => (
              <Pressable
                key={n}
                onPress={() => send({ t: 'config', warningLimit: n })}
                style={[styles.chip, table.warningLimit === n && styles.chipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: table.warningLimit === n }}
              >
                <Text style={[styles.chipText, table.warningLimit === n && styles.chipTextOn]}>{n}</Text>
              </Pressable>
            ))}
          </View>
          <Button title={full ? 'Start game' : 'Waiting for 4 players'} disabled={!full} onPress={() => send({ t: 'start' })} />
        </View>
      ) : (
        <Text style={styles.hint}>Waiting for {table.seats[table.creatorSeat]?.name ?? 'the creator'} to start.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20, gap: 14, maxWidth: 480, width: '100%', alignSelf: 'center', justifyContent: 'center' },
  square: { height: 330, position: 'relative' },
  tableTop: {
    position: 'absolute', left: '22%', right: '22%', top: 92, bottom: 92,
    backgroundColor: '#17573c', borderRadius: radius * 2, borderWidth: 6, borderColor: '#5b3a1e',
    alignItems: 'center', justifyContent: 'center', gap: 2,
  },
  label: { color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: 11, letterSpacing: 2 },
  code: { color: colors.white, fontSize: 30, fontWeight: '900', letterSpacing: 4 },
  waiting: { color: colors.gold, fontWeight: '700', fontSize: 12 },
  seat: { position: 'absolute', alignItems: 'center' },
  bottom: { bottom: 0, left: '50%', marginLeft: -42 },
  top: { top: 0, left: '50%', marginLeft: -42 },
  left: { left: 0, top: '50%', marginTop: -45 },
  right: { right: 0, top: '50%', marginTop: -45 },
  empty: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center', marginHorizontal: 10 },
  emptyText: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '700' },
  hint: { color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  creator: { gap: 12, backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: radius + 4, padding: 14 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  option: { color: colors.white, fontWeight: '700', marginRight: 4 },
  chip: { width: 40, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' },
  chipOn: { backgroundColor: colors.gold },
  chipText: { fontWeight: '800', color: colors.white },
  chipTextOn: { color: colors.ink },
});
