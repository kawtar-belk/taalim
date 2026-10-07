import { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../config';
import { getSession } from '../auth';

export default function GroupsScreen({ navigation }) {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);

  async function load() {
    const { token } = await getSession();
    try {
      const res = await fetch(`${API_URL}/groups`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setGroups(await res.json());
    } catch (e) {}
  }

  useFocusEffect(useCallback(() => { load(); }, []));

  async function post(path, body) {
    setError(null);
    const { token } = await getSession();
    try {
      const res = await fetch(`${API_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur');
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>المجموعات</Text>

      <View style={styles.row}>
        <TouchableOpacity style={styles.btn} onPress={() => { post('/groups', { name }); setName(''); }}>
          <Text style={styles.btnText}>إنشاء</Text>
        </TouchableOpacity>
        <TextInput style={styles.input} placeholder="Nom du nouveau groupe" value={name} onChangeText={setName} />
      </View>
      <View style={styles.row}>
        <TouchableOpacity style={styles.btn} onPress={() => { post('/groups/join', { code }); setCode(''); }}>
          <Text style={styles.btnText}>انضمام</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Code d'invitation"
          autoCapitalize="characters"
          value={code}
          onChangeText={setCode}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={groups}
        keyExtractor={(g) => String(g.id)}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد مجموعات بعد</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Chat', { groupId: item.id, groupName: item.name })}
          >
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>
              {item.members_count} أعضاء • كود الدعوة: {item.invite_code}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  btn: { backgroundColor: '#0F6B7A', borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  error: { color: 'red', textAlign: 'center', marginTop: 8 },
  empty: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  name: { fontWeight: 'bold', fontSize: 16, textAlign: 'right' },
  meta: { color: '#6B7280', textAlign: 'right', marginTop: 4 },
});