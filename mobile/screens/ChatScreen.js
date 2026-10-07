import { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { io } from 'socket.io-client';
import { API_URL, SOCKET_URL } from '../config';
import { getSession } from '../auth';

export default function ChatScreen({ route, navigation }) {
  const { groupId, groupName } = route.params || {};
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [me, setMe] = useState(null);
  const socketRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    let socket;
    (async () => {
      const { token, user } = await getSession();
      setMe(user);

      // Historique
      try {
        const res = await fetch(`${API_URL}/groups/${groupId}/messages`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setMessages(await res.json());
      } catch (e) {}

      // Temps réel
      socket = io(SOCKET_URL, { auth: { token } });
      socketRef.current = socket;
      socket.on('connect', () => socket.emit('join', groupId));
      socket.on('message', (msg) => {
        if (msg.group_id === groupId) setMessages((prev) => [...prev, msg]);
      });
    })();

    return () => { if (socket) socket.disconnect(); };
  }, [groupId]);

  function send() {
    if (!text.trim() || !socketRef.current) return;
    socketRef.current.emit('message', { groupId, content: text });
    setText('');
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{groupName}</Text>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => String(m.id)}
        onContentSizeChange={() => listRef.current && listRef.current.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const mine = me && item.user_id === me.id;
          return (
            <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
              {!mine ? <Text style={styles.author}>{item.author_name}</Text> : null}
              <Text style={mine ? styles.mineText : styles.theirsText}>{item.content}</Text>
            </View>
          );
        }}
      />

      <View style={styles.inputRow}>
        <TouchableOpacity style={styles.send} onPress={send}>
          <Text style={styles.sendText}>إرسال</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Écrire un message..."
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
  bubble: { maxWidth: '80%', padding: 10, borderRadius: 14, marginBottom: 8 },
  mine: { alignSelf: 'flex-end', backgroundColor: '#0F6B7A' },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB' },
  author: { fontWeight: 'bold', color: '#0F6B7A', marginBottom: 2, fontSize: 12 },
  mineText: { color: '#fff' },
  theirsText: { color: '#111827' },
  inputRow: { flexDirection: 'row', gap: 8, paddingTop: 8, paddingBottom: 12 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  send: { backgroundColor: '#0F6B7A', borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: 'bold' },
});