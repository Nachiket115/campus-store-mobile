import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar from '@/components/FloatingCartBar';
import { colors } from '@/constants/colors';
import type { Category } from '@/types/category';
import { supabase } from '../../../utils/supabase';

export default function HomeScreen() {
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(supabase !== null);
  const [error, setError] = useState(
    supabase ? '' : 'Supabase is not configured. Add the URL and key to your .env file.',
  );

  useEffect(() => {
    if (!supabase) return;

    let active = true;

    supabase
      .from('category')
      .select('id,name,image')
      .order('id')
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setError(error.message);
        } else {
          setCategoryList((data ?? []).map((item) => ({ ...item, id: String(item.id) })));
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const router = useRouter();

  const handleCategoryPress = (category: Category) => {
    router.navigate({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.idCard}>
          <View style={styles.idTopRow}>
            <View style={styles.idText}>
              <Text style={styles.appName}>CampusStore</Text>
              <Text style={styles.tagline}>Everything for lectures, labs and late nights</Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.account, pressed && styles.pressed]}
              onPress={() => router.navigate('/signup')}
              accessibilityRole="button"
              accessibilityLabel="Account">
              <Text style={styles.accountIcon}>👤</Text>
            </Pressable>
          </View>

          <View style={styles.locationRow}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.locationText}>North Campus, Hostel Block C</Text>
          </View>
        </View>

        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search pens, snacks, mugs and more"
            placeholderTextColor={colors.pencil}
            accessibilityLabel="Search campus essentials"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable
              style={styles.clearButton}
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}>
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {trimmedQuery.length > 0 && (
          <Text style={styles.searchPreview}>
            Searching for: <Text style={styles.searchTerm}>{trimmedQuery}</Text>
          </Text>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Stationery for lectures, snacks for late-night study, and gear to keep your hostel room
            sorted. Pick a category to see what is in stock near you.
          </Text>
        </View>

        {loading && (
          <View style={styles.status}>
            <ActivityIndicator color={colors.ink} />
            <Text style={styles.statusText}>Loading categories...</Text>
          </View>
        )}

        {!loading && !!error && (
          <View style={[styles.status, styles.statusError]}>
            <Text style={styles.statusTitle}>Could not load categories</Text>
            <Text style={styles.statusText}>{error}</Text>
          </View>
        )}

        {!loading && !error && categoryList.length === 0 && (
          <View style={styles.status}>
            <Text style={styles.statusTitle}>No categories yet</Text>
            <Text style={styles.statusText}>The campus shop has not added any categories.</Text>
          </View>
        )}

        <View style={styles.grid}>
          {categoryList.map((category) => (
            <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
          ))}
        </View>
      </ScrollView>
      <FloatingCartBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 120,
    gap: 20,
  },
  idCard: {
    backgroundColor: colors.ink,
    borderRadius: 18,
    padding: 20,
    gap: 18,
  },
  idTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  idText: {
    flex: 1,
    gap: 6,
  },
  appName: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.sheet,
  },
  tagline: {
    fontSize: 16,
    lineHeight: 22,
    color: colors.inkSoft,
  },
  account: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.highlighter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountIcon: {
    fontSize: 22,
  },
  pressed: {
    opacity: 0.7,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.inkSoft,
  },
  locationIcon: {
    fontSize: 14,
  },
  locationText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.sheet,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    backgroundColor: colors.sheet,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.ink,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.pencil,
  },
  searchPreview: {
    marginTop: -8,
    fontSize: 15,
    color: colors.pencil,
  },
  searchTerm: {
    fontWeight: '700',
    color: colors.ink,
    backgroundColor: colors.highlighter,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: -6,
  },
  section: {
    gap: 8,
  },
  status: {
    alignItems: 'center',
    gap: 8,
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.pencil,
  },
  statusError: {
    borderStyle: 'solid',
    borderColor: colors.ink,
    backgroundColor: colors.sheet,
  },
  statusTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  statusText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: colors.pencil,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  sectionIntro: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.pencil,
  },
});
