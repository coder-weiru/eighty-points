import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { nativeDriver } from '../theme';

const FLAKES = 18;

/** Gentle snow falling over the whole screen, behind everything that can be tapped. */
export function Snow() {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  // Fixed per flake: where it falls, how big, how fast, how far it sways, and where in its fall it starts.
  const flakes = useMemo(
    () =>
      Array.from({ length: FLAKES }, (_, i) => ({
        x: ((i * 37) % 100) / 100,
        r: 2 + ((i * 7) % 4),
        ms: 9000 + ((i * 1300) % 7000),
        sway: 6 + ((i * 5) % 14),
        start: ((i * 53) % 100) / 100,
      })),
    [],
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={onLayout}>
      {size.h > 0 && flakes.map((f, i) => <Flake key={i} {...f} w={size.w} h={size.h} />)}
    </View>
  );
}

function Flake({ x, r, ms, sway, start, w, h }: { x: number; r: number; ms: number; sway: number; start: number; w: number; h: number }) {
  const fall = useRef(new Animated.Value(start)).current;
  useEffect(() => {
    let stopped = false;
    const run = (from: number) => {
      fall.setValue(from);
      Animated.timing(fall, { toValue: 1, duration: ms * (1 - from), easing: Easing.linear, useNativeDriver: nativeDriver }).start(({ finished }) => {
        if (finished && !stopped) run(0);
      });
    };
    run(start);
    return () => {
      stopped = true;
      fall.stopAnimation();
    };
  }, [fall, ms, start]);
  return (
    <Animated.View
      style={[
        styles.flake,
        {
          left: x * w,
          width: r * 2,
          height: r * 2,
          borderRadius: r,
          opacity: 0.35 + r * 0.08,
          transform: [
            { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [-12, h + 12] }) },
            { translateX: fall.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, sway, 0, -sway, 0] }) },
          ],
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({ flake: { position: 'absolute', top: 0, backgroundColor: '#ffffff' } });
