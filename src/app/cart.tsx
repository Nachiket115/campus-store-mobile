import { useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartItemRow from '@/components/CartItemRow';
import { colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/utils/formatPrice';

export default function CartScreen() {
  const router = useRouter();
  const { cartItems, totalItems, totalAmount, removeFromCart, clearCart } = useCart();

  if (cartItems.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyBody}>Pick something from the campus shop to get started.</Text>
        <Pressable
          style={({ pressed }) => [styles.shopButton, pressed && styles.pressed]}
          onPress={() => router.dismissTo('/')}
          accessibilityRole="button">
          <Text style={styles.shopText}>Start Shopping</Text>
        </Pressable>
      </View>
    );
  }

  const itemText = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  const confirmClear = () => {
    Alert.alert('Clear cart?', `This removes ${itemText} from your cart.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear Cart', style: 'destructive', onPress: clearCart },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <FlatList
        data={cartItems}
        renderItem={({ item }) => <CartItemRow item={item} onRemove={removeFromCart} />}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <Pressable
            style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
            onPress={confirmClear}
            accessibilityRole="button">
            <Text style={styles.clearText}>Clear Cart</Text>
          </Pressable>
        }
      />
      <View style={styles.footer}>
        <View>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalItems}>{itemText}</Text>
        </View>
        <Text style={styles.totalAmount}>{formatPrice(totalAmount)}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  clear: {
    alignSelf: 'flex-end',
    minHeight: 44,
    justifyContent: 'center',
  },
  clearText: {
    fontSize: 15,
    fontWeight: '700',
    textDecorationLine: 'underline',
    color: colors.ink,
  },
  pressed: {
    opacity: 0.7,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  totalItems: {
    fontSize: 14,
    color: colors.pencil,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.ink,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 24,
    backgroundColor: colors.paper,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  emptyBody: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: colors.pencil,
  },
  shopButton: {
    minHeight: 48,
    justifyContent: 'center',
    marginTop: 8,
    paddingHorizontal: 24,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.highlighter,
  },
  shopText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
  },
});
