import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type QuantitySelectorProps = {
  product: Product;
};

export default function QuantitySelector({ product }: QuantitySelectorProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  const count = getProductCount(product.id);
  const label = `${product.name}, ${product.quantity}`;

  return (
    <View style={styles.selector}>
      {count > 0 && (
        <>
          <Pressable
            style={({ pressed }) => [styles.button, styles.step, pressed && styles.pressed]}
            onPress={() => decrementQuantity(product.id)}
            accessibilityRole="button"
            accessibilityLabel={`Remove one ${label}`}>
            <Text style={styles.stepText}>−</Text>
          </Pressable>
          <Text style={styles.count} accessibilityLabel={`${label}, ${count} in cart`}>
            {count}
          </Text>
        </>
      )}
      <Pressable
        style={({ pressed }) => [
          styles.button,
          count > 0 ? styles.step : styles.add,
          pressed && styles.pressed,
        ]}
        onPress={() => addToCart(product)}
        accessibilityRole="button"
        accessibilityLabel={count > 0 ? `Add one more ${label}` : `Add ${label} to cart`}>
        <Text style={count > 0 ? styles.stepText : styles.addText}>
          {count > 0 ? '+' : 'ADD'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  selector: {
    height: 44,
    marginTop: 4,
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.ink,
    overflow: 'hidden',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.highlighter,
  },
  add: {
    flex: 1,
  },
  step: {
    width: 44,
  },
  addText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
  },
  stepText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
  },
  count: {
    flex: 1,
    alignSelf: 'center',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
  },
  pressed: {
    opacity: 0.7,
  },
});
