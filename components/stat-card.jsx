import { StyleSheet, Text, View } from 'react-native';
import { AppColors, Fonts } from '@/constants/theme';

export function StatCard({ label, value, change }) {
  const isPositive = change >= 0;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {change !== 0 && (
        <Text style={[styles.change, { color: isPositive ? AppColors.positive : AppColors.negative }]}>
          {isPositive ? '+' : ''}{change}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.surface,
    borderRadius: 8,
    padding: 14,
    gap: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.5,
    color: AppColors.textMuted,
    textTransform: 'uppercase',
    fontFamily: Fonts?.mono,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  change: {
    fontSize: 13,
    fontWeight: '600',
  },
});
