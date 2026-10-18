import { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect, CommonActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { getSession, clearSession } from '../auth';
import { requireLogin } from '../utils/requireLogin';
import SideMenu from '../components/SideMenu';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import { colors } from '../theme';

const shortcuts = [
  { id: 1, label: 'الدروس', icon: 'book-outline', color: '#F59E0B', tab: 'Levels' },
  { id: 2, label: 'الأساتذة', icon: 'people-outline', color: '#10B981', tab: 'Teachers' },
  { id: 3, label: 'التمارين', icon: 'checkbox-outline', color: '#14B8A6', tab: 'Levels' },
  { id: 4, label: 'المنشورات', icon: 'newspaper-outline', color: '#3B82F6', tab: 'Posts' },
];

export default function HomeScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [followers, setFollowers] = useState(null);

  async function load() {
    const { token, user: local } = (await getSession()) || {};
    setUser(local || null);
    try {
      if (token) {
        const me = await fetch(`${API_URL}/me`, { headers: { Authorization: `Bearer ${token}` } });
        if (me.ok) setUser(await me.json());
        const st = await fetch(`${API_URL}/me/stats`, { headers: { Authorization: `Bearer ${token}` } });
        if (st.ok) setFollowers((await st.json()).followers_count);
      }
    } catch (e) {}
    try {
      const res = await fetch(`${API_URL}/posts`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      const data = await res.json();
      if (Array.isArray(data)) setPosts(data.slice(0, 5));
    } catch (e) {}
  }

  useFocusEffect(useCallback(() => { load(); }, []));

  function toggleLike(post) {
    requireLogin(navigation, async (token) => {
      try {
        const res = await fetch(`${API_URL}/posts/${post.id}/like`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, liked: data.liked, likes_count: data.likes_count } : p))
        );
      } catch (e) {}
    });
  }

  async function logout() {
    await clearSession();
    setUser(null);
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Main' }] }));
  }

  return (
    <View style={styles.container}>
      {/* Bandeau supérieur */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => setMenuOpen(true)}>
          <Ionicons name="menu" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.logoRow}>
          <Text style={styles.logo}>تعليم</Text>
          <Ionicons name="school" size={22} color="#fff" />
        </View>

        <Avatar name={user ? user.full_name : '?'} uri={user ? user.avatar_url : null} size={36} />
      </View>

      <SideMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        navigation={navigation}
        onLogout={logout}
        followers={followers}
      />

      <ScrollView style={styles.card} contentContainerStyle={styles.cardContent}>
        <View style={styles.search}>
          <Ionicons name="search" size={20} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن درس، أستاذ، أو موضوع ..."
            placeholderTextColor={colors.muted}
            textAlign="right"
          />
        </View>

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>معا نحو التفوق</Text>
          <Text style={styles.bannerSub}>محتوى تعليمي شامل لجميع المستويات الدراسية</Text>
          <TouchableOpacity style={styles.bannerBtn} onPress={() => navigation.navigate('Levels')}>
            <Text style={styles.bannerBtnText}>ابدأ الآن</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.shortcuts}>
          {shortcuts.map((item) => (
            <TouchableOpacity key={item.id} style={styles.shortcut} onPress={() => navigation.navigate(item.tab)}>
              <View style={[styles.iconBox, { backgroundColor: item.color + '22' }]}>
                <Ionicons name={item.icon} size={24} color={item.color} />
              </View>
              <Text style={styles.shortcutLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionRow}>
          <TouchableOpacity onPress={() => navigation.navigate('Posts')}>
            <Text style={styles.seeAll}>عرض الكل</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>أحدث المنشورات</Text>
        </View>

        {posts.length === 0 ? (
          <Text style={styles.empty}>لا توجد منشورات بعد</Text>
        ) : (
          posts.map((p) => (
            <PostCard
              key={p.id}
              post={p}
              onLike={() => toggleLike(p)}
              onComment={() => navigation.navigate('Comments', { postId: p.id })}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryDark, paddingTop: 50 },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logo: { fontSize: 22, fontWeight: 'bold', color: '#fff' },

  card: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  cardContent: { padding: 20, paddingBottom: 40 },

  search: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
    backgroundColor: '#fff', borderRadius: 14,
    paddingHorizontal: 14, height: 50,
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text },

  banner: {
    backgroundColor: colors.primary, borderRadius: 20,
    padding: 20, marginTop: 16, alignItems: 'flex-end',
  },
  bannerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  bannerSub: { color: '#D1F0F5', marginTop: 6, textAlign: 'right', fontSize: 13 },
  bannerBtn: { backgroundColor: '#fff', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, marginTop: 14 },
  bannerBtnText: { color: colors.primary, fontWeight: 'bold' },

  shortcuts: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 22 },
  shortcut: { alignItems: 'center', width: '23%' },
  iconBox: { width: 58, height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  shortcutLabel: { marginTop: 6, fontSize: 12, color: '#374151' },

  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 26,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  seeAll: { color: colors.primary, fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 20, color: colors.muted },
});