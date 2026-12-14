import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, shadow } from '../theme';

type Props = {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  icon?: ReactNode;
  small?: boolean;
};

export function Button({ title, onPress, kind = 'primary', disabled, icon, small }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        styles[kind],
        kind !== 'ghost' && shadow,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.row}>
        {icon}
        <Text style={[styles.text, small && styles.smallText, (kind === 'danger' || kind === 'ghost') && styles.lightText]}>{title}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  small: { paddingVertical: 8, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  primary: { backgroundColor: colors.gold },
  secondary: { backgroundColor: colors.paper },
  danger: { backgroundColor: colors.danger },
  ghost: { backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  disabled: { opacity: 0.4 },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  text: { fontWeight: '800', color: colors.ink, fontSize: 16 },
  smallText: { fontSize: 14 },
  lightText: { color: colors.white },
});
