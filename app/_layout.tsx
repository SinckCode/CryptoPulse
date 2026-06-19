import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppColors } from '@/constants/theme';
import { FavoritesProvider } from '@/context/favorites-context';
import { WalletProvider } from '@/context/wallet-context';

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <WalletProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: AppColors.background },
          headerTintColor: AppColors.textPrimary,
          contentStyle: { backgroundColor: AppColors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="detail"
          options={{
            presentation: 'modal',
            title: 'Detalle',
            headerStyle: { backgroundColor: AppColors.background },
            headerTintColor: AppColors.textPrimary,
          }}
        />
      </Stack>
      <StatusBar style="light" />
      </WalletProvider>
    </FavoritesProvider>
  );
}
