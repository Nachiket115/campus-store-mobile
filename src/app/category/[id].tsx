import { Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import ProductCard from '@/components/ProductCard';
import { colors } from '@/constants/colors';
import { categories } from '@/data/categories';
import { Product, products } from '@/data/products';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = categories.find((item) => item.id === id);
  const title = category?.name ?? 'Category';
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} can be added once the cart is ready.`);
  };

  if (!category) {
    return (
      <View style={styles.notFound}>
        <Stack.Screen options={{ title }} />
        <Text style={styles.notFoundTitle}>Category not found</Text>
        <Text style={styles.notFoundBody}>
          There is no category with the ID &quot;{id}&quot;. Go back and pick one from Home.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title }} />

      <Image source={{ uri: category.image }} style={styles.banner} accessibilityIgnoresInvertColors />

      <View style={styles.heading}>
        <Text style={styles.title}>{category.name}</Text>
        <Text style={styles.count}>
          {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'}
        </Text>
      </View>

      <View style={styles.grid}>
        {categoryProducts.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={handleAdd} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  banner: {
    width: '100%',
    aspectRatio: 21 / 9,
    borderRadius: 14,
    backgroundColor: colors.rule,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.ink,
  },
  count: {
    fontSize: 15,
    color: colors.pencil,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: colors.paper,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  notFoundBody: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.pencil,
  },
});
