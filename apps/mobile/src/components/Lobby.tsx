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
import { autoTheme, THEMES, useThemeChoice, useWorld, WORLDS } from '../lib/theme';
import { LANGS, setLang, tr, useLang } from '../lib/lang';
import { TableTop } from './TableTop';

const TABLE = 196;
import { Button } from './Button';

type Props = { table: TableView; me: Seat; isCreator: boolean; send: TableConnection['send'] };

export function Lobby({ table, me, isCreator, send }: Props) {
  const lang = useLang();
  const [copied, setCopied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const full = table.seats.every((s) => s.name);
  const waiting = table.seats.filter((s) => !s.name).length;
  const link = inviteLink(table.code);
  const canShare = Platform.OS !== 'web' || typeof globalThis.navigator?.share === 'function';
  // The share sheet lists recent Messages conversations, group chats included, plus mail and other apps.
  const invite = async () => {
    const text = tr(`Join my 80 Points table! Code ${table.code}`);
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
  const theme = useWorld();
  const world = theme;
  const themeChoice = useThemeChoice();
  const figureName = mine ? figureLabel(mine, theme, lang) : tr('your figure');
  const takenBy = new Map(table.seats.filter((s) => s.seat !== me && s.figure).map((s) => [s.figure!, s.name ?? '']));

  const place = { bottom: styles.bottom, top: styles.top, left: styles.left, right: styles.right };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.square}>
        <View style={[styles.tableTop, { left: '50%', marginLeft: -TABLE / 2 }]}>
          <View style={StyleSheet.absoluteFill}>
            <TableTop size={TABLE} />
          </View>
          <Text style={styles.label}>{tr('TABLE CODE')}</Text>
          <Text style={styles.code} accessibilityLabel={`Table code ${table.code.split('').join(' ')}`}>
            {table.code.slice(0, 3)} {table.code.slice(3)}
          </Text>
          <Text style={styles.waiting}>{tr(full ? 'Everyone is here' : `Waiting for ${waiting} more`)}</Text>
        </View>
        {table.seats.map((s) => {
          const pos = positionOf(s.seat, me);
          return (
            <Pressable
              key={s.seat}
              style={[styles.seat, place[pos]]}
              onPress={() => !s.name && send({ t: 'sit', seat: s.seat })}
              accessibilityRole="button"
              accessibilityLabel={tr(s.name ? `Seat ${s.seat + 1}, ${s.name}` : `Seat ${s.seat + 1}, empty. Tap to sit here.`)}
            >
              {s.name ? (
                <Avatar name={s.name} figure={s.figure} seat={s.seat} label={s.seat === me ? `${s.name} (${tr('you')})` : s.name} team={isPartner(s.seat, me) || s.seat === me ? 'us' : 'them'} away={!s.connected} size={52} />
              ) : (
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>{tr('Empty')}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.hint}>{tr('Your partner sits across from you.')}</Text>

      <View style={styles.picker}>
        <Text style={styles.option}>{tr('Your name')}</Text>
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
            accessibilityLabel={tr('Your name. Tap to change it, or clear it to go by your figure\'s name.')}
          />
          {draft !== null && draft.trim() !== (table.seats[me]?.name ?? '') && <Button small title={tr('Save')} onPress={rename} />}
        </View>
        <Text style={styles.nameHint}>✏️ {tr(`Tap your name to change it. Clear it to go back to ${figureName}.`)}</Text>
        <Text style={styles.option}>{tr('Pick your figure')}</Text>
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
                accessibilityLabel={tr(`${figureLabel(f, theme, lang)}${owner ? `, taken by ${owner}` : ''}`)}
                accessibilityState={{ selected: mine === f, disabled: owner !== undefined }}
              >
                <FigureView figure={f} size={44} still={owner !== undefined} active={mine === f} />
                <Text style={styles.figureName}>{figureLabel(f, theme, lang)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <Button title={tr(copied ? 'Link copied' : canShare ? 'Invite friends' : 'Copy invite link')} onPress={invite} kind={full ? 'secondary' : 'primary'} />

      <View style={styles.settingsBar}>
        <Pressable
          onPress={() => setSettingsOpen((o) => !o)}
          style={[styles.gear, settingsOpen && styles.gearOn]}
          accessibilityRole="button"
          accessibilityLabel={tr('Settings')}
          accessibilityState={{ expanded: settingsOpen }}
        >
          <Text style={styles.gearText}>⚙️ {tr('Settings')}</Text>
        </Pressable>
      </View>
      {settingsOpen && (
        <View style={styles.settings}>
          <View style={styles.row}>
            <Text style={styles.option}>{tr('Language')}</Text>
            {LANGS.map((l) => (
              <Pressable
                key={l.id}
                onPress={() => setLang(l.id)}
                style={[styles.langChip, lang === l.id && styles.chipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: lang === l.id }}
              >
                <Text style={[styles.chipText, lang === l.id && styles.chipTextOn]}>{l.name}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.settingsTitle}>{tr('Game settings')}</Text>
          <View style={styles.row}>
            <Text style={styles.option}>{tr('World')}</Text>
            {WORLDS.map((w) => (
              <Pressable
                key={w.id}
                disabled={!isCreator}
                onPress={() => send({ t: 'config', world: w.id })}
                style={[styles.langChip, world === w.id && styles.chipOn, !isCreator && world !== w.id && styles.chipOff]}
                accessibilityRole="button"
                accessibilityState={{ selected: world === w.id, disabled: !isCreator }}
              >
                <Text style={[styles.chipText, world === w.id && styles.chipTextOn]}>{w.emoji} {tr(w.name)}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.row}>
            <Text style={styles.option}>{tr('Theme')}</Text>
            {[{ id: 'auto' as const, name: tr(`Auto (${tr(THEMES.find((x) => x.id === autoTheme(new Date()))!.name)})`), emoji: '✨' }, ...THEMES.map((x) => ({ ...x, name: tr(x.name) }))].map((x) => (
              <Pressable
                key={x.id}
                disabled={!isCreator}
                onPress={() => send({ t: 'config', theme: x.id })}
                style={[styles.langChip, themeChoice === x.id && styles.chipOn, !isCreator && themeChoice !== x.id && styles.chipOff]}
                accessibilityRole="button"
                accessibilityState={{ selected: themeChoice === x.id, disabled: !isCreator }}
              >
                <Text style={[styles.chipText, themeChoice === x.id && styles.chipTextOn]}>{x.emoji} {x.name}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.settingsHint}>{tr('Everyone at this table sees the same world and theme, so names match on every phone. Language is your own.')}</Text>
          <View style={styles.row}>
            <Text style={styles.option}>{tr('Warnings per hand')}</Text>
            {([0, 1, 2] as const).map((n) => (
              <Pressable
                key={n}
                disabled={!isCreator}
                onPress={() => send({ t: 'config', warningLimit: n })}
                style={[styles.chip, table.warningLimit === n && styles.chipOn, !isCreator && table.warningLimit !== n && styles.chipOff]}
                accessibilityRole="button"
                accessibilityState={{ selected: table.warningLimit === n, disabled: !isCreator }}
              >
                <Text style={[styles.chipText, table.warningLimit === n && styles.chipTextOn]}>{n}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.settingsHint}>{tr('How many failed throws a team may make in one hand. A team that goes over it loses the hand, unless the other team forgives it. Applies to every hand at this table.')}</Text>
          <View style={styles.row}>
            <Text style={styles.option}>{tr('Test mode')}</Text>
            {([false, true] as const).map((on) => {
              const sel = !!table.testMode === on;
              return (
                <Pressable
                  key={String(on)}
                  disabled={!isCreator}
                  onPress={() => send({ t: 'config', testMode: on })}
                  style={[styles.chip, sel && styles.chipOn, !isCreator && !sel && styles.chipOff]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel, disabled: !isCreator }}
                >
                  <Text style={[styles.chipText, sel && styles.chipTextOn]}>{tr(on ? 'On' : 'Off')}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.settingsHint}>{tr('Everyone sees every hand, the bottom and the buried cards. For checking the rules and the bots, or recreating a reported problem.')}</Text>
          {!isCreator && <Text style={styles.settingsHint}>{tr('Only the table creator can change these.')}</Text>}
        </View>
      )}

      {isCreator ? (
        <View style={styles.creator}>
          <View style={styles.row}>
            <Text style={styles.option}>{tr('Swap seats')}</Text>
            <Button small kind="ghost" title={tr('Left ↔ Across')} onPress={() => send({ t: 'swap', a: ((me + 3) % 4) as Seat, b: ((me + 2) % 4) as Seat })} />
            <Button small kind="ghost" title={tr('Right ↔ Across')} onPress={() => send({ t: 'swap', a: ((me + 1) % 4) as Seat, b: ((me + 2) % 4) as Seat })} />
          </View>
          {!full && <Button kind="secondary" title={tr(`Fill ${waiting} empty seat${waiting === 1 ? '' : 's'} with bots`)} onPress={() => send({ t: 'addBots' })} />}
          {table.seats.some((s) => s.bot) && <Button small kind="ghost" title={tr('Remove bots')} onPress={() => send({ t: 'removeBots' })} />}
          <Button title={tr(full ? 'Start game' : 'Waiting for 4 players')} disabled={!full} onPress={() => send({ t: 'start' })} />
        </View>
      ) : (
        <Text style={styles.hint}>{tr(`Waiting for ${table.seats[table.creatorSeat]?.name ?? 'the creator'} to start.`)}</Text>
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
  settingsBar: { flexDirection: 'row', justifyContent: 'flex-end' },
  gear: { height: 38, paddingHorizontal: 14, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  langChip: { paddingHorizontal: 14, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' },
  chipOff: { opacity: 0.45 },
  gearOn: { backgroundColor: 'rgba(242,193,78,0.35)' },
  gearText: { fontSize: 15, color: colors.white, fontWeight: '800' },
  settings: { gap: 8, borderRadius: radius, padding: 12, backgroundColor: 'rgba(0,0,0,0.25)' },
  settingsTitle: { color: colors.gold, fontWeight: '900', fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase' },
  settingsHint: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  chip: { width: 40, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' },
  chipOn: { backgroundColor: colors.gold },
  chipText: { fontWeight: '800', color: colors.white },
  chipTextOn: { color: colors.ink },
});
