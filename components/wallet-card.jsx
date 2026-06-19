import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppColors } from '@/constants/theme';

function formatPrice(price) {
  if (!price) return '$0.00';
  return '$' + price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatAmount(amount) {
  if (amount >= 1) return amount.toFixed(4);
  if (amount >= 0.0001) return amount.toFixed(6);
  return amount.toFixed(8);
}

export function WalletCard({ holding, currentPrice }) {
  const value = holding.amount * (currentPrice ?? 0);

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => router.push({ pathname: '/detail', params: { id: holding.id } })}
    >
      <View style={styles.left}>
        <Image source={holding.image} style={styles.logo} contentFit="cover" />
        <View style={styles.info}>
          <Text style={styles.symbol}>{holding.symbol?.toUpperCase()}</Text>
          <Text style={styles.name} numberOfLines={1}>{holding.name}</Text>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={styles.value}>{formatPrice(value)}</Text>
        <Text style={styles.amount}>
          {formatAmount(holding.amount)} {holding.symbol?.toUpperCase()}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: AppColors.border,
  },
  rowPressed: {
    backgroundColor: AppColors.surfaceHigh,
    borderRadius: 4,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  symbol: {
    fontSize: 15,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  name: {
    fontSize: 12,
    color: AppColors.textMuted,
  },
  right: {
    alignItems: 'flex-end',
    gap: 2,
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  amount: {
    fontSize: 12,
    color: AppColors.textMuted,
  },
});
