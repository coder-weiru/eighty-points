import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { useFestive, useWorld } from '../lib/theme';
import { InkLandscape } from './threeKingdoms';
import { SongSkyline } from './squad';
import { MarshReeds } from './waterMargin';
import { GardenWall } from './redChamber';
import { WestRoad } from './journeyWest';
import { colors } from '../theme';
import { Snowfall } from './festive';

/** The green table background used on every screen, with falling snow in the Christmas look. */
export function Felt({ children }: { children: ReactNode }) {
  const festive = useFestive();
  const world = useWorld();
  const heroes = world === 'threekingdoms';
  const squad = world === 'squad';
  const marsh = world === 'watermargin';
  const garden = world === 'redchamber';
  const west = world === 'journeywest';
  return (
    <LinearGradient colors={heroes ? ['#44524e', '#2a3532', '#141b19'] : squad ? ['#5a5440', '#37382a', '#1c1e16'] : marsh ? ['#2f5a55', '#1d3b38', '#0e201e'] : garden ? ['#6a3a3e', '#47252a', '#261316'] : west ? ['#3f6a8f', '#284a6a', '#142a40'] : festive ? ['#23744f', '#17583a', '#0c3322'] : [colors.feltLight, colors.felt, colors.feltDark]} locations={[0, 0.45, 1]} style={styles.fill}>
      {heroes && <InkLandscape />}
      {squad && <SongSkyline />}
      {marsh && <MarshReeds />}
      {garden && <GardenWall />}
      {west && <WestRoad />}
      {children}
      {festive && <Snowfall />}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
