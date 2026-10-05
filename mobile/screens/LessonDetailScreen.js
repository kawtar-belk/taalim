import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Linking, StyleSheet } from 'react-native';
import { API_URL } from '../config';

export default function LessonDetailScreen({ route, navigation }) {
  const { lessonId } = route.params;
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/lessons/${lessonId}`)
      .then((res) => res.json())
      .then((data) => setLesson(data))
      .finally(() => setLoading(false));
  }, [lessonId]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0F6B7A" />;
  if (!lesson) return <Text style={styles.empty}>Leçon introuvable</Text>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingTop: 50 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{lesson.title}</Text>

      {/* Zone vidéo (on branchera le vrai lecteur plus tard) */}
      <View style={styles.video}>
        <Text style={styles.videoText}>
          {lesson.video_url ? '▶ الفيديو' : 'لا يوجد فيديو بعد'}
        </Text>
      </View>

      {lesson.pdf_url ? (
        <TouchableOpacity style={styles.pdf} onPress={() => Linking.openURL(lesson.pdf_url)}>
          <Text style={styles.pdfText}>📄 تحميل الملف (PDF)</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={styles.sectionTitle}>ملخص الدرس</Text>
      <Text style={styles.summary}>{lesson.summary || 'لا يوجد ملخص'}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'right', marginBottom: 16 },
  video: { height: 200, backgroundColor: '#1F3A44', borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  videoText: { color: '#fff', fontSize: 16 },
  pdf: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginTop: 14, borderWidth: 1, borderColor: '#E5E7EB' },
  pdfText: { textAlign: 'right', fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', textAlign: 'right', marginTop: 20 },
  summary: { textAlign: 'right', marginTop: 8, color: '#4B5563', lineHeight: 22 },
  empty: { textAlign: 'center', marginTop: 100 },
});