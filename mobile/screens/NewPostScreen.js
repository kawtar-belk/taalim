import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Platform, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { API_URL } from '../config';
import { getSession } from '../auth';
import { colors } from '../theme';

export default function NewPostScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  async function pickFile() {
    setError(null);
    const picked = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
    });
    if (picked.canceled) return;
    const file = picked.assets[0];
    setUploading(true);
    try {
      const { token } = await getSession();
      const form = new FormData();
      if (Platform.OS === 'web') form.append('file', file.file);
      else form.append('file', { uri: file.uri, name: file.name, type: file.mimeType });
      const res = await fetch(`${API_URL}/upload`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur upload');
      setAttachment(data.url);
    } catch (e) {
      setError(e.message);
    }
    setUploading(false);
  }

  async function handlePublish() {
    setError(null);
    if (!content.trim()) { setError('Écris quelque chose'); return; }
    setLoading(true);
    try {
      const { token } = await getSession();
      const res = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: title.trim() || null, content: content.trim(), attachment_url: attachment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur');
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>منشور جديد</Text>

      <TextInput style={styles.input} placeholder="Titre (optionnel)" value={title} onChangeText={setTitle} />
      <TextInput
        style={[styles.input, { height: 140, textAlignVertical: 'top' }]}
        placeholder="Contenu"
        multiline
        value={content}
        onChangeText={setContent}
      />

      <TouchableOpacity style={styles.attach} onPress={pickFile} disabled={uploading}>
        <Text style={styles.attachText}>
          {uploading ? '... جاري الرفع' : attachment ? '✓ تم إرفاق الملف (اضغطي لتغييره)' : '📎 إرفاق صورة أو PDF'}
        </Text>
      </TouchableOpacity>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handlePublish} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>نشر</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: colors.primary, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  input: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginTop: 12 },
  attach: { marginTop: 12, borderWidth: 1, borderColor: colors.primary, borderStyle: 'dashed', borderRadius: 12, padding: 14, alignItems: 'center' },
  attachText: { color: colors.primary, fontWeight: 'bold' },
  error: { color: 'red', textAlign: 'center', marginTop: 12 },
  button: { backgroundColor: colors.primary, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});