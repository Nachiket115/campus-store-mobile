import { useEffect, useState } from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from 'react-native';

import FloatingCartBar from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import { colors } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase } from '../../../utils/supabase';

type GridItem = { key: string; product: Product | null };

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { totalItems } = useCart();
  const [category, setCategory] = useState<Category | undefined>();
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setCategory(undefined);
    setCategoryProducts([]);

    async function load() {
      if (!supabase) {
        setError('Supabase is not configured. Add the URL and key to your .env file.');
        setLoading(false);
        return;
      }
      const [categoryResult, productResult] = await Promise.all([
        supabase.from('category').select('id,name,image').eq('id', id).maybeSingle(),
        supabase
          .from('products')
          .select('id,name,image,category_id,quantity,price')
          .eq('category_id', id)
          .order('id'),
      ]);
      if (!active) return;
      if (categoryResult.error) {
        setError(categoryResult.error.message);
      } else if (productResult.error) {
        setError(productResult.error.message);
      } else {
        const row = categoryResult.data;
        setCategory(row ? { ...row, id: String(row.id) } : undefined);
        setCategoryProducts(
          (productResult.data ?? []).map((item) => ({
            ...item,
            id: String(item.id),
            category_id: String(item.category_id),
            price: Number(item.price),
          })),
        );
      }
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  const gridItems: GridItem[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));
  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-column', product: null });
  }

  if (loading) {
    return (
      <View style={styles.notFound}>
        <Stack.Screen options={{ title: 'Category' }} />
        <ActivityIndicator color={colors.ink} />
        <Text style={styles.statusText}>Loading products...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.notFound}>
        <Stack.Screen options={{ title: 'Category' }} />
        <Text style={styles.notFoundTitle}>Could not load this category</Text>
        <Text style={styles.notFoundBody}>{error}</Text>
      </View>
    );
  }

  if (!category) {
    return (
      <View style={styles.notFound}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFoundBadge}>
          <Text style={styles.notFoundBadgeText}>?</Text>
        </View>
        <Text style={styles.notFoundTitle}>Category not found</Text>
        <Text style={styles.notFoundBody}>
          There is no category with the ID &quot;{id}&quot;. Go back and pick one from Home.
        </Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: category.name }} />
      <FlatList
        data={gridItems}
        renderItem={({ item }) =>
          item.product ? (
            <ProductCard product={item.product} />
          ) : (
            <View style={styles.emptyCell} />
          )
        }
        keyExtractor={(item) => item.key}
        numColumns={2}
        columnWrapperStyle={styles.row}
        style={styles.screen}
        contentContainerStyle={[styles.content, totalItems > 0 && styles.contentWithBar]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Image
              source={{ uri: category.image }}
              style={styles.banner}
              accessibilityIgnoresInvertColors
            />
            <View style={styles.heading}>
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.count}>
                {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'}
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Nothing in stock yet</Text>
            <Text style={styles.emptyBody}>
              {category.name} has no items right now. New stock is on its way, so check back soon.
            </Text>
          </View>
        }
      />
      <FloatingCartBar />
    </>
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
    gap: 14,
  },
  contentWithBar: {
    paddingBottom: 120,
  },
  header: {
    gap: 16,
    marginBottom: 2,
  },
  row: {
    justifyContent: 'space-between',
  },
  emptyCell: {
    width: '48%',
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
  empty: {
    padding: 20,
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.pencil,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  emptyBody: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.pencil,
  },
  statusText: {
    fontSize: 15,
    color: colors.pencil,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 24,
    backgroundColor: colors.paper,
  },
  notFoundBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  notFoundBadgeText: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.highlighter,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  notFoundBody: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: colors.pencil,
  },
});
