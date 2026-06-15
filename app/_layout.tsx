import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { FavoritesProvider } from '@/context/favorites-context';

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#0B141C' },
          headerTintColor: '#DAE3EE',
          contentStyle: { backgroundColor: '#0B141C' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="detail"
          options={{
            presentation: 'modal',
            title: 'Detalle',
          }}
        />
      </Stack>
      <StatusBar style="light" />
    </FavoritesProvider>
  );
}
