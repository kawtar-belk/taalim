import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { getSession, clearSession } from '../auth';
import Avatar from '../components/Avatar';
import { colors, card } from '../theme';
import BackHeader from '../components/BackHeader';
export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { token, user: local } = await getSession();
        setUser(local);
        if (!token) return;
        try {
          const me = await fetch(`${API_URL}/me`, { headers: { Authorization: `Bearer ${token}` } });
          if (me.ok) setUser(await me.json());
          const res = await fetch(`${API_URL}/me/stats`, { headers: { Authorization: `Bearer ${token}` } });
          if (res.ok) setStats(await res.json());
        } catch (e) {}
      })();
    }, [])
  );

  async function handleLogout() {
    await clearSession();
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
  }

  const isTeacher = user && user.role === 'teacher';
  const tiles = stats ? [
    { n: stats.completed_lessons, label: 'دروس مكتملة', icon: 'book-outline' },
    { n: stats.exercises_done, label: 'تمارين مجابة', icon: 'checkmark-done-outline' },
    { n: stats.following_count, label: 'أساتذة متابَعون', icon: 'people-outline' },
    { n: stats.exercises_correct, label: 'إجابات صحيحة', icon: 'star-outline' },
  ] : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <BackHeader navigation={navigation} />
      <View style={styles.top}>
        <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
          <Ionicons name="create-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <Avatar name={user ? user.full_name : '?'} uri={user ? user.avatar_url : null} size={100} />
        <Text style={styles.name}>{user ? user.full_name : ''}</Text>
        <Text style={styles.role}>{isTeacher ? 'أستاذ' : 'تلميذ'}</Text>
        {user && (user.specialty || user.study_level) ? (
  <Text style={styles.bio}>{user.role === 'teacher' ? user.specialty : user.study_level}</Text>
) : null}
        {user && user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
      </View>

      {!isTeacher && stats ? (
        <View style={styles.progressBox}>
          <View style={styles.progressRow}>
            <Text style={styles.pct}>{stats.progress}%</Text>
            <Text style={styles.progressLabel}>تقدمي الدراسي</Text>
          </View>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${stats.progress}%` }]} />
          </View>
        </View>
      ) : null}

      {!isTeacher ? (
        <View style={styles.grid}>
          {tiles.map((t) => (
            <View key={t.label} style={styles.tile}>
              <Ionicons name={t.icon} size={22} color={colors.primary} />
              <Text style={styles.tileNum}>{t.n}</Text>
              <Text style={styles.tileLabel}>{t.label}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.menu}>
        {isTeacher ? (
          <MenuItem icon="add-circle-outline" label="إضافة درس" onPress={() => navigation.navigate('AddLesson')} />
        ) : null}
        <MenuItem icon="chatbubbles-outline" label="المجموعات" onPress={() => navigation.navigate('Groups')} />
        <MenuItem icon="sparkles-outline" label="المساعد الذكي" onPress={() => navigation.navigate('AIChat')} />
      </View>

      <TouchableOpacity style={styles.logout} onPress={handleLogout}>
        <Text style={styles.logoutText}>تسجيل الخروج</Text>
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
      </TouchableOpacity>
    </ScrollView>
  );
}

function MenuItem({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <Ionicons name="chevron-back" size={20} color={colors.muted} />
      <Text style={styles.itemText}>{label}</Text>
      <View style={styles.itemIcon}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingTop: 50, paddingBottom: 40, paddingHorizontal: 16 },
  top: { flexDirection: 'row', justifyContent: 'flex-end' },
  center: { alignItems: 'center', marginTop: 4 },
  name: { fontSize: 22, fontWeight: 'bold', marginTop: 12, color: colors.text },
  role: { color: colors.muted, marginTop: 4 },
  bio: { color: colors.muted, marginTop: 6, textAlign: 'center' },
  progressBox: { ...card, padding: 16, marginTop: 24 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressLabel: { fontWeight: 'bold' },
  pct: { color: colors.primary, fontWeight: 'bold' },
  bar: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16, gap: 12 },
  tile: { ...card, width: '47%', padding: 16, alignItems: 'center' },
  tileNum: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginTop: 6 },
  tileLabel: { color: colors.muted, fontSize: 12, marginTop: 2 },
  menu: { ...card, marginTop: 20, padding: 6 },
  item: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  itemText: { flex: 1, textAlign: 'right', marginHorizontal: 12, fontSize: 15, color: colors.text },
  itemIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primarySoft, justifyContent: 'center', alignItems: 'center' },
  logout: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 20,
    borderWidth: 1, borderColor: colors.danger, borderRadius: 14, padding: 14,
  },
  logoutText: { color: colors.danger, fontWeight: 'bold' },
});