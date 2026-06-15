import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppColors } from '@/constants/theme';

// Formatea precios con separador de miles y decimales apropiados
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
      onPress={() =>
        router.push({
          pathname: '/detail',
          params: { id: coin.id },
        })
      }
    >
      <View style={styles.card}>
        {/* Logo y ranking */}
        <View style={styles.logoContainer}>
          {coin.market_cap_rank && (
            <View style={styles.rankBadge}>
              <Text style={styles.rankText}>{coin.market_cap_rank}</Text>
            </View>
          )}
          <Image source={coin.image} style={styles.logo} contentFit="cover" />
        </View>

        {/* Nombre y símbolo */}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{coin.name}</Text>
          <Text style={styles.symbol}>{coin.symbol?.toUpperCase()}</Text>
        </View>

        {/* Precio y cambio */}
        <View style={styles.priceContainer}>
          <Text style={styles.price}>{formatPrice(coin.current_price)}</Text>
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 14,
    gap: 12,
  },
  logoContainer: {
    position: 'relative',
  },
  rankBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    backgroundColor: AppColors.surfaceBright,
    borderRadius: 8,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  rankText: {
    fontSize: 9,
    fontWeight: '700',
    color: AppColors.textSecondary,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  symbol: {
    fontSize: 13,
    color: AppColors.textMuted,
  },
  priceContainer: {
    alignItems: 'flex-end',
    gap: 2,
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  change: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
});
