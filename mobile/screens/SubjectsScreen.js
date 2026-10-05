import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { API_URL } from '../config';

export default function SubjectsScreen({ route, navigation }) {
  const { levelId, levelName } = route.params;
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/subjects?level_id=${levelId}`)
      .then((res) => res.json())
      .then((data) => setSubjects(data))
      .finally(() => setLoading(false));
  }, [levelId]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0F6B7A" />;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{levelName}</Text>

      {subjects.length === 0 ? (
        <Text style={styles.empty}>لا توجد مواد بعد</Text>
      ) : (
        <FlatList
          data={subjects}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate('Lessons', { subjectId: item.id, subjectName: item.name })
              }
            >
              <Text style={styles.name}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 18, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  name: { fontSize: 16, textAlign: 'right', fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 60, color: '#6B7280' },
});