import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { useFestive } from '../lib/festive';
import { colors } from '../theme';
import { Snow } from './Snow';

/** The green table background used on every screen. At Christmas, snow falls over it. */
export function Felt({ children }: { children: ReactNode }) {
  const festive = useFestive();
  return (
    <LinearGradient colors={[colors.feltLight, colors.felt, colors.feltDark]} locations={[0, 0.45, 1]} style={styles.fill}>
      {festive && <Snow />}
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
