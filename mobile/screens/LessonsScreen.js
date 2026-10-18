import { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { colors, card } from '../theme';

export default function LessonsScreen({ route, navigation }) {
  const { subjectId, subjectName } = route.params || {};
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!subjectId) return;
      fetch(`${API_URL}/lessons?subject_id=${subjectId}`)
        .then((r) => r.json())
        .then((d) => Array.isArray(d) && setLessons(d))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [subjectId])
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.primary} />;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{subjectName}</Text>
      <Text style={styles.sub}>مجموعة من الدروس المنظمة</Text>

      <FlatList
        data={lessons}
        keyExtractor={(l) => String(l.id)}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد دروس بعد</Text>}
        contentContainerStyle={{ paddingBottom: 90 }}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('LessonDetail', { lessonId: item.id })}
          >
            <View style={styles.play}>
              <Ionicons name="play" size={16} color="#fff" />
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.title}</Text>
              <Text style={styles.meta}>
                {item.video_url ? '🎬 فيديو' : ''}{item.video_url && item.pdf_url ? '  •  ' : ''}{item.pdf_url ? '📄 PDF' : ''}
              </Text>
            </View>
            <View style={styles.num}>
              <Text style={styles.numText}>{index + 1}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={styles.exBtn}
        onPress={() => navigation.navigate('Exercises', { subjectId, subjectName })}
      >
        <Text style={styles.exText}>عرض التمارين</Text>
        <Ionicons name="checkbox-outline" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: colors.primary, marginBottom: 8, textAlign: 'right' },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'right', color: colors.text },
  sub: { color: colors.muted, textAlign: 'right', marginBottom: 16, marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 50, color: colors.muted },
  card: { ...card, flexDirection: 'row-reverse', alignItems: 'center', padding: 14, marginBottom: 10 },
  num: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primarySoft, justifyContent: 'center', alignItems: 'center' },
  numText: { color: colors.primary, fontWeight: 'bold' },
  info: { flex: 1, marginHorizontal: 12, alignItems: 'flex-end' },
  name: { fontSize: 15, fontWeight: '600', color: colors.text, textAlign: 'right' },
  meta: { fontSize: 12, color: colors.muted, marginTop: 3 },
  play: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  exBtn: {
    position: 'absolute', left: 16, right: 16, bottom: 20, backgroundColor: colors.primary,
    borderRadius: 14, padding: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  exText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});