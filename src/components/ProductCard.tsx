import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  const count = getProductCount(product.id);
  const label = `${product.name}, ${product.quantity}`;

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} accessibilityIgnoresInvertColors />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity}>{product.quantity}</Text>
        <Text style={styles.price}>₹{product.price}</Text>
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
              <Text style={styles.count} accessibilityLabel={`${count} in cart`}>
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: colors.sheet,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.rule,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: colors.rule,
  },
  body: {
    padding: 10,
    gap: 4,
  },
  name: {
    minHeight: 40,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.ink,
  },
  quantity: {
    fontSize: 13,
    color: colors.pencil,
  },
  price: {
    marginTop: 4,
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
  },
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
