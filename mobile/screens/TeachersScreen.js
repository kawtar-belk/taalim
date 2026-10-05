import { View, Text, StyleSheet } from 'react-native';

export default function TeachersScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>الأساتذة</Text>
      <Text style={styles.soon}>قريبا ...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', paddingTop: 50, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold' },
  soon: { marginTop: 40, color: '#6B7280' },
});