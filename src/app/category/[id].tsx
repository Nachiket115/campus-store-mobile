import { Stack, useLocalSearchParams } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = categories.find((item) => item.id === id);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <>
          <Image
            source={{ uri: category.image }}
            style={styles.banner}
            accessibilityIgnoresInvertColors
          />
          <Text style={styles.title}>{category.name}</Text>
          <View style={styles.placeholder}>
            <Text style={styles.placeholderTitle}>Products coming next</Text>
            <Text style={styles.placeholderBody}>
              Items for {category.name} will be listed here.
            </Text>
          </View>
        </>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundBody}>
            There is no category with the ID &quot;{id}&quot;. Go back and pick one from Home.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
    backgroundColor: colors.paper,
  },
  banner: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 14,
    backgroundColor: colors.rule,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.ink,
  },
  placeholder: {
    padding: 16,
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.pencil,
  },
  placeholderTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  placeholderBody: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.pencil,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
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
