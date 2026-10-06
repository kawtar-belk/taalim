import { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { getSession } from '../auth';

const shortcuts = [
  { id: 1, label: 'الدروس', icon: 'book-outline', color: '#F59E0B', tab: 'Levels' },
  { id: 2, label: 'الأساتذة', icon: 'people-outline', color: '#10B981', tab: 'Teachers' },
  { id: 3, label: 'التمارين', icon: 'checkbox-outline', color: '#14B8A6', tab: null },
  { id: 4, label: 'المسارات', icon: 'map-outline', color: '#3B82F6', tab: null },
];

export default function HomeScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);

  async function loadPosts() {
    const { token, user } = await getSession();
    setUser(user);
    try {
      const res = await fetch(`${API_URL}/posts`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setPosts(await res.json());
    } catch (e) {}
  }

  // Recharge à chaque fois qu'on revient sur l'écran
  useFocusEffect(useCallback(() => { loadPosts(); }, []));

  async function toggleLike(post) {
    const { token } = await getSession();
    try {
      const res = await fetch(`${API_URL}/posts/${post.id}/like`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setPosts(posts.map((p) =>
        p.id === post.id ? { ...p, liked: data.liked, likes_count: data.likes_count } : p
      ));
    } catch (e) {}
  }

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

        <View style={styles.sectionRow}>
          {user && user.role === 'teacher' ? (
            <TouchableOpacity style={styles.newPost} onPress={() => navigation.navigate('NewPost')}>
              <Text style={styles.newPostText}>+ نشر</Text>
            </TouchableOpacity>
          ) : <View />}
          <Text style={styles.sectionTitle}>أحدث المنشورات</Text>
        </View>

        {posts.length === 0 ? (
          <Text style={styles.empty}>لا توجد منشورات بعد</Text>
        ) : (
          posts.map((p) => (
            <View key={p.id} style={styles.card}>
              <Text style={styles.author}>{p.author_name}</Text>
              {p.title ? <Text style={styles.cardTitle}>{p.title}</Text> : null}
              <Text style={styles.cardText}>{p.content}</Text>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.action}
                  onPress={() => navigation.navigate('Comments', { postId: p.id })}
                >
                  <Ionicons name="chatbubble-outline" size={20} color="#6B7280" />
                  <Text style={styles.actionText}>{p.comments_count}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.action} onPress={() => toggleLike(p)}>
                  <Ionicons
                    name={p.liked ? 'heart' : 'heart-outline'}
                    size={22}
                    color={p.liked ? '#DC2626' : '#6B7280'}
                  />
                  <Text style={styles.actionText}>{p.likes_count}</Text>
                </TouchableOpacity>
              </View>
            </View>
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
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  newPost: { backgroundColor: '#0F6B7A', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 },
  newPostText: { color: '#fff', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  author: { fontWeight: 'bold', textAlign: 'right', color: '#0F6B7A', marginBottom: 6 },
  cardTitle: { fontWeight: 'bold', textAlign: 'right', fontSize: 15, marginBottom: 4 },
  cardText: { color: '#374151', textAlign: 'right', lineHeight: 22 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 20, marginTop: 12 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { color: '#6B7280' },
  empty: { textAlign: 'center', marginTop: 20, color: '#6B7280' },
});