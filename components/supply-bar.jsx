import { StyleSheet, Text, View } from 'react-native';
import { AppColors, Fonts } from '@/constants/theme';

export function SupplyBar({ circulating, max }) {
  const percentage = max ? Math.min((circulating / max) * 100, 100) : 0;

  function formatSupply(num) {
    if (!num) return 'N/A';
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num.toFixed(0);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>⟳  Circulating Supply</Text>

      {/* Barra de progreso */}
      <View style={styles.barBackground}>
        <View style={[styles.barFill, { width: `${percentage}%` }]} />
      </View>

      <View style={styles.row}>
        <Text style={styles.percentage}>
          {percentage.toFixed(0)}% of Total Supply
        </Text>
        <Text style={styles.value}>{formatSupply(circulating)}</Text>
      </View>

      {max ? (
        <Text style={styles.maxSupply}>Max: {formatSupply(max)}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 14,
    gap: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1,
    color: AppColors.textMuted,
    textTransform: 'uppercase',
    fontFamily: Fonts?.mono,
  },
  barBackground: {
    height: 6,
    backgroundColor: AppColors.surfaceBright,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: AppColors.primary,
    borderRadius: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentage: {
    fontSize: 12,
    color: AppColors.textSecondary,
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  maxSupply: {
    fontSize: 12,
    color: AppColors.textMuted,
    textAlign: 'right',
  },
});
