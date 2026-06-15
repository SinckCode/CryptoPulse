import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CryptoCard } from '@/components/crypto-card';
import { FavoriteCard } from '@/components/favorite-card';
import { AppColors, Fonts } from '@/constants/theme';
import { useFavorites } from '@/context/favorites-context';
import { getCryptoMarkets } from '@/services/crypto';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { favorites } = useFavorites();
  const [cryptos, setCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getCryptoMarkets()
      .then((data) => active && setCryptos(data))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    try {
      const data = await getCryptoMarkets();
      setCryptos(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setRefreshing(false);
    }
  }

  // Filtrado por búsqueda y rango de precio
  const filtered = cryptos.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch = !search || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q);
    const min = priceMin ? parseFloat(priceMin) : 0;
    const max = priceMax ? parseFloat(priceMax) : Infinity;
    const matchesPrice = c.current_price >= min && c.current_price <= max;
    return matchesSearch && matchesPrice;
  });

  // Criptos favoritas con datos completos
  const favCryptos = cryptos.filter((c) => favorites.includes(c.id));

  // Calcular volumen total de resultados filtrados
  const totalVolume = filtered.reduce((sum, c) => sum + (c.total_volume ?? 0), 0);
  function formatVolume(num) {
    if (num >= 1e9) return '$' + (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return '$' + (num / 1e6).toFixed(1) + 'M';
    return '$' + num.toLocaleString('en-US');
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: AppColors.background }]}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListHeaderComponent={
          <View style={styles.headerContent}>
            {/* Header */}
            <View style={styles.titleRow}>
              <View style={styles.logoRow}>
                <Ionicons name="pulse" size={28} color={AppColors.primary} />
                <Text style={styles.appName}>CryptoPulse</Text>
              </View>
              <Ionicons name="settings-outline" size={22} color={AppColors.textMuted} />
            </View>

            {/* SearchBar con botón filtros */}
            <View style={styles.searchRow}>
              <View style={styles.searchContainer}>
                <Ionicons name="search" size={18} color={AppColors.textMuted} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.searchInput}
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Buscar criptomonedas..."
                  placeholderTextColor={AppColors.textMuted}
                  autoCapitalize="none"
                />
              </View>
              <Pressable style={styles.filterButton} onPress={() => setShowFilters(!showFilters)}>
                <Ionicons name="options-outline" size={16} color={AppColors.primary} />
                <Text style={styles.filterText}>FILTROS</Text>
              </Pressable>
            </View>

            {/* Panel de filtros */}
            {showFilters && (
              <View style={styles.filterPanel}>
                <View style={styles.filterSection}>
                  <Text style={styles.filterLabel}>RANGO DE PRECIO (USD)</Text>
                  <View style={styles.priceRow}>
                    <TextInput
                      style={styles.priceInput}
                      value={priceMin}
                      onChangeText={setPriceMin}
                      placeholder="Min"
                      placeholderTextColor={AppColors.textMuted}
                      keyboardType="numeric"
                    />
                    <Text style={styles.priceDash}>—</Text>
                    <TextInput
                      style={styles.priceInput}
                      value={priceMax}
                      onChangeText={setPriceMax}
                      placeholder="Max"
                      placeholderTextColor={AppColors.textMuted}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              </View>
            )}

            {/* Favoritos horizontal */}
            {favCryptos.length > 0 && (
              <View style={styles.favSection}>
                <View style={styles.favHeader}>
                  <Text style={styles.favTitle}>Favoritos</Text>
                  <Text style={styles.favSeeAll}>VER TODOS</Text>
                </View>
                <FlatList
                  horizontal
                  data={favCryptos}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => <FavoriteCard coin={item} />}
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            )}

            {/* Título resultados */}
            <View style={styles.resultsHeader}>
              <View>
                <Text style={styles.resultsTitle}>Resultados del</Text>
                <Text style={styles.resultsTitle}>Mercado</Text>
              </View>
              <View style={styles.volBadge}>
                <Text style={styles.volLabel}>24H VOL:</Text>
                <Text style={styles.volValue}>{formatVolume(totalVolume)}</Text>
              </View>
            </View>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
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
  searchRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: AppColors.textPrimary,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: AppColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 12,
    height: 48,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.primary,
    letterSpacing: 0.5,
  },
  filterPanel: {
    gap: 12,
  },
  filterSection: {
    backgroundColor: AppColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 14,
    gap: 10,
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1,
    color: AppColors.textMuted,
    fontFamily: Fonts?.mono,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  priceInput: {
    flex: 1,
    backgroundColor: AppColors.surfaceHigh,
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    color: AppColors.textPrimary,
  },
  priceDash: {
    color: AppColors.textMuted,
    fontSize: 18,
  },
  favSection: {
    gap: 12,
  },
  favHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  favTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  favSeeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.primary,
    letterSpacing: 0.5,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  resultsTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  volBadge: {
    alignItems: 'flex-end',
  },
  volLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1,
    color: AppColors.textMuted,
    fontFamily: Fonts?.mono,
  },
  volValue: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
});
