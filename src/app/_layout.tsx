import { Stack } from 'expo-router';

import { colors } from '@/constants/colors';
import { CartProvider } from '@/context/CartContext';

export default function RootLayout() {
  return (
    <CartProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.paper },
          headerTintColor: colors.ink,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.paper },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
        <Stack.Screen name="category/[id]" />
        <Stack.Screen name="cart" options={{ title: 'My Cart' }} />
        <Stack.Screen name="signup" options={{ title: 'Account' }} />
      </Stack>
    </CartProvider>
  );
}
