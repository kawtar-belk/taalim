import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, StyleSheet, Alert, Platform,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { API_URL } from '../config';
import { getSession } from '../auth';

export default function AddLessonScreen({ navigation }) {
  const [levels, setLevels] = useState([]);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [levelId, setLevelId] = useState(null);
  const [gradeId, setGradeId] = useState(null);
  const [subjectId, setSubjectId] = useState(null);
  const [newSubject, setNewSubject] = useState('');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(null); // 'video' | 'pdf' | null
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/levels`).then((r) => r.json()).then(setLevels).catch(() => {});
  }, []);

  useEffect(() => {
    if (!levelId) return;
    setGradeId(null); setSubjectId(null); setSubjects([]);
    fetch(`${API_URL}/grades?level_id=${levelId}`).then((r) => r.json()).then(setGrades).catch(() => {});
  }, [levelId]);

  useEffect(() => {
    if (!gradeId) return;
    setSubjectId(null);
    fetch(`${API_URL}/subjects?grade_id=${gradeId}`).then((r) => r.json()).then(setSubjects).catch(() => {});
  }, [gradeId]);

  async function authFetch(path, body) {
    const { token } = await getSession();
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Erreur');
    return data;
  }

  async function addSubject() {
    if (!newSubject.trim() || !gradeId) return;
    try {
      const s = await authFetch('/subjects', { grade_id: gradeId, name: newSubject.trim() });
      setSubjects([...subjects, s]);
      setSubjectId(s.id);
      setNewSubject('');
    } catch (e) {
      setError(e.message);
    }
  }

  async function pickAndUpload(kind) {
    setError(null);
    const picked = await DocumentPicker.getDocumentAsync({
      type: kind === 'video' ? 'video/*' : 'application/pdf',
      copyToCacheDirectory: true,
    });
    if (picked.canceled) return;
    const file = picked.assets[0];

    setUploading(kind);
    try {
      const { token } = await getSession();
      const form = new FormData();
      if (Platform.OS === 'web') {
        form.append('file', file.file);
      } else {
        form.append('file', { uri: file.uri, name: file.name, type: file.mimeType });
      }
      const res = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur upload');
      if (kind === 'video') setVideoUrl(data.url);
      else setPdfUrl(data.url);
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(null);
    }
  }

  async function handleSave() {
    setError(null);
    if (!subjectId || !title.trim()) {
      setError('Choisis une matière et écris un titre');
      return;
    }
    setLoading(true);
    try {
      await authFetch('/lessons', {
        subject_id: subjectId,
        title: title.trim(),
        summary: summary.trim(),
        video_url: videoUrl.trim() || null,
        pdf_url: pdfUrl.trim() || null,
      });
      Alert.alert('✅', 'Leçon ajoutée');
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingTop: 50 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>إضافة درس</Text>

      <Text style={styles.label}>السلك</Text>
      <View style={styles.chips}>
        {levels.map((l) => (
          <TouchableOpacity
            key={l.id}
            style={[styles.chip, levelId === l.id && styles.chipActive]}
            onPress={() => setLevelId(l.id)}
          >
            <Text style={levelId === l.id ? styles.chipTextActive : styles.chipText}>{l.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {levelId ? (
        <>
          <Text style={styles.label}>السنة</Text>
          <View style={styles.chips}>
            {grades.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={[styles.chip, gradeId === g.id && styles.chipActive]}
                onPress={() => setGradeId(g.id)}
              >
                <Text style={gradeId === g.id ? styles.chipTextActive : styles.chipText}>{g.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      ) : null}

      {gradeId ? (
        <>
          <Text style={styles.label}>المادة</Text>
          <View style={styles.chips}>
            {subjects.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.chip, subjectId === s.id && styles.chipActive]}
                onPress={() => setSubjectId(s.id)}
              >
                <Text style={subjectId === s.id ? styles.chipTextActive : styles.chipText}>{s.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.row}>
            <TouchableOpacity style={styles.addBtn} onPress={addSubject}>
              <Text style={styles.addBtnText}>+ زيد</Text>
            </TouchableOpacity>
            <TextInput
              style={[styles.input, { flex: 1, marginTop: 0 }]}
              placeholder="مادة جديدة"
              value={newSubject}
              onChangeText={setNewSubject}
            />
          </View>
        </>
      ) : null}

      <TextInput style={styles.input} placeholder="Titre de la leçon" value={title} onChangeText={setTitle} />
      <TextInput
        style={[styles.input, { height: 90 }]}
        placeholder="Résumé"
        multiline
        value={summary}
        onChangeText={setSummary}
      />
      <TextInput
        style={styles.input}
        placeholder="Lien vidéo (optionnel)"
        autoCapitalize="none"
        value={videoUrl}
        onChangeText={setVideoUrl}
      />
      <TextInput
        style={styles.input}
        placeholder="Lien PDF (optionnel)"
        autoCapitalize="none"
        value={pdfUrl}
        onChangeText={setPdfUrl}
      />

      <TouchableOpacity style={styles.uploadBtn} onPress={() => pickAndUpload('video')} disabled={!!uploading}>
        <Text style={styles.uploadText}>
          {uploading === 'video' ? '... جاري الرفع' : videoUrl ? '✓ تم رفع الفيديو' : '🎬 رفع فيديو من الجهاز'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.uploadBtn} onPress={() => pickAndUpload('pdf')} disabled={!!uploading}>
        <Text style={styles.uploadText}>
          {uploading === 'pdf' ? '... جاري الرفع' : pdfUrl ? '✓ تم رفع الملف' : '📄 رفع PDF من الجهاز'}
        </Text>
      </TouchableOpacity>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>حفظ</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  label: { fontWeight: 'bold', textAlign: 'right', marginTop: 12, marginBottom: 6 },
  chips: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#0F6B7A', borderColor: '#0F6B7A' },
  chipText: { color: '#374151' },
  chipTextActive: { color: '#fff', fontWeight: 'bold' },
  row: { flexDirection: 'row-reverse', gap: 8, marginTop: 10, alignItems: 'center' },
  addBtn: { backgroundColor: '#E0F2F1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14 },
  addBtnText: { color: '#0F6B7A', fontWeight: 'bold' },
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginTop: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  uploadBtn: { marginTop: 12, borderWidth: 1, borderColor: '#0F6B7A', borderStyle: 'dashed', borderRadius: 12, padding: 14, alignItems: 'center' },
  uploadText: { color: '#0F6B7A', fontWeight: 'bold' },
  error: { color: 'red', textAlign: 'center', marginTop: 12 },
  button: { backgroundColor: '#0F6B7A', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 20, marginBottom: 40 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});