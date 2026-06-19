import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AboutSection } from '@/components/about-section';
import { SupplyBar } from '@/components/supply-bar';
import { TradeModal } from '@/components/trade-modal';
import { AppColors, Fonts } from '@/constants/theme';
import { useFavorites } from '@/context/favorites-context';
import { getCryptoDetail } from '@/services/crypto';

// Formatea precio con decimales apropiados
function formatPrice(price) {
  if (!price) return '$0.00';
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

// Formatea números grandes
function formatLarge(num) {
  if (!num) return '$0';
  if (num >= 1e12) return '$' + (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return '$' + (num / 1e9).toFixed(1) + 'B';
  if (num >= 1e6) return '$' + (num / 1e6).toFixed(1) + 'M';
  return '$' + num.toLocaleString('en-US');
}

// Componente StatCard para el detalle
function DetailStat({ icon, label, value, subtitle, subtitleColor }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>
        {icon}  {label}
      </Text>
      <Text style={styles.statValue}>{value}</Text>
      {subtitle ? (
        <Text style={[styles.statSubtitle, subtitleColor && { color: subtitleColor }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const [coin, setCoin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tradeMode, setTradeMode] = useState(null);

  const favorite = isFavorite(id);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getCryptoDetail(id)
      .then((data) => active && setCoin(data))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  if (error || !coin) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Error: {error ?? 'No se encontró la moneda'}</Text>
      </View>
    );
  }

  const md = coin.market_data;
  const price = md?.current_price?.usd ?? 0;
  const change24h = md?.price_change_percentage_24h ?? 0;
  const isPositive = change24h >= 0;
  const marketCap = md?.market_cap?.usd ?? 0;
  const volume = md?.total_volume?.usd ?? 0;
  const ath = md?.ath?.usd ?? 0;
  const athChange = md?.ath_change_percentage?.usd ?? 0;
  const atl = md?.atl?.usd ?? 0;
  const atlChange = md?.atl_change_percentage?.usd ?? 0;
  const circulating = md?.circulating_supply ?? 0;
  const maxSupply = md?.max_supply;
  const rank = md?.market_cap_rank ?? coin.market_cap_rank;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Header con favorito */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>
          {coin.name} ({coin.symbol?.toUpperCase()})
        </Text>
        <Pressable onPress={() => favorite ? removeFavorite(id) : addFavorite(id)}>
          <Ionicons
            name={favorite ? 'star' : 'star-outline'}
            size={26}
            color={favorite ? AppColors.primary : AppColors.textMuted}
          />
        </Pressable>
      </View>

      {/* Logo y precio principal */}
      <View style={styles.priceHero}>
        <Image source={coin.image?.large} style={styles.logo} contentFit="cover" />
        <Text style={styles.liveLabel}>PRECIO EN VIVO</Text>
        <Text style={styles.priceText}>{formatPrice(price)}</Text>
        <View style={styles.changeRow}>
          <Ionicons
            name={isPositive ? 'trending-up' : 'trending-down'}
            size={20}
            color={isPositive ? AppColors.positive : AppColors.negative}
          />
          <Text style={[styles.changeText, { color: isPositive ? AppColors.positive : AppColors.negative }]}>
            {isPositive ? '+' : ''}{change24h.toFixed(1)}%
          </Text>
          <Text style={styles.changePeriod}>(24h)</Text>
        </View>
      </View>

      {/* Grid de estadísticas 2x2 */}
      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <DetailStat
            icon="📊"
            label="Market Cap"
            value={formatLarge(marketCap)}
            subtitle={`Rank #${rank}`}
          />
          <DetailStat
            icon="📊"
            label="Volume 24h"
            value={formatLarge(volume)}
          />
        </View>
        <View style={styles.statsRow}>
          <DetailStat
            icon="↑"
            label="All-Time High"
            value={formatPrice(ath)}
            subtitle={`${athChange.toFixed(1)}%`}
            subtitleColor={athChange >= 0 ? AppColors.positive : AppColors.negative}
          />
          <DetailStat
            icon="↓"
            label="All-Time Low"
            value={formatPrice(atl)}
            subtitle={`+${atlChange.toLocaleString('en-US', { maximumFractionDigits: 0 })}%`}
            subtitleColor={AppColors.positive}
          />
        </View>
      </View>

      {/* Supply */}
      <SupplyBar circulating={circulating} max={maxSupply} />

      {/* About */}
      <AboutSection
        title={`About ${coin.name}`}
        description={coin.description?.en}
      />

      {/* Botones de operación */}
      <View style={styles.buttonsRow}>
        <Pressable style={styles.buyButton} onPress={() => setTradeMode('buy')}>
          <Text style={styles.buyText}>Comprar {coin.symbol?.toUpperCase()}</Text>
        </Pressable>
        <Pressable style={styles.tradeButton} onPress={() => setTradeMode('sell')}>
          <Text style={styles.tradeText}>Operar</Text>
        </Pressable>
      </View>

      <TradeModal
        visible={tradeMode !== null}
        mode={tradeMode ?? 'buy'}
        coinId={id}
        symbol={coin.symbol}
        name={coin.name}
        image={coin.image?.large ?? coin.image?.small}
        price={price}
        onClose={() => setTradeMode(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: AppColors.background,
  },
  errorText: {
    color: AppColors.negative,
    fontSize: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  priceHero: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
  },
  liveLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 2,
    color: AppColors.textMuted,
    fontFamily: Fonts?.mono,
  },
  priceText: {
    fontSize: 36,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  changeText: {
    fontSize: 18,
    fontWeight: '600',
  },
  changePeriod: {
    fontSize: 14,
    color: AppColors.textMuted,
  },
  statsGrid: {
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: AppColors.surface,
    borderRadius: 8,
    padding: 14,
    gap: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1,
    color: AppColors.textMuted,
    fontFamily: Fonts?.mono,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  statSubtitle: {
    fontSize: 13,
    color: AppColors.textSecondary,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  buyButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: AppColors.primary,
    borderRadius: 8,
    paddingVertical: 14,
  },
  buyText: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.background,
  },
  tradeButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: AppColors.surfaceHigh,
    paddingVertical: 14,
  },
  tradeText: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
});
