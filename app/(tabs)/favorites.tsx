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
      const data = await getCryptoMarkets(50, { force: true });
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
      <View style={styles.titleRow}>
        <View style={styles.logoRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="star" size={18} color={AppColors.background} />
          </View>
          <Text style={styles.appName}>Favoritos</Text>
        </View>
        {favCryptos.length > 0 && (
          <Text style={styles.count}>{favCryptos.length}</Text>
        )}
      </View>

      {favCryptos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons name="star-outline" size={40} color={AppColors.primary} />
          </View>
          <Text style={styles.emptyTitle}>Sin favoritos</Text>
          <Text style={styles.emptySubtitle}>
            Toca la estrella en el detalle de una moneda para agregarla aquí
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  count: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.primary,
    backgroundColor: 'rgba(240,185,11,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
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
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: AppColors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
