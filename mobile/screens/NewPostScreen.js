import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { API_URL } from '../config';
import { getSession } from '../auth';

export default function NewPostScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handlePublish() {
    setError(null);
    if (!content.trim()) {
      setError('Écris quelque chose');
      return;
    }
    setLoading(true);
    try {
      const { token } = await getSession();
      const res = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: title.trim() || null, content: content.trim() }),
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

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handlePublish} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>نشر</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginTop: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  error: { color: 'red', textAlign: 'center', marginTop: 12 },
  button: { backgroundColor: '#0F6B7A', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});