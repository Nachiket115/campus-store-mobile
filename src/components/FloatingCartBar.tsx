import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/utils/formatPrice';

export default function FloatingCartBar() {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();

  if (totalItems === 0) return null;

  const itemText = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;
  const amountText = formatPrice(totalAmount);

  return (
    <SafeAreaView style={styles.wrapper} edges={['bottom']} pointerEvents="box-none">
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
        onPress={() => router.navigate('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${itemText}, ${amountText}`}>
        <View>
          <Text style={styles.items}>{itemText}</Text>
          <Text style={styles.amount}>{amountText}</Text>
        </View>
        <Text style={styles.action}>View Cart</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 0,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.ink,
  },
  pressed: {
    opacity: 0.85,
  },
  items: {
    fontSize: 13,
    color: colors.inkSoft,
  },
  amount: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.sheet,
  },
  action: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.highlighter,
  },
});
