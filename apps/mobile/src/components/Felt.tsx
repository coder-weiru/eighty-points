import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { colors } from '../theme';

/** The green table background used on every screen. */
export function Felt({ children }: { children: ReactNode }) {
  return (
    <LinearGradient colors={[colors.feltLight, colors.felt, colors.feltDark]} locations={[0, 0.45, 1]} style={styles.fill}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
