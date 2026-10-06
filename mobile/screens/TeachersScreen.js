import { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../config';
import { getSession } from '../auth';

export default function TeachersScreen() {
  const [teachers, setTeachers] = useState([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { token } = await getSession();
        try {
          const res = await fetch(`${API_URL}/teachers`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          setTeachers(await res.json());
        } catch (e) {}
      })();
    }, [])
  );

  async function toggleFollow(t) {
    const { token } = await getSession();
    try {
      const res = await fetch(`${API_URL}/teachers/${t.id}/follow`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return;
      setTeachers(teachers.map((x) =>
        x.id === t.id ? { ...x, following: data.following, followers_count: data.followers_count } : x
      ));
    } catch (e) {}
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>الأساتذة</Text>
      <FlatList
        data={teachers}
        keyExtractor={(t) => String(t.id)}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>لا يوجد أساتذة بعد</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity
              style={[styles.followBtn, item.following && styles.followBtnActive]}
              onPress={() => toggleFollow(item)}
            >
              <Text style={item.following ? styles.followTextActive : styles.followText}>
                {item.following ? 'متابَع' : 'متابعة'}
              </Text>
            </TouchableOpacity>

            <View style={styles.info}>
              <Text style={styles.name}>{item.full_name}</Text>
              <Text style={styles.meta}>
                {item.lessons_count} دروس • {item.followers_count} متابع
              </Text>
            </View>

            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.full_name.charAt(0).toUpperCase()}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', paddingTop: 50 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
  empty: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14,
    padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB',
  },
  avatar: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: '#0F6B7A',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  info: { flex: 1, marginHorizontal: 12 },
  name: { fontWeight: 'bold', textAlign: 'right', fontSize: 16 },
  meta: { color: '#6B7280', textAlign: 'right', marginTop: 2 },
  followBtn: { borderWidth: 1, borderColor: '#0F6B7A', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 },
  followBtnActive: { backgroundColor: '#0F6B7A' },
  followText: { color: '#0F6B7A', fontWeight: 'bold' },
  followTextActive: { color: '#fff', fontWeight: 'bold' },
});