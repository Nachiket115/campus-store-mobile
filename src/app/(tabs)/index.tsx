import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.idCard}>
          <View style={styles.idTopRow}>
            <View style={styles.idText}>
              <Text style={styles.appName}>CampusStore</Text>
              <Text style={styles.tagline}>Everything for lectures, labs and late nights</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>CS</Text>
            </View>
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
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Stationery for lectures, snacks for late-night study, and gear to keep your hostel room
            sorted. Pick a category to see what is in stock near you.
          </Text>
        </View>
      </ScrollView>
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
    paddingBottom: 32,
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
  badge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.highlighter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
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
  section: {
    gap: 8,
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
