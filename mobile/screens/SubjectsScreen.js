import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';

export default function SubjectsScreen({ route, navigation }) {
  const { gradeId, gradeName } = route.params || {};
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!gradeId) { navigation.goBack(); return; }
    fetch(`${API_URL}/subjects?grade_id=${gradeId}`)
      .then((r) => r.json())
      .then(setSubjects)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [gradeId]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0F6B7A" />;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{gradeName}</Text>
      <Text style={styles.subtitle}>المواد الدراسية</Text>

      {subjects.length === 0 ? (
        <Text style={styles.empty}>لا توجد مواد بعد</Text>
      ) : (
        <FlatList
          data={subjects}
          keyExtractor={(s) => String(s.id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('Lessons', { subjectId: item.id, subjectName: item.name })}
            >
              <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>{item.lessons_count || 0} دروس</Text>
              </View>
              <View style={styles.iconBox}>
                <Ionicons name="calculator-outline" size={22} color="#0F6B7A" />
              </View>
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
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
  subtitle: { textAlign: 'center', color: '#6B7280', marginBottom: 16, marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 60, color: '#6B7280' },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14,
    padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB',
  },
  info: { flex: 1, marginHorizontal: 12 },
  name: { fontSize: 16, fontWeight: '600', textAlign: 'right' },
  meta: { fontSize: 12, color: '#6B7280', textAlign: 'right', marginTop: 2 },
  iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#E0F2F1', justifyContent: 'center', alignItems: 'center' },
});