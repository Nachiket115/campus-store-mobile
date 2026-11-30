import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: colors.paper,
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
});
