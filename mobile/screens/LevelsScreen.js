import { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import BackHeader from '../components/BackHeader';
const THEMES = [
  { bg: '#DBEAFE', icon: '#2563EB' },
  { bg: '#DCFCE7', icon: '#16A34A' },
  { bg: '#EDE9FE', icon: '#7C3AED' },
  { bg: '#FEF3C7', icon: '#D97706' },
];
const ICONS = { backpack: 'bag-handle', book: 'book', school: 'school', business: 'business' };

export default function LevelsScreen({ navigation }) {
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/levels`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setLevels(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#0F6B7A" />;

  const filtered = levels.filter((l) => l.name.includes(q.trim()));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>المستويات الدراسية</Text>

      <View style={styles.search}>
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن مستوى دراسي ..."
          placeholderTextColor="#9CA3AF"
          textAlign="right"
          value={q}
          onChangeText={setQ}
        />
      </View>
<BackHeader navigation={navigation} />
      <FlatList
        data={filtered}
        keyExtractor={(l) => String(l.id)}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item, index }) => {
          const t = THEMES[index % THEMES.length];
          return (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: t.bg }]}
              onPress={() => navigation.navigate('Grades', { levelId: item.id, levelName: item.name })}
            >
              <Ionicons name="chevron-back" size={22} color="#6B7280" />
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.desc}>{item.description}</Text>
              </View>
              <View style={[styles.iconBox, { backgroundColor: '#fff' }]}>
                <Ionicons name={ICONS[item.icon] || 'book'} size={28} color={t.icon} />
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 14, color: '#111827' },
  search: {
    flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12,
    paddingHorizontal: 12, height: 46, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 14,
  },
  searchInput: { flex: 1, marginHorizontal: 8 },
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, padding: 16, marginBottom: 12 },
  info: { flex: 1, marginHorizontal: 12 },
  name: { fontSize: 17, fontWeight: 'bold', textAlign: 'right', color: '#111827' },
  desc: { fontSize: 12, textAlign: 'right', marginTop: 4, color: '#4B5563' },
  iconBox: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
});