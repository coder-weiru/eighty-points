import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { Felt } from '../src/components/Felt';
import { Lights } from '../src/components/festive';
import { autoTheme, phoneLook, setThemeChoice, setWorld, THEMES, useFestive, useHoliday, usePhoneThemeChoice, usePhoneWorld, useThemeId, WORLDS } from '../src/lib/theme';
import { LANGS, setLang, tr, useLang } from '../src/lib/lang';
import { checkAuthorKey, createTable, deleteAllTables, deleteTable, listAllTables, normalizeCode, previewTable, type AuthorTable } from '../src/lib/api';
import { tablePath } from '../src/lib/config';
import { authorKey, deviceToken, forgetTable, savedTables, saveTable, setAuthorKey, type SavedTable } from '../src/lib/storage';
import { colors, radius } from '../src/theme';

const HERO = ['SA-0', 'HK-0', 'BJK-0', 'D10-0', 'C5-0'];

export default function Home() {
  const lang = useLang();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<SavedTable[]>([]);
  const [deletable, setDeletable] = useState<Set<string>>(new Set());
  const festive = useFestive();
  const holiday = useHoliday();
  const choice = usePhoneThemeChoice();
  const themeId = useThemeId();
  const world = usePhoneWorld();
  const [picking, setPicking] = useState(false);
  // The author's own phone can create test tables, where everyone sees every hand.
  const [author, setAuthor] = useState('');
  const [authorOpen, setAuthorOpen] = useState(false);
  const [keyDraft, setKeyDraft] = useState('');
  const [keyMsg, setKeyMsg] = useState<string | null>(null);
  const [testTable, setTestTable] = useState(false);
  useEffect(() => { void authorKey().then(setAuthor); }, []);
  const unlock = async () => {
    setKeyMsg(null);
    try {
      if (!(await checkAuthorKey(keyDraft.trim()))) return setKeyMsg('Wrong key.');
      await setAuthorKey(keyDraft.trim());
      setAuthor(keyDraft.trim());
      void loadAll(keyDraft.trim());
      setKeyDraft('');
    } catch {
      setKeyMsg('Could not reach the server. Check your connection and try again.');
    }
  };
  const lock = async () => {
    await setAuthorKey('');
    setAuthor('');
    setTestTable(false);
  };
  const themeName = (id: string) => THEMES.find((t) => t.id === id)!.name;
  const themeLabel = choice === 'auto' ? tr(`Auto (${tr(themeName(themeId))})`) : tr(themeName(choice));
  const worldLabel = tr(WORLDS.find((w) => w.id === world)!.name);
  const { width } = useWindowDimensions();

  useEffect(() => {
    void savedTables().then(async (list) => {
      setRecent(list);
      if (list[0]) setName(list[0].name);
      // Ask the server which tables this phone may delete, and drop ones that no longer exist.
      const token = await deviceToken();
      const previews = await Promise.all(list.map((t) => previewTable(t.code, token).then((p) => [t.code, p] as const).catch(() => [t.code, undefined] as const)));
      const gone = previews.filter(([, p]) => p === null).map(([c]) => c);
      for (const c of gone) await forgetTable(c);
      if (gone.length) setRecent((r) => r.filter((t) => !gone.includes(t.code)));
      setDeletable(new Set(previews.filter(([, p]) => p?.canDelete).map(([c]) => c)));
    });
  }, []);

  const confirmThen = (title: string, question: string, go: () => Promise<void>) => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(question)) void go();
    } else {
      Alert.alert(title, question, [
        { text: tr('Cancel'), style: 'cancel' },
        { text: tr('Delete'), style: 'destructive', onPress: () => void go() },
      ]);
    }
  };

  const removeTable = (code: string) => {
    const go = async () => {
      try {
        // The author may delete any table; anyone else only their own finished or idle ones.
        await deleteTable(code, await deviceToken(), author || undefined);
        await forgetTable(code);
        setRecent((r) => r.filter((t) => t.code !== code));
        setAllTables((l) => l?.filter((t) => t.code !== code) ?? l);
      } catch (e) {
        setError((e as Error).message);
      }
    };
    confirmThen(tr('Delete table'), tr(`Delete table ${code.slice(0, 3)} ${code.slice(3)} and its history for everyone?`), go);
  };

  // The author's list of every table.
  const [allTables, setAllTables] = useState<AuthorTable[] | null>(null);
  const loadAll = async (key = author) => {
    if (!key) return;
    try {
      setAllTables(await listAllTables(key));
    } catch (e) {
      setKeyMsg((e as Error).message);
    }
  };
  const removeAll = () => {
    const go = async () => {
      try {
        const n = await deleteAllTables(author, recent.map((t) => t.code));
        for (const t of recent) await forgetTable(t.code);
        setRecent([]);
        setAllTables([]);
        setKeyMsg(`Deleted ${n} tables.`);
      } catch (e) {
        setKeyMsg((e as Error).message);
      }
    };
    confirmThen(tr('Delete all tables'), tr('Delete every table and its history, including games being played? Players at those tables are sent home.'), go);
  };

  const newTable = async () => {
    setBusy(true);
    setError(null);
    try {
      const token = await deviceToken();
      const t = await createTable(name.trim(), token, phoneLook(), author && testTable ? author : undefined);
      await saveTable(t.code, name.trim());
      router.push(tablePath(t.code));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    const c = normalizeCode(code);
    if (c.length !== 6) return setError('Table codes have 6 characters.');
    await saveTable(c, name.trim());
    router.push(tablePath(c));
  };

  return (
    <Felt>
      <SafeAreaView style={styles.screen}>
        {festive && <Lights width={width} />}
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero} accessibilityElementsHidden>
            {HERO.map((id, i) => (
              <View key={id} style={[styles.heroCard, { transform: [{ rotate: `${(i - 2) * 12}deg` }, { translateY: Math.abs(i - 2) * 8 }], marginLeft: i ? -24 : 0 }]}>
                <Card id={id} level={null} kingSuit={null} scale={1.2} />
              </View>
            ))}
          </View>
          <Text style={styles.title}>{tr('80 Points')}</Text>
          <Text style={styles.subtitle}>{festive ? tr('Merry Christmas! ') : holiday === 'spring' ? tr('Happy Spring Festival! ') : holiday === 'midautumn' ? tr('Happy Mid-Autumn! ') : { classic: '夏夜纳凉 · ', threekingdoms: '天下三分 · ', squad: '穿越大宋 · ', watermargin: '替天行道 · ', redchamber: '大观园里 · ', journeywest: '西天取经 · ', foursymbols: '四象护法 · ', immortals: '八仙过海 · ', beauties: '沉鱼落雁 · ', tangpoets: '诗酒唐朝 · ', liaozhai: '聊斋夜话 · ' }[world]}{tr('The card game for four friends, two teams and one King suit.')}</Text>
          <View style={styles.themeWrap}>
            <Pressable style={styles.themeButton} onPress={() => setPicking((p) => !p)} accessibilityRole="button" accessibilityLabel={tr(`World: ${worldLabel}. Theme: ${themeLabel}. Change`)}>
              <Text style={styles.themeButtonText}>⚙️ 🌏 {worldLabel}  ·  🎨 {themeLabel}  ·  🌐 {LANGS.find((l) => l.id === lang)!.name}  {picking ? '▴' : '▾'}</Text>
            </Pressable>
            {picking && (
              <View style={styles.themeOptions}>
                <Text style={styles.pickerTitle}>{tr('World')}</Text>
                <View style={styles.chipRow}>
                  {WORLDS.map((w) => (
                    <Chip key={w.id} on={world === w.id} label={`${w.emoji} ${tr(w.name)}`} onPress={() => setWorld(w.id)} />
                  ))}
                </View>
                <Text style={styles.pickerTitle}>{tr('Theme')}</Text>
                <View style={styles.chipRow}>
                  {[{ id: 'auto' as const, name: `Auto (${themeName(autoTheme(new Date()))})`, emoji: '✨' }, ...THEMES].map((t) => (
                    <Chip key={t.id} on={choice === t.id} label={`${t.emoji} ${tr(t.name)}`} onPress={() => setThemeChoice(t.id)} />
                  ))}
                </View>
                <Text style={styles.pickerTitle}>{tr('Language')}</Text>
                <View style={styles.chipRow}>
                  {LANGS.map((l) => (
                    <Chip key={l.id} on={lang === l.id} label={l.name} onPress={() => setLang(l.id)} />
                  ))}
                </View>
                <Text style={styles.hint}>{tr('The world sets who sits at the table. The theme decorates any world. Auto picks Christmas from Dec 1 to Jan 6, Spring Festival around Chinese New Year and Mid-Autumn around the full moon. Tables you open use these; at a table, everyone sees the world and theme its creator picked.')}</Text>
                <Button small title={tr('Done')} onPress={() => setPicking(false)} />
              </View>
            )}
          </View>

          <View style={styles.panel}>
            <Text style={styles.label}>{tr('Your name')}</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder={tr(`Your name (optional: ${{ classic: 'Bear, Fox', threekingdoms: 'Liu Bei, Guan Yu', squad: 'Captain, Sniper', watermargin: 'Song Jiang, Wu Song', redchamber: 'Baoyu, Daiyu', journeywest: 'Wukong, Bajie', foursymbols: 'Azure Dragon, White Tiger', immortals: 'Lü Dongbin, Han Xiangzi', beauties: 'Xi Shi, Diaochan', tangpoets: 'Li Bai, Du Fu', liaozhai: 'Xiaoqian, Yingning' }[world]}…)`)} placeholderTextColor="#9aa" maxLength={24} autoCapitalize="words" />
            <Text style={styles.hint}>{tr('Leave it empty to go by your figure\'s name. You can change it later in the lobby.')}</Text>
            {!!author && (
              <View style={styles.testRow}>
                <Text style={styles.testText}>🧪 {tr('Test table (everyone sees every hand)')}</Text>
                <Switch value={testTable} onValueChange={setTestTable} accessibilityLabel={tr('Test table (everyone sees every hand)')} />
              </View>
            )}
            <Button title={tr(busy ? 'Creating…' : 'New table')} onPress={newTable} disabled={busy} />
          </View>

          <View style={styles.panel}>
            <Text style={styles.label}>{tr('Have a code?')}</Text>
            <View style={styles.joinRow}>
              <TextInput
                style={[styles.input, styles.codeInput]}
                value={code}
                onChangeText={setCode}
                placeholder={tr('K7Q XRM')}
                placeholderTextColor="#9aa"
                autoCapitalize="characters"
                maxLength={8}
              />
              <Button title={tr('Join')} kind="secondary" onPress={join} />
            </View>
          </View>

          {busy && <ActivityIndicator color={colors.white} />}
          {error && <Text style={styles.error}>{tr(error)}</Text>}

          {recent.length > 0 && (
            <View style={styles.panel}>
              <Text style={styles.label}>{tr('Your tables')}</Text>
              {recent.map((item) => (
                <View key={item.code} style={styles.resume}>
                  <Pressable style={styles.resumeMain} onPress={() => router.push(tablePath(item.code))} accessibilityRole="button" accessibilityLabel={tr(`Resume table ${item.code}${item.name ? ` as ${item.name}` : ''}`)}>
                    <Text style={styles.resumeCode}>{item.code.slice(0, 3)} {item.code.slice(3)}</Text>
                    <Text style={styles.resumeName}>{item.name ? tr(`as ${item.name}`) : tr('Resume')}  ›</Text>
                  </Pressable>
                  <Pressable onPress={() => router.push(`/history/${item.code}`)} accessibilityRole="button" accessibilityLabel={tr(`History of table ${item.code}`)} hitSlop={8}>
                    <Text style={styles.historyLink}>{tr('History')}</Text>
                  </Pressable>
                  {(deletable.has(item.code) || !!author) && (
                    <Pressable onPress={() => removeTable(item.code)} accessibilityRole="button" accessibilityLabel={tr(`Delete table ${item.code}`)} hitSlop={8}>
                      <Text style={styles.deleteLink}>{tr('Delete')}</Text>
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          )}

          <Pressable onPress={() => { setAuthorOpen((o) => !o); if (!authorOpen && author) void loadAll(); }} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.authorLink}>{tr('Author')}</Text>
          </Pressable>
          {authorOpen && (
            <View style={styles.panel}>
              {author ? (
                <View>
                  <View style={styles.joinRow}>
                    <Text style={[styles.hint, { flex: 1 }]}>{tr('Test tables unlocked on this phone.')}</Text>
                    <Button title={tr('Lock')} kind="secondary" onPress={() => void lock()} />
                  </View>
                  <Text style={[styles.label, { marginTop: 12 }]}>{tr('All tables')}</Text>
                  {allTables === null && <ActivityIndicator color={colors.white} />}
                  {allTables?.length === 0 && <Text style={styles.hint}>{tr('No tables.')}</Text>}
                  {allTables?.map((t) => (
                    <View key={t.code} style={styles.resume}>
                      <View style={styles.resumeMain}>
                        <Text style={styles.resumeCode}>{t.testMode ? '🧪 ' : ''}{t.code.slice(0, 3)} {t.code.slice(3)}</Text>
                        <Text style={styles.resumeName} numberOfLines={1}>{tr(STATUS_LABEL[t.status] ?? t.status)} · {t.names.filter(Boolean).join(', ') || '—'}</Text>
                      </View>
                      <Pressable onPress={() => removeTable(t.code)} accessibilityRole="button" accessibilityLabel={tr(`Delete table ${t.code}`)} hitSlop={8}>
                        <Text style={styles.deleteLink}>{tr('Delete')}</Text>
                      </Pressable>
                    </View>
                  ))}
                  <View style={[styles.joinRow, { marginTop: 10 }]}>
                    <Button title={tr('Refresh')} kind="secondary" onPress={() => void loadAll()} />
                    <Button title={tr('Delete all tables')} kind="danger" onPress={removeAll} />
                  </View>
                  <Text style={[styles.hint, { marginTop: 10 }]}>{tr('Tables made before this list existed show only if they are in Your tables on this phone; Delete all removes those too.')}</Text>
                </View>
              ) : (
                <View style={styles.joinRow}>
                  <TextInput style={[styles.input, styles.codeInput]} value={keyDraft} onChangeText={setKeyDraft} placeholder={tr('Author key')} placeholderTextColor="#9aa" secureTextEntry autoCapitalize="none" />
                  <Button title={tr('Unlock')} kind="secondary" onPress={() => void unlock()} />
                </View>
              )}
              {keyMsg && <Text style={styles.error}>{tr(keyMsg)}</Text>}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Felt>
  );
}

const STATUS_LABEL: Record<string, string> = { lobby: 'In the lobby', playing: 'Playing', paused: 'Paused', over: 'Finished', abandoned: 'Abandoned' };

const styles = StyleSheet.create({
  testRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 },
  testText: { color: '#ffd84a', fontWeight: '800', fontSize: 13, flex: 1 },
  authorLink: { color: 'rgba(255,255,255,0.35)', fontSize: 12, textAlign: 'center', paddingVertical: 8 },
  screen: { flex: 1 },
  content: { padding: 20, gap: 14, maxWidth: 480, width: '100%', alignSelf: 'center' },
  hero: { flexDirection: 'row', justifyContent: 'center', marginTop: 24, marginBottom: 8, height: 110 },
  heroCard: {},
  title: { fontSize: 44, fontWeight: '900', color: colors.white, textAlign: 'center', letterSpacing: 1 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginBottom: 8 },
  panel: { backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: radius + 4, padding: 16, gap: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  label: { color: colors.white, fontWeight: '800', fontSize: 15 },
  input: { backgroundColor: colors.paper, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, color: colors.ink },
  joinRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  codeInput: { flex: 1, minWidth: 0, width: 0, letterSpacing: 3, fontWeight: '700' },
  error: { color: '#ffd7d4', fontWeight: '700', textAlign: 'center' },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  resumeMain: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  historyLink: { color: colors.gold, fontWeight: '800' },
  deleteLink: { color: '#ff8a80', fontWeight: '800' },
  hint: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: -4 },
  themeWrap: { alignItems: 'center', gap: 8 },
  themeButton: { backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  themeButtonText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  pickerTitle: { color: colors.white, fontWeight: '900', fontSize: 13, letterSpacing: 1, textTransform: 'uppercase', opacity: 0.85 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  themeOptions: { alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: radius + 4, padding: 12 },
  themeChip: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1.5, borderColor: 'transparent' },
  themeChipOn: { backgroundColor: colors.paper, borderColor: colors.gold },
  themeChipText: { color: colors.white, fontWeight: '700' },
  themeChipTextOn: { color: colors.ink },
  resumeCode: { color: colors.white, fontWeight: '800', letterSpacing: 2, fontSize: 16 },
  resumeName: { color: 'rgba(255,255,255,0.75)' },
});

function Chip({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable style={[styles.themeChip, on && styles.themeChipOn]} onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={label}>
      <Text style={[styles.themeChipText, on && styles.themeChipTextOn]}>{label}</Text>
    </Pressable>
  );
}
