import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import QuantitySelector from '@/components/QuantitySelector';
import { colors } from '@/constants/colors';
import type { CartItem } from '@/types/cart';
import { formatPrice } from '@/utils/formatPrice';

type CartItemRowProps = {
  item: CartItem;
  onRemove: (productId: string) => void;
};

export default function CartItemRow({ item, onRemove }: CartItemRowProps) {
  const { product, count } = item;

  return (
    <View style={styles.row}>
      <View style={styles.top}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          accessibilityIgnoresInvertColors
        />
        <View style={styles.details}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.quantity}>{product.quantity}</Text>
          <Text style={styles.unitPrice}>{formatPrice(product.price)} each</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
          onPress={() => onRemove(product.id)}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${product.name}, ${product.quantity} from cart`}>
          <Text style={styles.removeText}>Remove</Text>
        </Pressable>
      </View>
      <View style={styles.bottom}>
        <View style={styles.selector}>
          <QuantitySelector product={product} />
        </View>
        <Text style={styles.lineTotal}>{formatPrice(product.price * count)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 12,
    gap: 10,
    backgroundColor: colors.sheet,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  top: {
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: colors.rule,
  },
  details: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  quantity: {
    fontSize: 13,
    color: colors.pencil,
  },
  unitPrice: {
    fontSize: 14,
    color: colors.ink,
  },
  remove: {
    minHeight: 44,
    paddingLeft: 8,
  },
  removeText: {
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
    color: colors.pencil,
  },
  pressed: {
    opacity: 0.6,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selector: {
    width: 144,
  },
  lineTotal: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
  },
});
