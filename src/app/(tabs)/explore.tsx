import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Explore</Text>
      <Text style={styles.body}>
        Browse what students on your campus are picking up this week.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 8,
    backgroundColor: '#F2F4F8',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E2A4A',
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    color: '#5A6478',
  },
});
