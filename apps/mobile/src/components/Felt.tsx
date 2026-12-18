import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { useFestive, useHoliday, useWorld } from '../lib/theme';
import { HolidayFall, HolidayTop } from './holidays';
import { BeautiesGarden, ImmortalSea, LiaozhaiTemple, PoetsMoon, SummerSky, SymbolsSky } from './worlds2';
import { useWindowDimensions } from 'react-native';
import { InkLandscape } from './threeKingdoms';
import { SongSkyline } from './squad';
import { MarshReeds } from './waterMargin';
import { GardenWall } from './redChamber';
import { WestRoad } from './journeyWest';
import { Snowfall } from './festive';

/** The background on every screen, in the table's world: snow at Christmas, petals at 春节, osmanthus at Mid-Autumn. */
export function Felt({ children }: { children: ReactNode }) {
  const festive = useFestive();
  const world = useWorld();
  const heroes = world === 'threekingdoms';
  const squad = world === 'squad';
  const marsh = world === 'watermargin';
  const garden = world === 'redchamber';
  const west = world === 'journeywest';
  const holiday = useHoliday();
  const { width } = useWindowDimensions();
  const gradient: Record<string, [string, string, string]> = {
    foursymbols: ['#4a3f2a', '#2e2618', '#16120a'],
    immortals: ['#2f6a8a', '#1c4560', '#0c2234'],
    beauties: ['#7a4a5e', '#53303f', '#2a1720'],
    tangpoets: ['#5a5446', '#3a362c', '#1c1a14'],
    liaozhai: ['#2c2a40', '#1a1828', '#0a0912'],
  };
  const colorsFor: [string, string, string] = heroes ? ['#44524e', '#2a3532', '#141b19'] : squad ? ['#5a5440', '#37382a', '#1c1e16'] : marsh ? ['#2f5a55', '#1d3b38', '#0e201e'] : garden ? ['#6a3a3e', '#47252a', '#261316'] : west ? ['#3f6a8f', '#284a6a', '#142a40'] : gradient[world] ?? (festive ? ['#23744f', '#17583a', '#0c3322'] : ['#2a3a6e', '#18224a', '#0a0f26']);
  return (
    <LinearGradient colors={colorsFor} locations={[0, 0.45, 1]} style={styles.fill}>
      {heroes && <InkLandscape />}
      {squad && <SongSkyline />}
      {marsh && <MarshReeds />}
      {garden && <GardenWall />}
      {west && <WestRoad />}
      {world === 'classic' && !festive && <SummerSky />}
      {world === 'foursymbols' && <SymbolsSky />}
      {world === 'immortals' && <ImmortalSea />}
      {world === 'beauties' && <BeautiesGarden />}
      {world === 'tangpoets' && <PoetsMoon />}
      {world === 'liaozhai' && <LiaozhaiTemple />}
      {holiday && <HolidayTop width={width} kind={holiday} />}
      {children}
      {festive && <Snowfall />}
      {holiday && <HolidayFall kind={holiday} />}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
