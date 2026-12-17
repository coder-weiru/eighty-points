import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { themedSeats } from '../../src/components/themedNames';
import { isWorld, TableLookProvider, usePhoneWorld } from '../../src/lib/theme';
import { tr, useLang } from '../../src/lib/lang';
import { Felt } from '../../src/components/Felt';
import { Game } from '../../src/components/Game';
import { Lobby } from '../../src/components/Lobby';
import { normalizeCode, previewTable } from '../../src/lib/api';
import { deviceToken, savedTables, saveTable } from '../../src/lib/storage';
import { useTable } from '../../src/lib/useTable';
import { colors, radius } from '../../src/theme';

export default function TableScreen() {
  const lang = useLang();
  const params = useLocalSearchParams<{ code: string }>();
  const code = normalizeCode(String(params.code ?? ''));
  const [token, setToken] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [isTest, setIsTest] = useState(false);

  useEffect(() => {
    void (async () => {
      setToken(await deviceToken());
      const saved = (await savedTables()).find((t) => t.code === code);
      if (saved) setName(saved.name); // '' = go by my figure's name
      setLoaded(true);
      // Warn before joining a test table, where every hand is shown to everyone.
      if (!saved) void previewTable(code).then((p) => setIsTest(!!p?.testMode)).catch(() => {});
    })();
  }, [code]);

  const t = useTable(code, token, name);
  const phoneWorld = usePhoneWorld();
  const look = t.table?.look ?? null;
  const theme = look && isWorld(look.world) ? look.world : phoneWorld;

  if (!loaded) return <Centered><ActivityIndicator color={colors.white} /></Centered>;

  if (name === null) {
    return (
      <Centered>
        <View style={styles.panel}>
          <Text style={styles.heading}>{tr(`Join table ${code.slice(0, 3)} ${code.slice(3)}`)}</Text>
          {isTest && <Text style={styles.testNote}>🧪 {tr('Test table: everyone can see every hand.')}</Text>}
          <TextInput style={styles.input} value={draft} onChangeText={setDraft} placeholder={tr('Your name (optional: Bear, Fox…)')} maxLength={24} autoFocus />
          <Button
            title={tr('Join')}
            onPress={() => {
              const n = draft.trim();
              void saveTable(code, n).then(() => setName(n));
            }}
          />
        </View>
      </Centered>
    );
  }

  if (t.status === 'stopped' && !t.table) {
    return (
      <Centered>
        <Text style={styles.message}>{tr(t.error ?? t.stopReason ?? 'Could not join this table.')}</Text>
        <Button title={tr('Home')} kind="secondary" onPress={() => router.replace('/')} />
      </Centered>
    );
  }

  if (!t.table || t.seat === null) {
    return (
      <Centered>
        <ActivityIndicator color={colors.white} />
        <Text style={styles.message}>{tr(t.error ?? 'Connecting…')}</Text>
      </Centered>
    );
  }

  return (
    <TableLookProvider value={look}>
    <Felt>
    <SafeAreaView style={styles.screen}>
      {t.status !== 'open' && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{tr(t.status === 'stopped' ? t.stopReason ?? 'Disconnected' : 'Reconnecting…')}</Text>
        </View>
      )}
      {t.table.status === 'lobby' ? (
        <Lobby table={themedSeats(t.table, theme, lang)} me={t.seat} isCreator={t.isCreator} send={t.send} />
      ) : (
        <Game table={themedSeats(t.table, theme, lang)} me={t.seat} isCreator={t.isCreator} last={t.last} send={t.send} rejected={t.rejected} said={t.said} reacted={t.reacted} />
      )}
      {t.error && (
        <View style={styles.toast}>
          <Text style={styles.toastText} onPress={t.clearError}>{tr(t.error)}</Text>
        </View>
      )}
    </SafeAreaView>
    </Felt>
    </TableLookProvider>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <Felt>
      <SafeAreaView style={[styles.screen, styles.centered]}>{children}</SafeAreaView>
    </Felt>
  );
}

const styles = StyleSheet.create({
  testNote: { color: '#ffd84a', fontWeight: '800', fontSize: 14, marginBottom: 10 },
  screen: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  panel: { backgroundColor: colors.feltDark, borderRadius: radius, padding: 16, gap: 12, width: '100%', maxWidth: 420 },
  heading: { color: colors.white, fontSize: 20, fontWeight: '700' },
  input: { backgroundColor: colors.white, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  message: { color: colors.white, fontSize: 16, textAlign: 'center' },
  banner: { backgroundColor: '#7a5c00', padding: 6, alignItems: 'center' },
  bannerText: { color: colors.white, fontWeight: '600' },
  toast: { position: 'absolute', left: 16, right: 16, bottom: 24, backgroundColor: colors.danger, borderRadius: radius, padding: 12 },
  toastText: { color: colors.white, fontWeight: '600', textAlign: 'center' },
});
