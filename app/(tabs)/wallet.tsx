import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { WalletCard } from '@/components/wallet-card';
import { AppColors } from '@/constants/theme';
import { useWallet } from '@/context/wallet-context';
import { getCryptoMarkets } from '@/services/crypto';

function formatPrice(price) {
  if (!price) return '$0.00';
  return '$' + price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function WalletScreen() {
  const insets = useSafeAreaInsets();
  const { holdings } = useWallet();
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const holdingsList = Object.values(holdings);

  async function loadPrices(force = false) {
    const markets = await getCryptoMarkets(50, { force });
    const map = {};
    for (const coin of markets) {
      map[coin.id] = coin.current_price;
    }
    setPrices(map);
  }

  useEffect(() => {
    loadPrices()
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    try {
      await loadPrices(true);
    } catch (e) {
      // silenciar
    } finally {
      setRefreshing(false);
    }
  }

  const totalValue = holdingsList.reduce(
    (sum, h) => sum + h.amount * (prices[h.id] ?? 0),
    0,
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: AppColors.background }]}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="wallet" size={18} color={AppColors.background} />
          </View>
          <Text style={styles.appName}>My Wallet</Text>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Balance total estimado</Text>
          <Text style={styles.balanceValue}>{formatPrice(totalValue)}</Text>
          <Text style={styles.balanceHint}>Precios en vivo de CoinGecko</Text>
        </View>

        {holdingsList.length > 0 && (
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Activo</Text>
            <Text style={styles.tableHeaderText}>Valor / Cantidad</Text>
          </View>
        )}
      </View>

      {holdingsList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons name="wallet-outline" size={40} color={AppColors.primary} />
          </View>
          <Text style={styles.emptyTitle}>Wallet vacía</Text>
          <Text style={styles.emptySubtitle}>
            Compra criptomonedas desde el detalle de cualquier moneda y aparecerán aquí
          </Text>
        </View>
      ) : (
        <FlatList
          data={holdingsList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshing={refreshing}
          onRefresh={onRefresh}
          renderItem={({ item }) => (
            <WalletCard holding={item} currentPrice={prices[item.id]} />
          )}
          ItemSeparatorComponent={null}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: AppColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appName: {
    fontSize: 22,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  balanceCard: {
    backgroundColor: AppColors.surface,
    borderRadius: 8,
    padding: 20,
    gap: 4,
  },
  balanceLabel: {
    fontSize: 12,
    color: AppColors.textMuted,
    fontWeight: '500',
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: '700',
    color: AppColors.primary,
  },
  balanceHint: {
    fontSize: 11,
    color: AppColors.textMuted,
    marginTop: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  tableHeaderText: {
    fontSize: 11,
    color: AppColors.textMuted,
    fontWeight: '500',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(240,185,11,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  emptySubtitle: {
    fontSize: 14,
    color: AppColors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
