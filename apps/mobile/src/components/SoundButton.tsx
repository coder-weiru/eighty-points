/**
 * The 🔊 button. It mutes and unmutes, and when the app can tell speech is blocked it shows ⚠️: a tap then
 * plays "Sound check!" (which also unblocks the browser) and explains what else to try. iPhones get a
 * one-time tip about the silent switch, which a web page can't detect.
 */
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { VOICE_KINDS, VOICE_PITCHES, type VoiceChoice } from '@eighty-points/protocol';
import { getLang, tr, useLang } from '../lib/lang';
import { clearRefused, isAppleMobileWeb, markRefused, markStarted, onVoicesChanged, speechHealth, type SpeechHealth } from '../lib/soundCheck';
import { getItem, setItem } from '../lib/storage';
import { colors } from '../theme';
import { Button } from './Button';
import { speechLang } from './useAnnouncer';

const TIP_SEEN = 'sound_tip_seen';

const IPHONE_TIP = 'No sound? Flip the silent switch on the side of your iPhone off and turn the volume up.';
const TIPS: Record<Exclude<SpeechHealth, 'ok'>, string> = {
  needsTap: 'Your browser speaks only after a tap. Tap 🔊 to start the voices.',
  noVoice: 'This device has no voice for this language. Add one in Settings → Accessibility → Spoken Content → Voices.',
  unsupported: "This browser can't speak. Try Safari or Chrome.",
};

type Props = {
  muted: boolean;
  setMuted: (m: boolean) => void;
  /** My voice as everyone hears it, and how to change and hear it. */
  voice: VoiceChoice;
  onVoice: (v: VoiceChoice) => void;
  onTest: () => void;
};

const KIND_LABEL: Record<VoiceChoice['kind'], string> = { auto: 'Auto', man: 'Man', woman: 'Woman' };
const PITCH_LABEL: Record<VoiceChoice['pitch'], string> = { low: 'Low', normal: 'Normal', high: 'High' };

export function SoundButton({ muted, setMuted, voice, onVoice, onTest }: Props) {
  const [menu, setMenu] = useState(false);
  const lang = useLang();
  const [health, setHealth] = useState<SpeechHealth>(() => speechHealth(getLang()));
  const [tip, setTip] = useState<string | null>(null);

  useEffect(() => {
    const check = () => setHealth(speechHealth(getLang()));
    check();
    const timer = setInterval(check, 1500);
    const off = onVoicesChanged(check);
    return () => {
      clearInterval(timer);
      off();
    };
  }, [lang]);

  // The first game on an iPhone: say once that the silent switch mutes the voices.
  useEffect(() => {
    if (!isAppleMobileWeb()) return;
    void getItem(TIP_SEEN).then((seen) => {
      if (!seen) {
        setTip(IPHONE_TIP);
        void setItem(TIP_SEEN, '1');
      }
    });
  }, []);

  const soundCheck = () => {
    clearRefused();
    Speech.stop();
    Speech.speak(tr('Sound check!'), { language: speechLang(), volume: 1, onStart: markStarted, onError: markRefused });
    setTimeout(() => setHealth(speechHealth(getLang())), 600);
  };

  const warn = !muted && health !== 'ok';
  const onPress = () => {
    if (muted) {
      setMuted(false);
      soundCheck();
      return;
    }
    if (health !== 'ok') {
      soundCheck();
      setTip(health === 'needsTap' && isAppleMobileWeb() ? IPHONE_TIP : TIPS[health]);
      return;
    }
    setTip(null);
    setMenu((m) => !m);
  };
  const pick = (v: VoiceChoice) => {
    onVoice(v);
    // Let the table hear the change before the test line plays.
    setTimeout(onTest, 400);
  };

  return (
    <>
      <Button small kind="ghost" title={muted ? '🔇' : warn ? '🔊⚠️' : '🔊'} onPress={onPress} />
      {menu && !tip && (
        <View style={[styles.tip, styles.menu]}>
          <View style={styles.menuRow}>
            <Text style={styles.menuLabel}>{tr('Sound')}</Text>
            <Chip on={!muted} label={tr('On')} onPress={() => setMuted(false)} />
            <Chip on={muted} label={tr('Mute')} onPress={() => setMuted(true)} />
          </View>
          <View style={styles.menuRow}>
            <Text style={styles.menuLabel}>{tr('My voice')}</Text>
            {VOICE_KINDS.map((k) => (
              <Chip key={k} on={voice.kind === k} label={tr(KIND_LABEL[k])} onPress={() => pick({ ...voice, kind: k })} />
            ))}
          </View>
          <View style={styles.menuRow}>
            <Text style={styles.menuLabel}>{tr('Pitch')}</Text>
            {VOICE_PITCHES.map((p) => (
              <Chip key={p} on={voice.pitch === p} label={tr(PITCH_LABEL[p])} onPress={() => pick({ ...voice, pitch: p })} />
            ))}
          </View>
          <View style={styles.menuRow}>
            <Chip on={false} label={`▶ ${tr('Test my voice')}`} onPress={onTest} />
            <View style={{ flex: 1 }} />
            <Chip on={false} label="✕" onPress={() => setMenu(false)} />
          </View>
          <Text style={styles.menuHint}>{tr('Everyone at the table hears you with this voice.')}</Text>
        </View>
      )}
      {tip && (
        <Pressable style={styles.tip} onPress={() => setTip(null)} accessibilityRole="button" accessibilityHint={tr('Close')}>
          <Text style={styles.tipText}>{tr(tip)}</Text>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      )}
    </>
  );
}

function Chip({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.chip, on && styles.chipOn]}>
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  menu: { flexDirection: 'column', alignItems: 'stretch', gap: 8, backgroundColor: '#fffdf5' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  menuLabel: { width: 64, color: '#333', fontWeight: '800', fontSize: 13 },
  menuHint: { color: '#666', fontSize: 11 },
  chip: { borderRadius: 14, borderWidth: 1, borderColor: '#bbb', paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#fff' },
  chipOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: '#333', fontWeight: '700', fontSize: 13 },
  chipTextOn: { color: '#1d1a18' },
  // Above the status line, which sits on its own row over the buttons.
  tip: { position: 'absolute', left: 8, right: 8, bottom: '100%', marginBottom: 52, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff8e1', borderRadius: 12, borderWidth: 1, borderColor: colors.gold, padding: 10, zIndex: 80, elevation: 14 },
  tipText: { flex: 1, color: '#333', fontWeight: '600', fontSize: 13 },
  close: { color: '#666', fontWeight: '800' },
});

