import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, nativeDriver } from '../theme';
import { CrownIcon } from './art';

type Props = {
  name: string;
  /** Shown under the badge instead of the name, e.g. "Wei (you)". */
  label?: string;
  team: 'us' | 'them';
  host?: boolean;
  active?: boolean;
  away?: boolean;
  cards?: number;
  size?: number;
};

const initials = (name: string) =>
  name.trim().split(/\s+/).map((w) => w[0]?.toUpperCase() ?? '').join('').slice(0, 2) || '?';

/** A player's round badge: initials, a team-colour ring, a crown for the host and a glow on their turn. */
export function Avatar({ name, label, team, host, active, away, cards, size = 48 }: Props) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: nativeDriver }),
        Animated.timing(pulse, { toValue: 0, duration: 700, useNativeDriver: nativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  const ring = team === 'us' ? colors.us : colors.them;
  return (
    <View style={styles.wrap} accessibilityLabel={`${name}${host ? ', host' : ''}${active ? ', playing now' : ''}${away ? ', away' : ''}`}>
      <View style={{ width: size + 12, height: size + 12, alignItems: 'center', justifyContent: 'center' }}>
        {active && (
          <Animated.View
            style={[
              styles.glow,
              { width: size + 12, height: size + 12, borderRadius: (size + 12) / 2, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) },
            ]}
          />
        )}
        <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, borderColor: ring }, away && styles.away]}>
          <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initials(name)}</Text>
        </View>
        {host && (
          <View style={styles.crown}>
            <CrownIcon size={20} />
          </View>
        )}
        {cards !== undefined && (
          <View style={styles.count}>
            <Text style={styles.countText}>{cards}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.name, { color: ring }]} numberOfLines={1}>{label ?? name}</Text>
      {away && <Text style={styles.awayText}>away</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', width: 84 },
  glow: { position: 'absolute', backgroundColor: colors.gold },
  circle: { backgroundColor: '#24324a', borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  away: { opacity: 0.45 },
  initials: { color: colors.white, fontWeight: '800' },
  crown: { position: 'absolute', top: -8, alignSelf: 'center' },
  count: { position: 'absolute', right: -2, bottom: 0, backgroundColor: colors.paper, borderRadius: 10, minWidth: 22, paddingHorizontal: 5, paddingVertical: 1, alignItems: 'center' },
  countText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  name: { marginTop: 4, fontWeight: '800', fontSize: 14, maxWidth: 84, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 },
  awayText: { color: '#ffd7a0', fontSize: 11 },
});
