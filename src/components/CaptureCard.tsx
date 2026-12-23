import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type CaptureStatus, VoiceCapture } from '../types/capture';
import { formatDateTime, formatDuration, formatStatus } from '../utils/format';
import { type Colors, useStyles } from '../theme';

type CaptureCardProps = {
  capture: VoiceCapture;
  onPress: () => void;
};

const STATUS_COLORS: Record<CaptureStatus, { background: string; ink: string }> = {
  local: { background: '#D5D5CF', ink: '#141414' },
  enviando: { background: '#FFCF3F', ink: '#2F2200' },
  enviado: { background: '#6546F0', ink: '#FFFFFF' },
  enviado_mock: { background: '#6546F0', ink: '#FFFFFF' },
  processado: { background: '#CDEB58', ink: '#1E2900' },
  erro: { background: '#FF8142', ink: '#2E0F00' },
};

export function CaptureCard({ capture, onPress }: CaptureCardProps) {
  const styles = useStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <Text style={styles.date}>{formatDateTime(capture.createdAt)}</Text>
        <View style={[styles.badge, { backgroundColor: STATUS_COLORS[capture.status].background }]}>
          <Text style={[styles.badgeText, { color: STATUS_COLORS[capture.status].ink }]}>{formatStatus(capture.status)}</Text>
        </View>
      </View>
      <Text style={styles.duration}>{formatDuration(capture.durationSeconds)}</Text>
      <Text style={styles.detail}>Abrir detalhes</Text>
    </Pressable>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.block,
      borderRadius: 22,
      gap: 8,
      padding: 18,
    },
    pressed: {
      opacity: 0.75,
    },
    header: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: 10,
      justifyContent: 'space-between',
    },
    date: {
      color: colors.soft,
      flex: 1,
      fontSize: 15,
    },
    badge: {
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 4,
    },
    badgeText: {
      fontSize: 14,
      fontWeight: '700',
    },
    duration: {
      color: colors.ink,
      fontSize: 34,
      fontWeight: '700',
    },
    detail: {
      color: colors.violetText,
      fontSize: 15,
      fontWeight: '700',
    },
  });
