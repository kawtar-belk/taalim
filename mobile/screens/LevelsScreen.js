import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { API_URL } from '../config';

// Couleurs pour chaque niveau
const colors = ['#DBEAFE', '#DCFCE7', '#EDE9FE', '#FEF3C7'];

export default function LevelsScreen({ navigation }) {
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/levels`)
      .then((res) => res.json())
      .then((data) => setLevels(data))
      .catch(() => setError('Impossible de charger les niveaux'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0F6B7A" />;
  if (error) return <Text style={styles.error}>{error}</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>المستويات الدراسية</Text>
      <FlatList
        data={levels}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item, index }) => (
          <TouchableOpacity
  style={[styles.card, { backgroundColor: colors[index % colors.length] }]}
  onPress={() => navigation.navigate('Subjects', { levelId: item.id, levelName: item.name })}
>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.desc}>{item.description}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 16, color: '#111827' },
  card: { borderRadius: 16, padding: 20, marginBottom: 12 },
  name: { fontSize: 18, fontWeight: 'bold', textAlign: 'right', color: '#111827' },
  desc: { fontSize: 13, textAlign: 'right', marginTop: 4, color: '#4B5563' },
  error: { textAlign: 'center', marginTop: 100, color: 'red' },
});
