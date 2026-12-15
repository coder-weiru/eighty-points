import type { Seat } from '@eighty-points/engine';
import type { TableView } from '@eighty-points/protocol';
import { useState } from 'react';
import { FIGURES } from '@eighty-points/protocol';
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { saveTable } from '../lib/storage';
import { inviteLink } from '../lib/config';
import type { TableConnection } from '../lib/connection';
import { isPartner, positionOf } from '../lib/seats';
import { colors, radius } from '../theme';
import { Avatar, FigureView } from './Avatar';
import { figureLabel } from './themedNames';
import { useThemeId } from '../lib/theme';
import { TableTop } from './TableTop';

const TABLE = 196;
import { Button } from './Button';

type Props = { table: TableView; me: Seat; isCreator: boolean; send: TableConnection['send'] };

export function Lobby({ table, me, isCreator, send }: Props) {
  const [copied, setCopied] = useState(false);
  const full = table.seats.every((s) => s.name);
  const waiting = table.seats.filter((s) => !s.name).length;
  const link = inviteLink(table.code);
  const canShare = Platform.OS !== 'web' || typeof globalThis.navigator?.share === 'function';
  // The share sheet lists recent Messages conversations, group chats included, plus mail and other apps.
  const invite = async () => {
    const text = `Join my 80 Points table! Code ${table.code}`;
    if (Platform.OS !== 'web') {
      await Share.share(Platform.OS === 'ios' ? { message: text, url: link } : { message: `${text}: ${link}` });
      return;
    }
    if (canShare) {
      await globalThis.navigator.share({ title: '80 Points', text, url: link }).catch(() => undefined);
      return;
    }
    await globalThis.navigator?.clipboard?.writeText(`${text}: ${link}`).catch(() => undefined);
    setCopied(true);
  };
  const [draft, setDraft] = useState<string | null>(null);
  const rename = () => {
    if (draft === null) return;
    const name = draft.trim();
    send({ t: 'rename', name });
    void saveTable(table.code, name);
    setDraft(null);
  };
  const mine = table.seats[me]?.figure ?? null;
  const theme = useThemeId();
  const figureName = mine ? figureLabel(mine, theme) : 'your figure';
  const takenBy = new Map(table.seats.filter((s) => s.seat !== me && s.figure).map((s) => [s.figure!, s.name ?? '']));

  const place = { bottom: styles.bottom, top: styles.top, left: styles.left, right: styles.right };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.square}>
        <View style={[styles.tableTop, { left: '50%', marginLeft: -TABLE / 2 }]}>
          <View style={StyleSheet.absoluteFill}>
            <TableTop size={TABLE} />
          </View>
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
                <Avatar name={s.name} figure={s.figure} seat={s.seat} label={s.seat === me ? `${s.name} (you)` : s.name} team={isPartner(s.seat, me) || s.seat === me ? 'us' : 'them'} away={!s.connected} size={52} />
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

      <View style={styles.picker}>
        <Text style={styles.option}>Your name</Text>
        <View style={styles.nameRow}>
          <TextInput
            style={styles.nameInput}
            value={draft ?? table.seats[me]?.name ?? ''}
            onChangeText={setDraft}
            selectTextOnFocus
            placeholder={figureName}
            placeholderTextColor="#8a9"
            maxLength={24}
            autoCapitalize="words"
            onSubmitEditing={rename}
            accessibilityLabel="Your name. Tap to change it, or clear it to go by your figure's name."
          />
          {draft !== null && draft.trim() !== (table.seats[me]?.name ?? '') && <Button small title="Save" onPress={rename} />}
        </View>
        <Text style={styles.nameHint}>✏️ Tap your name to change it. Clear it to go back to {figureName}.</Text>
        <Text style={styles.option}>Pick your figure</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.figures}>
          {FIGURES.map((f) => {
            const owner = takenBy.get(f);
            return (
              <Pressable
                key={f}
                onPress={() => owner === undefined && send({ t: 'figure', figure: f })}
                disabled={owner !== undefined}
                style={[styles.figureChoice, mine === f && styles.figureOn, owner !== undefined && styles.figureTaken]}
                accessibilityRole="button"
                accessibilityLabel={`${figureLabel(f, theme)}${owner ? `, taken by ${owner}` : ''}`}
                accessibilityState={{ selected: mine === f, disabled: owner !== undefined }}
              >
                <FigureView figure={f} size={44} still={owner !== undefined} active={mine === f} />
                <Text style={styles.figureName}>{figureLabel(f, theme)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <Button title={copied ? 'Link copied' : canShare ? 'Invite friends' : 'Copy invite link'} onPress={invite} kind={full ? 'secondary' : 'primary'} />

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
          {!full && <Button kind="secondary" title={`Fill ${waiting} empty seat${waiting === 1 ? '' : 's'} with bots`} onPress={() => send({ t: 'addBots' })} />}
          {table.seats.some((s) => s.bot) && <Button small kind="ghost" title="Remove bots" onPress={() => send({ t: 'removeBots' })} />}
          <Button title={full ? 'Start game' : 'Waiting for 4 players'} disabled={!full} onPress={() => send({ t: 'start' })} />
        </View>
      ) : (
        <Text style={styles.hint}>Waiting for {table.seats[table.creatorSeat]?.name ?? 'the creator'} to start.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, gap: 14, maxWidth: 480, width: '100%', alignSelf: 'center', justifyContent: 'center' },
  square: { height: 430, position: 'relative' },
  tableTop: { position: 'absolute', top: 117, width: TABLE, height: TABLE, alignItems: 'center', justifyContent: 'center', gap: 2 },
  picker: { gap: 6, backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: radius + 4, paddingVertical: 10, paddingHorizontal: 12 },
  figures: { gap: 6, paddingTop: 6 },
  nameRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  nameInput: { flex: 1, minWidth: 0, backgroundColor: colors.white, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 16 },
  nameHint: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 6 },
  figureChoice: { alignItems: 'center', paddingHorizontal: 6, paddingTop: 10, paddingBottom: 4, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  figureOn: { borderColor: colors.gold, backgroundColor: 'rgba(242,193,78,0.15)' },
  figureTaken: { opacity: 0.35 },
  figureName: { color: colors.white, fontSize: 11, fontWeight: '700', marginTop: 2 },
  label: { color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: 11, letterSpacing: 2 },
  code: { color: colors.white, fontSize: 24, fontWeight: '900', letterSpacing: 2 },
  waiting: { color: colors.gold, fontWeight: '700', fontSize: 12 },
  seat: { position: 'absolute', alignItems: 'center' },
  bottom: { bottom: 0, left: '50%', marginLeft: -42 },
  top: { top: 0, left: '50%', marginLeft: -42 },
  left: { left: 0, top: '50%', marginTop: -60 },
  right: { right: 0, top: '50%', marginTop: -60 },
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
