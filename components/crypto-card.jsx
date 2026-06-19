import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppColors } from '@/constants/theme';

function formatPrice(price) {
  if (price >= 1) {
    return '$' + price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return '$' + price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
}

export function CryptoCard({ coin }) {
  const isPositive = (coin.price_change_percentage_24h ?? 0) >= 0;
  const changeColor = isPositive ? AppColors.positive : AppColors.negative;

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() =>
        router.push({
          pathname: '/detail',
          params: { id: coin.id },
        })
      }
    >
      <View style={styles.left}>
        <Image source={coin.image} style={styles.logo} contentFit="cover" />
        <View style={styles.info}>
          <Text style={styles.symbol}>{coin.symbol?.toUpperCase()}</Text>
          <Text style={styles.name} numberOfLines={1}>{coin.name}</Text>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={styles.price}>{formatPrice(coin.current_price)}</Text>
        <View style={[styles.changeBadge, { backgroundColor: isPositive ? 'rgba(14,203,129,0.12)' : 'rgba(246,70,93,0.12)' }]}>
          <Text style={[styles.change, { color: changeColor }]}>
            {isPositive ? '+' : ''}
            {(coin.price_change_percentage_24h ?? 0).toFixed(2)}%
          </Text>
        </View>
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
    gap: 4,
  },
  price: {
    fontSize: 15,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  changeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    minWidth: 64,
    alignItems: 'center',
  },
  change: {
    fontSize: 12,
    fontWeight: '600',
  },
});
