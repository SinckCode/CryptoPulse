import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CryptoCard } from '@/components/crypto-card';
import { AppColors } from '@/constants/theme';
import { useFavorites } from '@/context/favorites-context';
import { getCryptoMarkets } from '@/services/crypto';

export default function FavoritesScreen() {
  const insets = useSafeAreaInsets();
  const { favorites } = useFavorites();
  const [cryptos, setCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getCryptoMarkets()
      .then((data) => active && setCryptos(data))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    try {
      const data = await getCryptoMarkets();
      setCryptos(data);
    } catch (e) {
      // silenciar
    } finally {
      setRefreshing(false);
    }
  }

  const favCryptos = cryptos.filter((c) => favorites.includes(c.id));

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: AppColors.background }]}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.titleRow}>
        <View style={styles.logoRow}>
          <Ionicons name="star" size={24} color={AppColors.primary} />
          <Text style={styles.appName}>Favorites</Text>
        </View>
      </View>

      {favCryptos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="star-outline" size={64} color={AppColors.textMuted} />
          <Text style={styles.emptyTitle}>No tienes favoritos aún</Text>
          <Text style={styles.emptySubtitle}>
            Agrega criptomonedas desde el mercado{'\n'}o desde el detalle de cada moneda
          </Text>
        </View>
      ) : (
        <FlatList
          data={favCryptos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshing={refreshing}
          onRefresh={onRefresh}
          renderItem={({ item }) => <CryptoCard coin={item} />}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  list: {
    padding: 16,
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
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 15,
    color: AppColors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
});
