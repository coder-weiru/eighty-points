/**
 * The 🔊 button. It mutes and unmutes, and when the app can tell speech is blocked it shows ⚠️: a tap then
 * plays "Sound check!" (which also unblocks the browser) and explains what else to try. iPhones get a
 * one-time tip about the silent switch, which a web page can't detect.
 */
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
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

export function SoundButton({ muted, setMuted }: { muted: boolean; setMuted: (m: boolean) => void }) {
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
    setMuted(true);
  };

  return (
    <>
      <Button small kind="ghost" title={muted ? '🔇' : warn ? '🔊⚠️' : '🔊'} onPress={onPress} />
      {tip && (
        <Pressable style={styles.tip} onPress={() => setTip(null)} accessibilityRole="button" accessibilityHint={tr('Close')}>
          <Text style={styles.tipText}>{tr(tip)}</Text>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  // Above the status line, which sits on its own row over the buttons.
  tip: { position: 'absolute', left: 8, right: 8, bottom: '100%', marginBottom: 52, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff8e1', borderRadius: 12, borderWidth: 1, borderColor: colors.gold, padding: 10, zIndex: 80, elevation: 14 },
  tipText: { flex: 1, color: '#333', fontWeight: '600', fontSize: 13 },
  close: { color: '#666', fontWeight: '800' },
});

