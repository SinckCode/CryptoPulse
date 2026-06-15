import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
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

  // Carga inicial de datos
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([getCryptoMarkets(), getGlobalData()])
      .then(([markets, global]) => {
        if (active) {
          setCryptos(markets);
          setGlobalData(global);
        }
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, []);

  // Pull-to-refresh
  async function onRefresh() {
    setRefreshing(true);
    setError(null);
    try {
      const [markets, global] = await Promise.all([getCryptoMarkets(), getGlobalData()]);
      setCryptos(markets);
      setGlobalData(global);
    } catch (e) {
      setError(e.message);
    } finally {
      setRefreshing(false);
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
      <View style={[styles.center, { backgroundColor: AppColors.background }]}>
        <Text style={styles.errorText}>Error: {error}</Text>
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
            {/* Header con logo y nombre */}
            <View style={styles.titleRow}>
              <View style={styles.logoRow}>
                <Ionicons name="pulse" size={28} color={AppColors.primary} />
                <Text style={styles.appName}>CryptoPulse</Text>
              </View>
              <Ionicons name="settings-outline" size={22} color={AppColors.textMuted} />
            </View>

            {/* Barra de búsqueda */}
            <SearchBar value={search} onChangeText={setSearch} />

            {/* Estadísticas globales */}
            <View style={styles.statsRow}>
              <StatCard
                label="Cap. Mercado"
                value={formatLargeNumber(totalMarketCap)}
                change={Number(marketCapChange.toFixed(1))}
              />
              <View style={{ width: 12 }} />
              <StatCard
                label="Volumen 24H"
                value={formatLargeNumber(totalVolume)}
                change={0}
              />
            </View>

            {/* Título de sección */}
            <Text style={styles.sectionTitle}>Market</Text>
          </View>
        }
        renderItem={({ item }) => <CryptoCard coin={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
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
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    gap: 16,
    marginBottom: 16,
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
  appName: {
    fontSize: 26,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  statsRow: {
    flexDirection: 'row',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: AppColors.negative,
    fontSize: 16,
  },
});
