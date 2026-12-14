import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { createTable, normalizeCode } from '../src/lib/api';
import { deviceToken, savedTables, saveTable, type SavedTable } from '../src/lib/storage';
import { colors, radius } from '../src/theme';

export default function Home() {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<SavedTable[]>([]);

  useEffect(() => {
    void savedTables().then((list) => {
      setRecent(list);
      if (list[0]) setName(list[0].name);
    });
  }, []);

  const newTable = async () => {
    if (!name.trim()) return setError('Enter your name first.');
    setBusy(true);
    setError(null);
    try {
      const token = await deviceToken();
      const t = await createTable(name.trim(), token);
      await saveTable(t.code, name.trim());
      router.push(`/t/${t.code}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    const c = normalizeCode(code);
    if (c.length !== 6) return setError('Table codes have 6 characters.');
    if (name.trim()) await saveTable(c, name.trim());
    router.push(`/t/${c}`);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>80 Points</Text>
      <Text style={styles.subtitle}>A card game for four friends</Text>

      <View style={styles.panel}>
        <Text style={styles.label}>Your name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Name" maxLength={24} autoCapitalize="words" />
        <Button title={busy ? 'Creating…' : 'New table'} onPress={newTable} disabled={busy} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.label}>Join with a code</Text>
        <TextInput style={styles.input} value={code} onChangeText={setCode} placeholder="K7Q XRM" autoCapitalize="characters" maxLength={8} />
        <Button title="Join" kind="secondary" onPress={join} />
      </View>

      {busy && <ActivityIndicator color={colors.white} />}
      {error && <Text style={styles.error}>{error}</Text>}

      {recent.length > 0 && (
        <View style={styles.panel}>
          <Text style={styles.label}>Resume</Text>
          <FlatList
            data={recent}
            keyExtractor={(t) => t.code}
            renderItem={({ item }) => (
              <Pressable style={styles.resume} onPress={() => router.push(`/t/${item.code}`)} accessibilityRole="button">
                <Text style={styles.resumeCode}>{item.code.slice(0, 3)} {item.code.slice(3)}</Text>
                <Text style={styles.resumeName}>as {item.name}</Text>
              </Pressable>
            )}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.felt, padding: 20, gap: 14 },
  title: { fontSize: 36, fontWeight: '800', color: colors.white, marginTop: 24 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginBottom: 8 },
  panel: { backgroundColor: colors.feltDark, borderRadius: radius, padding: 14, gap: 10 },
  label: { color: colors.white, fontWeight: '600' },
  input: { backgroundColor: colors.white, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  error: { color: '#ffd7d4', fontWeight: '600' },
  resume: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  resumeCode: { color: colors.white, fontWeight: '700', letterSpacing: 2 },
  resumeName: { color: 'rgba(255,255,255,0.75)' },
});
