import { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { API_URL } from '../config';
import { getSession } from '../auth';

export default function AIChatScreen({ navigation }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  async function send() {
    if (!text.trim() || loading) return;
    const next = [...messages, { role: 'user', content: text.trim() }];
    setMessages(next);
    setText('');
    setLoading(true);
    try {
      const { token } = await getSession();
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      const reply = res.ok ? data.reply : data.message || 'Erreur';
      setMessages([...next, { role: 'assistant', content: reply }]);
    } catch (e) {
      setMessages([...next, { role: 'assistant', content: 'Impossible de contacter le serveur' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>المساعد الذكي 🤖</Text>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        ListEmptyComponent={<Text style={styles.empty}>اسأل أي سؤال على دروسك</Text>}
        onContentSizeChange={() => listRef.current && listRef.current.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.mine : styles.theirs]}>
            <Text style={item.role === 'user' ? styles.mineText : styles.theirsText}>{item.content}</Text>
          </View>
        )}
      />
      {loading ? <ActivityIndicator color="#0F6B7A" /> : null}
      <View style={styles.inputRow}>
        <TouchableOpacity style={styles.send} onPress={send}>
          <Text style={styles.sendText}>إرسال</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Pose ta question..."
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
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
  bubble: { maxWidth: '85%', padding: 10, borderRadius: 14, marginBottom: 8 },
  mine: { alignSelf: 'flex-end', backgroundColor: '#0F6B7A' },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB' },
  mineText: { color: '#fff' },
  theirsText: { color: '#111827', lineHeight: 22 },
  inputRow: { flexDirection: 'row', gap: 8, paddingTop: 8, paddingBottom: 12 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  send: { backgroundColor: '#0F6B7A', borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: 'bold' },
});