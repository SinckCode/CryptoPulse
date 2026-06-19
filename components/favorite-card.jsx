import { Ionicons } from '@expo/vector-icons';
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

export function FavoriteCard({ coin }) {
  const isPositive = (coin.price_change_percentage_24h ?? 0) >= 0;

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: '/detail', params: { id: coin.id } })
      }
    >
      <View style={styles.card}>
        <View style={styles.topRow}>
          <Image source={coin.image} style={styles.logo} contentFit="cover" />
          <Ionicons name="star" size={14} color={AppColors.primary} />
        </View>
        <Text style={styles.symbol}>{coin.symbol?.toUpperCase()}</Text>
        <Text style={[styles.change, { color: isPositive ? AppColors.positive : AppColors.negative }]}>
          {isPositive ? '+' : ''}{(coin.price_change_percentage_24h ?? 0).toFixed(2)}%
        </Text>
        <Text style={styles.price}>{formatPrice(coin.current_price)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 120,
    backgroundColor: AppColors.surface,
    borderRadius: 8,
    padding: 12,
    gap: 4,
    marginRight: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  symbol: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginTop: 4,
  },
  change: {
    fontSize: 12,
    fontWeight: '600',
  },
  price: {
    fontSize: 12,
    color: AppColors.textMuted,
  },
});
