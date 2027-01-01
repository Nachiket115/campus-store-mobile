import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';

export default function CartScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your cart is on its way</Text>
      <Text style={styles.body}>The items you picked are saved. Go back to keep shopping.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 24,
    backgroundColor: colors.paper,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: colors.pencil,
  },
});
