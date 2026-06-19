import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CryptoCard } from '@/components/crypto-card';
import { SearchBar } from '@/components/search-bar';
import { StatCard } from '@/components/stat-card';
import { AppColors } from '@/constants/theme';
import { getCryptoMarkets, getGlobalData } from '@/services/crypto';

// Formatea números grandes: 2480000000000 → $2.48T
function formatLargeNumber(num) {
  if (!num) return '$0';
  if (num >= 1e12) return '$' + (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return '$' + (num / 1e9).toFixed(1) + 'B';
  if (num >= 1e6) return '$' + (num / 1e6).toFixed(1) + 'M';
  return '$' + num.toLocaleString('en-US');
}

export default function MarketScreen() {
  const insets = useSafeAreaInsets();
  const [cryptos, setCryptos] = useState([]);
  const [globalData, setGlobalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  async function loadData(force = false) {
    const markets = await getCryptoMarkets(50, { force });
    const global = await getGlobalData({ force });
    setCryptos(markets);
    setGlobalData(global);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    loadData()
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    setError(null);
    try {
      await loadData(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setRefreshing(false);
    }
  }

  async function onRetry() {
    setLoading(true);
    setError(null);
    try {
      await loadData(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  // Filtrado local por nombre o símbolo
  const filtered = cryptos.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q);
  });

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: AppColors.background }]}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: AppColors.background, paddingTop: insets.top }]}>
        <Ionicons name="cloud-offline-outline" size={48} color={AppColors.textMuted} />
        <Text style={styles.errorTitle}>No se pudieron cargar los datos</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  // Datos globales para las StatCards
  const totalMarketCap = globalData?.total_market_cap?.usd ?? 0;
  const totalVolume = globalData?.total_volume?.usd ?? 0;
  const marketCapChange = globalData?.market_cap_change_percentage_24h_usd ?? 0;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.logoRow}>
                <View style={styles.logoBadge}>
                  <Ionicons name="pulse" size={22} color={AppColors.background} />
                </View>
                <Text style={styles.appName}>CryptoPulse</Text>
              </View>
            </View>

            <SearchBar value={search} onChangeText={setSearch} />

            <View style={styles.statsRow}>
              <StatCard
                label="Cap. Mercado"
                value={formatLargeNumber(totalMarketCap)}
                change={Number(marketCapChange.toFixed(1))}
              />
              <View style={{ width: 10 }} />
              <StatCard
                label="Volumen 24H"
                value={formatLargeNumber(totalVolume)}
                change={0}
              />
            </View>

            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>Nombre</Text>
              <Text style={styles.tableHeaderText}>Último precio</Text>
              <Text style={[styles.tableHeaderText, styles.tableHeaderChange]}>24h</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => <CryptoCard coin={item} />}
        ItemSeparatorComponent={null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  header: {
    gap: 14,
    marginBottom: 4,
    paddingTop: 8,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  statsRow: {
    flexDirection: 'row',
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingTop: 8,
    paddingBottom: 4,
  },
  tableHeaderText: {
    fontSize: 11,
    color: AppColors.textMuted,
    fontWeight: '500',
  },
  tableHeaderChange: {
    width: 72,
    textAlign: 'right',
    marginLeft: 12,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
  errorText: {
    color: AppColors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 8,
    backgroundColor: AppColors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.background,
  },
});
