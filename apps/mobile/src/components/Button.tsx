import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius } from '../theme';

type Props = { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; disabled?: boolean };

export function Button({ title, onPress, kind = 'primary', disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.base, styles[kind], disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={[styles.text, kind === 'secondary' && styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius, alignItems: 'center', minWidth: 88 },
  primary: { backgroundColor: colors.gold },
  secondary: { backgroundColor: 'rgba(255,255,255,0.9)' },
  danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.75 },
  text: { fontWeight: '700', color: colors.ink, fontSize: 15 },
  secondaryText: { color: colors.ink },
});
