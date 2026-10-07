import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { API_URL } from '../config';

export default function LessonsScreen({ route, navigation }) {
  const { subjectId, subjectName } = route.params;
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/lessons?subject_id=${subjectId}`)
      .then((res) => res.json())
      .then((data) => setLessons(data))
      .finally(() => setLoading(false));
  }, [subjectId]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0F6B7A" />;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{subjectName}</Text>

      {lessons.length === 0 ? (
        <Text style={styles.empty}>لا توجد دروس بعد</Text>
      ) : (
        <FlatList
          data={lessons}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('LessonDetail', { lessonId: item.id })}
            >
              <View style={styles.number}>
                <Text style={styles.numberText}>{index + 1}</Text>
              </View>
              <Text style={styles.name}>{item.title}</Text>
            </TouchableOpacity>
          )}
        />
      )}
      <TouchableOpacity
  style={{ backgroundColor: '#0F6B7A', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 }}
  onPress={() => navigation.navigate('Exercises', { subjectId, subjectName })}
>
  <Text style={{ color: '#fff', fontWeight: 'bold' }}>عرض التمارين</Text>
</TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  card: {
    flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB',
  },
  number: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: '#E0F2F1',
    justifyContent: 'center', alignItems: 'center', marginLeft: 12,
  },
  numberText: { color: '#0F6B7A', fontWeight: 'bold' },
  name: { flex: 1, fontSize: 15, textAlign: 'right', fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 60, color: '#6B7280' },
});