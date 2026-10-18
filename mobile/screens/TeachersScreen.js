import { useCallback, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { getSession } from '../auth';
import Avatar from '../components/Avatar';
import { colors, card } from '../theme';
import BackHeader from '../components/BackHeader';
export default function TeachersScreen() {
  const [teachers, setTeachers] = useState([]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('الكل');

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { token } = await getSession();
        try {
          const res = await fetch(`${API_URL}/teachers`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          if (res.ok) setTeachers(await res.json());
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

  // Filtres construits à partir des matières réelles
  const subjectSet = new Set();
  teachers.forEach((t) => (t.subjects || '').split(', ').filter(Boolean).forEach((s) => subjectSet.add(s)));
  const filters = ['الكل', ...subjectSet];

  const shown = teachers.filter((t) => {
    const okQ = !q.trim() || t.full_name.includes(q.trim());
    const okF = filter === 'الكل' || (t.subjects || '').includes(filter);
    return okQ && okF;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>الأساتذة</Text>

      <View style={styles.search}>
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن أستاذ ..."
          placeholderTextColor="#9CA3AF"
          textAlign="right"
          value={q}
          onChangeText={setQ}
        />
      </View>
<BackHeader navigation={navigation} />
      <View style={{ height: 48 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.chip, filter === f && styles.chipOn]}
              onPress={() => setFilter(f)}
            >
              <Text style={filter === f ? styles.chipTextOn : styles.chipText}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={shown}
        keyExtractor={(t) => String(t.id)}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>لا يوجد أساتذة</Text>}
        renderItem={({ item }) => (
          
               <TouchableOpacity
     style={styles.card}
     activeOpacity={0.85}
     onPress={() => navigation.navigate('TeacherProfile', { teacherId: item.id })}
   >
            <TouchableOpacity
              style={[styles.followBtn, item.following && styles.followBtnOn]}
              onPress={() => toggleFollow(item)}
            >
              <Text style={item.following ? styles.followTextOn : styles.followText}>
                {item.following ? 'متابَع' : 'متابعة'}
              </Text>
            </TouchableOpacity>

            <View style={styles.info}>
              <View style={styles.nameRow}>
                <Ionicons name="checkmark-circle" size={16} color="#2563EB" />
                <Text style={styles.name}>{item.full_name}</Text>
              </View>
              <Text style={styles.sub}>{item.subjects || 'أستاذ'}</Text>
              <View style={styles.statsRow}>
                <Text style={styles.stat}>{item.followers_count} متابع</Text>
                <Text style={styles.dot}>•</Text>
                <Text style={styles.stat}>{item.rating ? item.rating.toFixed(1) : '—'}</Text>
                <Ionicons name="star" size={14} color={colors.star} />
              </View>
            </View>

            <Avatar name={item.full_name} uri={item.avatar_url} size={56} />
         </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 50 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
  search: {
    flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 14, paddingHorizontal: 12, height: 46, marginHorizontal: 16, marginBottom: 10,
  },
  searchInput: { flex: 1, marginHorizontal: 8 },
  filters: { paddingHorizontal: 16, gap: 8, flexDirection: 'row-reverse', alignItems: 'center' },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.primary },
  chipText: { color: colors.muted },
  chipTextOn: { color: '#fff', fontWeight: 'bold' },
  empty: { textAlign: 'center', marginTop: 40, color: colors.muted },
  card: { ...card, flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 12 },
  info: { flex: 1, marginHorizontal: 12, alignItems: 'flex-end' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { fontWeight: 'bold', fontSize: 16 },
  sub: { color: colors.muted, marginTop: 2, fontSize: 12 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  stat: { color: colors.muted, fontSize: 12 },
  dot: { color: colors.muted },
  followBtn: { borderWidth: 1, borderColor: colors.primary, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 },
  followBtnOn: { backgroundColor: colors.primary },
  followText: { color: colors.primary, fontWeight: 'bold' },
  followTextOn: { color: '#fff', fontWeight: 'bold' },
});