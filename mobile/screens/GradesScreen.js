import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';

export default function GradesScreen({ route, navigation }) {
  const { levelId, levelName } = route.params || {};
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!levelId) { navigation.goBack(); return; }
    fetch(`${API_URL}/grades?level_id=${levelId}`)
      .then((r) => r.json())
      .then(setGrades)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [levelId]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0F6B7A" />;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{levelName}</Text>

      <FlatList
        data={grades}
        keyExtractor={(g) => String(g.id)}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Subjects', { gradeId: item.id, gradeName: item.name })}
          >
            <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
            <Text style={styles.name}>{item.name}</Text>
            <View style={styles.num}>
              <Text style={styles.numText}>{index + 1}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14,
    padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB',
  },
  name: { flex: 1, textAlign: 'right', fontSize: 16, fontWeight: '600', marginHorizontal: 12 },
  num: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#E0F2F1', justifyContent: 'center', alignItems: 'center' },
  numText: { color: '#0F6B7A', fontWeight: 'bold' },
});