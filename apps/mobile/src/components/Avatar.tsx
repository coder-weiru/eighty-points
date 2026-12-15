import { FIGURES, type Figure } from '@eighty-points/protocol';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Ellipse, Svg } from 'react-native-svg';
import { colors, nativeDriver } from '../theme';
import { CrownIcon } from './art';
import { useFestive } from '../lib/festive';
import { FestiveHat, HAT_HEADROOM, Scarf, hatFor } from './christmas';
import { FigureBody, FigureHead } from './figures';

type Props = {
  name: string;
  /** Shown under the figure instead of the name, e.g. "Wei (you)". */
  label?: string;
  figure?: Figure | null;
  /** Used to pick a figure when the server sent none (tables made before figures). */
  seat?: number;
  team: 'us' | 'them';
  host?: boolean;
  active?: boolean;
  away?: boolean;
  cards?: number;
  size?: number;
};

/** A player at the table: their bouncing figure on a team-coloured stand, a crown for the host, and their name. */
export function Avatar({ name, label, figure, seat = 0, team, host, active, away, cards, size = 48 }: Props) {
  const ring = team === 'us' ? colors.us : colors.them;
  const fig = figure ?? FIGURES[seat % FIGURES.length]!;
  return (
    <View style={styles.wrap} accessibilityLabel={`${name}${host ? ', host' : ''}${active ? ', playing now' : ''}${away ? ', away' : ''}`}>
      <View>
        <FigureView figure={fig} tint={seat} size={size + 8} active={!!active} still={!!away} stand={ring} host={!!host} />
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

type FigureProps = {
  figure: Figure;
  tint?: number;
  size: number;
  active?: boolean;
  still?: boolean;
  stand?: string;
  host?: boolean;
  /** Christmas hat and scarf. Defaults to the season (see lib/season.ts). */
  festive?: boolean;
};

/**
 * One figure, alive: it hops now and then (often and higher on its turn), squashes a little when it lands, bobs
 * its head and blinks. `size` is the figure's width. At Christmas it wears a hat (the host keeps the crown) and a scarf.
 */
export function FigureView({ figure, tint, size, active = false, still = false, stand, host = false, festive: festiveProp }: FigureProps) {
  const season = useFestive();
  const festive = festiveProp ?? season;
  const hat = hatFor(figure, tint);
  const hop = useRef(new Animated.Value(0)).current;
  const squash = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0.5)).current;
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (still) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const jump = () => {
      if (stopped) return;
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: active ? 240 : 200, easing: Easing.out(Easing.quad), useNativeDriver: nativeDriver }),
        Animated.timing(hop, { toValue: 0, duration: active ? 240 : 200, easing: Easing.in(Easing.quad), useNativeDriver: nativeDriver }),
        Animated.timing(squash, { toValue: 1, duration: 70, useNativeDriver: nativeDriver }),
        Animated.spring(squash, { toValue: 0, friction: 4, tension: 160, useNativeDriver: nativeDriver }),
      ]).start(() => {
        timer = setTimeout(jump, active ? 150 : 1400 + Math.random() * 2600);
      });
    };
    timer = setTimeout(jump, Math.random() * (active ? 200 : 1500));
    return () => {
      stopped = true;
      clearTimeout(timer);
      hop.stopAnimation();
      squash.stopAnimation();
    };
  }, [active, still, hop, squash]);

  useEffect(() => {
    if (still) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 950, easing: Easing.inOut(Easing.sin), useNativeDriver: nativeDriver }),
        Animated.timing(bob, { toValue: 0, duration: 950, easing: Easing.inOut(Easing.sin), useNativeDriver: nativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [still, bob]);

  useEffect(() => {
    if (still) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        setBlink(true);
        t = setTimeout(() => {
          setBlink(false);
          next();
        }, 130);
      }, 2200 + Math.random() * 3200);
    };
    next();
    return () => clearTimeout(t);
  }, [still]);

  const headH = (size * 56) / 64;
  const bodyH = (size * 36) / 64;
  const neck = size * 0.14;
  const height = headH + bodyH - neck;
  const amp = active ? size * 0.2 : size * 0.07;

  return (
    <View style={{ width: size, height: height + size * 0.12, opacity: still ? 0.5 : 1 }}>
      {/* Stand and shadow stay on the ground; the shadow shrinks while the figure is in the air. */}
      <View style={[StyleSheet.absoluteFill, { top: height - size * 0.1 }]}>
        {active && <View style={[styles.glow, { width: size * 1.1, height: size * 0.36, left: -size * 0.05, borderRadius: size }]} />}
        <Svg width={size} height={size * 0.24} viewBox="0 0 64 16">
          <Ellipse cx={32} cy={8} rx={27} ry={6.5} fill={stand ?? '#555'} opacity={0.85} />
          <Ellipse cx={32} cy={6.6} rx={27} ry={5.4} fill="rgba(255,255,255,0.25)" />
        </Svg>
      </View>
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: size,
          height,
          transformOrigin: 'bottom',
          transform: [
            { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -amp] }) },
            { scaleY: squash.interpolate({ inputRange: [0, 1], outputRange: [1, 0.88] }) },
            { scaleX: squash.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
          ],
        }}
      >
        <View style={{ position: 'absolute', top: headH - neck, left: 0 }}>
          <Svg width={size} height={bodyH} viewBox="0 0 64 36">
            <FigureBody figure={figure} {...(tint !== undefined ? { tint } : {})} />
            {festive && <Scarf hat={hat} />}
          </Svg>
        </View>
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            transformOrigin: 'bottom',
            transform: [{ rotate: bob.interpolate({ inputRange: [0, 1], outputRange: [active ? '-12deg' : '-7deg', active ? '12deg' : '7deg'] }) }],
          }}
        >
          <Svg width={size} height={headH} viewBox="0 0 64 56">
            <FigureHead figure={figure} blink={blink} {...(tint !== undefined ? { tint } : {})} />
          </Svg>
          {festive && !host && (
            <Svg
              width={size}
              height={(headH * (56 + HAT_HEADROOM)) / 56}
              viewBox={`0 ${-HAT_HEADROOM} 64 ${56 + HAT_HEADROOM}`}
              style={{ position: 'absolute', left: 0, top: (-headH * HAT_HEADROOM) / 56 }}
            >
              <FestiveHat figure={figure} hat={hat} />
            </Svg>
          )}
          {host && (
            <View style={[styles.crown, { top: -size * 0.16, left: size / 2 - 10 }]}>
              <CrownIcon size={20} />
            </View>
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', width: 84 },
  glow: { position: 'absolute', top: -4, backgroundColor: colors.gold, opacity: 0.55 },
  crown: { position: 'absolute' },
  count: { position: 'absolute', right: -8, bottom: 6, backgroundColor: colors.paper, borderRadius: 10, minWidth: 22, paddingHorizontal: 5, paddingVertical: 1, alignItems: 'center' },
  countText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  name: { marginTop: 2, fontWeight: '800', fontSize: 14, maxWidth: 84, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 },
  awayText: { color: '#ffd7a0', fontSize: 11 },
});
