import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Linking, Platform, StyleSheet,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { API_URL } from '../config';
import { getSession } from '../auth';

// Transforme un lien YouTube normal en lien "embed" lisible dans l'app
function toEmbedUrl(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}

// Détecte si le lien est un fichier vidéo direct (mp4, webm, mov, ...)
const isFile = (u) => !!u && /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(u);

export default function LessonDetailScreen({ route, navigation }) {
  const { lessonId } = route.params;
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [isStudent, setIsStudent] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_URL}/lessons/${lessonId}`);
        setLesson(await res.json());

        const { token, user } = await getSession();
        if (token && user) {
          setIsStudent(user.role === 'student');
          const p = await fetch(`${API_URL}/lessons/${lessonId}/progress`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (p.ok) setCompleted((await p.json()).completed);
        }
      } catch (e) {}
      setLoading(false);
    })();
  }, [lessonId]);

  async function toggleCompleted() {
    const { token } = await getSession();
    try {
      const res = await fetch(`${API_URL}/lessons/${lessonId}/progress`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setCompleted(data.completed);
    } catch (e) {}
  }

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0F6B7A" />;
  if (!lesson || lesson.message) return <Text style={styles.empty}>Leçon introuvable</Text>;

  const embed = toEmbedUrl(lesson.video_url);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingTop: 50 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{lesson.title}</Text>

      <View style={styles.video}>
        {isFile(lesson.video_url) ? (
          // 1) Vidéo fichier (mp4, webm, ...)
          Platform.OS === 'web' ? (
            <video
              src={lesson.video_url}
              controls
              style={{ width: '100%', height: '100%' }}
            />
          ) : (
            <WebView
              source={{ uri: lesson.video_url }}
              allowsFullscreenVideo
              style={{ flex: 1 }}
            />
          )
        ) : embed ? (
          // 2) YouTube / autre lien embed
          Platform.OS === 'web' ? (
            <iframe
              src={embed}
              style={{ width: '100%', height: '100%', border: 0 }}
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <WebView source={{ uri: embed }} allowsFullscreenVideo style={{ flex: 1 }} />
          )
        ) : (
          // 3) Pas de vidéo
          <Text style={styles.videoText}>لا يوجد فيديو بعد</Text>
        )}
      </View>

      {lesson.pdf_url ? (
        <TouchableOpacity style={styles.pdf} onPress={() => Linking.openURL(lesson.pdf_url)}>
          <Text style={styles.pdfText}>📄 فتح الملف (PDF)</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={styles.sectionTitle}>ملخص الدرس</Text>
      <Text style={styles.summary}>{lesson.summary || 'لا يوجد ملخص'}</Text>

      {isStudent ? (
        <TouchableOpacity
          style={[styles.doneBtn, completed && styles.doneBtnActive]}
          onPress={toggleCompleted}
        >
          <Text style={completed ? styles.doneTextActive : styles.doneText}>
            {completed ? '✓ درس مكتمل' : 'علّم الدرس كمكتمل'}
          </Text>
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'right', marginBottom: 16 },
  video: {
    height: 210, backgroundColor: '#1F3A44', borderRadius: 14, overflow: 'hidden',
    justifyContent: 'center', alignItems: 'center',
  },
  videoText: { color: '#fff', fontSize: 16 },
  pdf: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginTop: 14, borderWidth: 1, borderColor: '#E5E7EB' },
  pdfText: { textAlign: 'right', fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', textAlign: 'right', marginTop: 20 },
  summary: { textAlign: 'right', marginTop: 8, color: '#4B5563', lineHeight: 22 },
  doneBtn: {
    marginTop: 24, marginBottom: 40, borderWidth: 1, borderColor: '#0F6B7A',
    borderRadius: 12, padding: 14, alignItems: 'center',
  },
  doneBtnActive: { backgroundColor: '#0F6B7A' },
  doneText: { color: '#0F6B7A', fontWeight: 'bold' },
  doneTextActive: { color: '#fff', fontWeight: 'bold' },
  empty: { textAlign: 'center', marginTop: 100 },
});