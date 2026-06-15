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
          <Ionicons name="star" size={14} color={AppColors.textMuted} />
        </View>
        <Text style={styles.symbol}>{coin.symbol?.toUpperCase()}</Text>
        <Text style={[styles.price, { color: isPositive ? AppColors.positive : AppColors.negative }]}>
          {formatPrice(coin.current_price)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 130,
    backgroundColor: AppColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 12,
    gap: 6,
    marginRight: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  symbol: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  price: {
    fontSize: 13,
    fontWeight: '600',
  },
});
