import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { useFestive, useThreeKingdoms } from '../lib/theme';
import { InkLandscape } from './threeKingdoms';
import { colors } from '../theme';
import { Snowfall } from './festive';

/** The green table background used on every screen, with falling snow in the Christmas look. */
export function Felt({ children }: { children: ReactNode }) {
  const festive = useFestive();
  const heroes = useThreeKingdoms();
  return (
    <LinearGradient colors={heroes ? ['#44524e', '#2a3532', '#141b19'] : festive ? ['#23744f', '#17583a', '#0c3322'] : [colors.feltLight, colors.felt, colors.feltDark]} locations={[0, 0.45, 1]} style={styles.fill}>
      {heroes && <InkLandscape />}
      {children}
      {festive && <Snowfall />}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
