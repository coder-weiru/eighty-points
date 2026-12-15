import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { Felt } from '../src/components/Felt';
import { createTable, normalizeCode } from '../src/lib/api';
import { tablePath } from '../src/lib/config';
import { setFestive, useFestive, useFestiveSetting } from '../src/lib/festive';
import type { FestiveSetting } from '../src/lib/season';
import { deviceToken, savedTables, saveTable, type SavedTable } from '../src/lib/storage';
import { colors, radius } from '../src/theme';

const HERO = ['SA-0', 'HK-0', 'BJK-0', 'D10-0', 'C5-0'];

export default function Home() {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<SavedTable[]>([]);
  const festive = useFestive();
  const festiveSetting = useFestiveSetting();

  useEffect(() => {
    void savedTables().then((list) => {
      setRecent(list);
      if (list[0]) setName(list[0].name);
    });
  }, []);

  const newTable = async () => {
    setBusy(true);
    setError(null);
    try {
      const token = await deviceToken();
      const t = await createTable(name.trim(), token);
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
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero} accessibilityElementsHidden>
            {HERO.map((id, i) => (
              <View key={id} style={[styles.heroCard, { transform: [{ rotate: `${(i - 2) * 12}deg` }, { translateY: Math.abs(i - 2) * 8 }], marginLeft: i ? -24 : 0 }]}>
                <Card id={id} level={null} kingSuit={null} scale={1.2} />
              </View>
            ))}
          </View>
          <Text style={styles.title}>80 Points</Text>
          <Text style={styles.subtitle}>The card game for four friends, two teams and one King suit.</Text>
          {festive && <Text style={styles.merry}>Merry Christmas!</Text>}

          <View style={styles.panel}>
            <Text style={styles.label}>Your name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name (optional)" placeholderTextColor="#9aa" maxLength={24} autoCapitalize="words" />
            <Button title={busy ? 'Creating…' : 'New table'} onPress={newTable} disabled={busy} />
          </View>

          <View style={styles.panel}>
            <Text style={styles.label}>Have a code?</Text>
            <View style={styles.joinRow}>
              <TextInput
                style={[styles.input, styles.codeInput]}
                value={code}
                onChangeText={setCode}
                placeholder="K7Q XRM"
                placeholderTextColor="#9aa"
                autoCapitalize="characters"
                maxLength={8}
              />
              <Button title="Join" kind="secondary" onPress={join} />
            </View>
          </View>

          {busy && <ActivityIndicator color={colors.white} />}
          {error && <Text style={styles.error}>{error}</Text>}

          {recent.length > 0 && (
            <View style={styles.panel}>
              <Text style={styles.label}>Your tables</Text>
              {recent.map((item) => (
                <View key={item.code} style={styles.resume}>
                  <Pressable style={styles.resumeMain} onPress={() => router.push(tablePath(item.code))} accessibilityRole="button" accessibilityLabel={`Resume table ${item.code}${item.name ? ` as ${item.name}` : ''}`}>
                    <Text style={styles.resumeCode}>{item.code.slice(0, 3)} {item.code.slice(3)}</Text>
                    <Text style={styles.resumeName}>{item.name ? `as ${item.name}` : 'Resume'}  ›</Text>
                  </Pressable>
                  <Pressable onPress={() => router.push(`/history/${item.code}`)} accessibilityRole="button" accessibilityLabel={`History of table ${item.code}`} hitSlop={8}>
                    <Text style={styles.historyLink}>History</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          <View style={styles.festiveRow} accessibilityRole="radiogroup" accessibilityLabel="Christmas decorations">
            <Text style={styles.festiveLabel}>Christmas look</Text>
            {(['auto', 'on', 'off'] as FestiveSetting[]).map((v) => (
              <Pressable
                key={v}
                onPress={() => setFestive(v)}
                style={[styles.chip, festiveSetting === v && styles.chipOn]}
                accessibilityRole="radio"
                accessibilityState={{ checked: festiveSetting === v }}
                accessibilityLabel={v === 'auto' ? 'Automatic, 1 December to 6 January' : v === 'on' ? 'On' : 'Off'}
              >
                <Text style={[styles.chipText, festiveSetting === v && styles.chipTextOn]}>{v === 'auto' ? 'Auto' : v === 'on' ? 'On' : 'Off'}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Felt>
  );
}

const styles = StyleSheet.create({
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
  merry: { fontSize: 20, fontWeight: '900', color: '#ffe08a', textAlign: 'center', marginTop: -4, textShadowColor: '#b3122a', textShadowRadius: 6 },
  festiveRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 },
  festiveLabel: { color: 'rgba(255,255,255,0.8)', fontWeight: '700', marginRight: 4 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  chipOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.white, fontWeight: '700' },
  chipTextOn: { color: colors.ink },
  error: { color: '#ffd7d4', fontWeight: '700', textAlign: 'center' },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  resumeMain: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  historyLink: { color: colors.gold, fontWeight: '800' },
  resumeCode: { color: colors.white, fontWeight: '800', letterSpacing: 2, fontSize: 16 },
  resumeName: { color: 'rgba(255,255,255,0.75)' },
});
