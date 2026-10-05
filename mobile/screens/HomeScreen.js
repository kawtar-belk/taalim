import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';

// Raccourcis de la page d'accueil
const shortcuts = [
  { id: 1, label: 'الدروس', icon: 'book-outline', color: '#F59E0B', tab: 'Levels' },
  { id: 2, label: 'الأساتذة', icon: 'people-outline', color: '#10B981', tab: 'Teachers' },
  { id: 3, label: 'التمارين', icon: 'checkbox-outline', color: '#14B8A6', tab: null },
  { id: 4, label: 'المسارات', icon: 'map-outline', color: '#3B82F6', tab: null },
];

export default function HomeScreen({ navigation }) {
  const [lessons, setLessons] = useState([]);

  // Derniers cours publiés
  useEffect(() => {
    fetch(`${API_URL}/lessons`)
      .then((res) => res.json())
      .then((data) => setLessons(data.slice(-5).reverse()))
      .catch(() => {});
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="notifications-outline" size={24} color="#0F4C5C" />
        <Text style={styles.logo}>تعليم</Text>
        <Ionicons name="menu" size={26} color="#0F4C5C" />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.search}>
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن درس، أستاذ، أو موضوع ..."
            placeholderTextColor="#9CA3AF"
            textAlign="right"
          />
        </View>

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>معا نحو التفوق</Text>
          <Text style={styles.bannerText}>محتوى تعليمي شامل لجميع المستويات الدراسية</Text>
          <TouchableOpacity style={styles.bannerBtn} onPress={() => navigation.navigate('Levels')}>
            <Text style={styles.bannerBtnText}>ابدأ الآن</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.shortcuts}>
          {shortcuts.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.shortcut}
              onPress={() => item.tab && navigation.navigate(item.tab)}
            >
              <View style={[styles.iconBox, { backgroundColor: item.color + '22' }]}>
                <Ionicons name={item.icon} size={26} color={item.color} />
              </View>
              <Text style={styles.shortcutLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>أحدث الدروس</Text>
        {lessons.length === 0 ? (
          <Text style={styles.empty}>لا توجد دروس بعد</Text>
        ) : (
          lessons.map((l) => (
            <TouchableOpacity
              key={l.id}
              style={styles.card}
              onPress={() => navigation.navigate('LessonDetail', { lessonId: l.id })}
            >
              <Text style={styles.cardTitle}>{l.title}</Text>
              {l.summary ? <Text style={styles.cardText} numberOfLines={2}>{l.summary}</Text> : null}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', paddingTop: 50 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingBottom: 8,
  },
  logo: { fontSize: 24, fontWeight: 'bold', color: '#0F4C5C' },
  search: {
    flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, paddingHorizontal: 12, height: 46, borderWidth: 1, borderColor: '#E5E7EB',
  },
  searchInput: { flex: 1, marginHorizontal: 8, fontSize: 14 },
  banner: { backgroundColor: '#0F6B7A', borderRadius: 16, padding: 20, marginTop: 16, alignItems: 'flex-end' },
  bannerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  bannerText: { color: '#D1F0F5', marginTop: 6, textAlign: 'right' },
  bannerBtn: { backgroundColor: '#fff', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, marginTop: 14 },
  bannerBtnText: { color: '#0F6B7A', fontWeight: 'bold' },
  shortcuts: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 20 },
  shortcut: { alignItems: 'center', width: '23%' },
  iconBox: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  shortcutLabel: { marginTop: 6, fontSize: 12, color: '#374151' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginTop: 24, color: '#111827' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  cardTitle: { fontWeight: 'bold', textAlign: 'right', fontSize: 15 },
  cardText: { color: '#6B7280', textAlign: 'right', marginTop: 6 },
  empty: { textAlign: 'center', marginTop: 20, color: '#6B7280' },
});