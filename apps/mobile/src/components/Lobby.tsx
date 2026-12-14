import type { Seat } from '@eighty-points/engine';
import type { TableView } from '@eighty-points/protocol';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { inviteLink } from '../lib/config';
import type { TableConnection } from '../lib/connection';
import { colors, radius } from '../theme';
import { Button } from './Button';

type Props = { table: TableView; me: Seat; isCreator: boolean; send: TableConnection['send'] };

export function Lobby({ table, me, isCreator, send }: Props) {
  const full = table.seats.every((s) => s.name);
  const link = inviteLink(table.code);
  const invite = async () => {
    const message = `Join my 80 Points table! Code ${table.code}: ${link}`;
    if (Platform.OS === 'web') {
      await globalThis.navigator?.clipboard?.writeText(message);
      return;
    }
    await Share.share({ message });
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Table code</Text>
      <Text style={styles.code} accessibilityLabel={`Table code ${table.code.split('').join(' ')}`}>
        {table.code.slice(0, 3)} {table.code.slice(3)}
      </Text>
      <Button title={Platform.OS === 'web' ? 'Copy invite link' : 'Invite friends'} onPress={invite} />

      <View style={styles.seats}>
        {table.seats.map((s) => (
          <Pressable
            key={s.seat}
            style={[styles.seat, s.seat % 2 === me % 2 ? styles.us : styles.them]}
            onPress={() => !s.name && send({ t: 'sit', seat: s.seat })}
            accessibilityRole="button"
            accessibilityLabel={s.name ? `Seat ${s.seat + 1}, ${s.name}` : `Seat ${s.seat + 1}, empty. Tap to sit here.`}
          >
            <Text style={styles.seatNo}>Seat {s.seat + 1} · Team {s.seat % 2 === 0 ? 'A' : 'B'}</Text>
            <Text style={styles.seatName}>
              {s.name ?? 'Empty'}
              {s.seat === me ? ' (you)' : ''}
              {s.seat === table.creatorSeat ? ' ★' : ''}
            </Text>
            {s.name && !s.connected && <Text style={styles.away}>away</Text>}
          </Pressable>
        ))}
      </View>
      <Text style={styles.hint}>Partners sit across from each other: seats 1 and 3, seats 2 and 4.</Text>

      {isCreator ? (
        <View style={styles.creator}>
          <View style={styles.row}>
            <Button title="Swap 2 ↔ 3" kind="secondary" onPress={() => send({ t: 'swap', a: 1, b: 2 })} />
            <Button title="Swap 3 ↔ 4" kind="secondary" onPress={() => send({ t: 'swap', a: 2, b: 3 })} />
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Warnings allowed per hand: </Text>
            {([0, 1, 2] as const).map((n) => (
              <Pressable
                key={n}
                onPress={() => send({ t: 'config', warningLimit: n })}
                style={[styles.chip, table.warningLimit === n && styles.chipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: table.warningLimit === n }}
              >
                <Text style={styles.chipText}>{n}</Text>
              </Pressable>
            ))}
          </View>
          <Button title={full ? 'Start game' : 'Waiting for 4 players'} disabled={!full} onPress={() => send({ t: 'start' })} />
        </View>
      ) : (
        <Text style={styles.hint}>Waiting for the table creator to start.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20, gap: 12, alignItems: 'stretch', maxWidth: 520, width: '100%', alignSelf: 'center' },
  label: { color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  code: { color: colors.white, fontSize: 40, fontWeight: '800', letterSpacing: 6 },
  seats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  seat: { width: '47%', borderRadius: radius, padding: 12, gap: 4 },
  us: { backgroundColor: 'rgba(61,139,253,0.35)' },
  them: { backgroundColor: 'rgba(240,136,62,0.35)' },
  seatNo: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  seatName: { color: colors.white, fontSize: 17, fontWeight: '700' },
  away: { color: '#ffd7a0', fontSize: 12 },
  hint: { color: 'rgba(255,255,255,0.75)' },
  creator: { gap: 12, marginTop: 8 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)' },
  chipOn: { backgroundColor: colors.gold },
  chipText: { fontWeight: '700', color: colors.ink },
});
