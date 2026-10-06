import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { API_URL } from '../config';
import { getSession } from '../auth';

export default function CommentsScreen({ route, navigation }) {
  const { postId } = route.params;
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');

  async function load() {
    try {
      const res = await fetch(`${API_URL}/posts/${postId}/comments`);
      setComments(await res.json());
    } catch (e) {}
  }

  useEffect(() => { load(); }, []);

  async function send() {
    if (!text.trim()) return;
    const { token } = await getSession();
    try {
      await fetch(`${API_URL}/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: text.trim() }),
      });
      setText('');
      load();
    } catch (e) {}
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>التعليقات</Text>

      <FlatList
        data={comments}
        keyExtractor={(c) => String(c.id)}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد تعليقات بعد</Text>}
        renderItem={({ item }) => (
          <View style={styles.comment}>
            <Text style={styles.author}>{item.author_name}</Text>
            <Text style={styles.content}>{item.content}</Text>
          </View>
        )}
      />

      <View style={styles.inputRow}>
        <TouchableOpacity style={styles.send} onPress={send}>
          <Text style={styles.sendText}>إرسال</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Écrire un commentaire..."
          value={text}
          onChangeText={setText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
  empty: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  comment: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  author: { fontWeight: 'bold', textAlign: 'right', color: '#0F6B7A' },
  content: { textAlign: 'right', marginTop: 4, color: '#374151' },
  inputRow: { flexDirection: 'row', gap: 8, paddingTop: 8, paddingBottom: 12 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  send: { backgroundColor: '#0F6B7A', borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: 'bold' },
});