import { Image, StyleSheet, Text, View } from 'react-native';

import QuantitySelector from '@/components/QuantitySelector';
import { colors } from '@/constants/colors';
import type { Product } from '@/types/product';
import { formatPrice } from '@/utils/formatPrice';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} accessibilityIgnoresInvertColors />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity}>{product.quantity}</Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <QuantitySelector product={product} />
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
});
