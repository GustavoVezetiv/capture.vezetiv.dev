import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { type Colors, useStyles } from '../theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'light' | 'deep';
  disabled?: boolean;
  style?: ViewStyle;
};

export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: PrimaryButtonProps) {
  const styles = useStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.label, styles[`${variant}Label`]]}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    button: {
      alignItems: 'center',
      borderRadius: 16,
      justifyContent: 'center',
      minHeight: 52,
      paddingHorizontal: 16,
    },
    primary: { backgroundColor: colors.violet },
    secondary: { backgroundColor: colors.blockStrong },
    ghost: { backgroundColor: colors.block },
    danger: { backgroundColor: colors.dangerBlock },
    // Para usar dentro do bloco violeta.
    light: { backgroundColor: '#FFFFFF' },
    deep: { backgroundColor: colors.violetDeep },
    disabled: { opacity: 0.55 },
    pressed: { opacity: 0.8 },
    label: { fontSize: 16, fontWeight: '700' },
    primaryLabel: { color: '#FFFFFF' },
    secondaryLabel: { color: colors.ink },
    ghostLabel: { color: colors.ink },
    dangerLabel: { color: colors.dangerInk },
    lightLabel: { color: '#141414' },
    deepLabel: { color: '#FFFFFF' },
  });
