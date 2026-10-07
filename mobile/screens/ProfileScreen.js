import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../config';
import { getSession, clearSession } from '../auth';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { token, user } = await getSession();
        setUser(user);
        if (!token) return;
        try {
          const res = await fetch(`${API_URL}/me/stats`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) setStats(await res.json());
        } catch (e) {}
      })();
    }, [])
  );

  async function handleLogout() {
    await clearSession();
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
  }

  const isStudent = user && user.role === 'student';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user ? user.full_name.charAt(0).toUpperCase() : '?'}</Text>
      </View>
      <Text style={styles.name}>{user ? user.full_name : ''}</Text>
      <Text style={styles.role}>{user ? (user.role === 'teacher' ? 'أستاذ' : 'تلميذ') : ''}</Text>
      <Text style={styles.email}>{user ? user.email : ''}</Text>

      {isStudent && stats ? (
        <View style={styles.statsBox}>
          <View style={styles.progressRow}>
            <Text style={styles.progressPct}>{stats.progress}%</Text>
            <Text style={styles.progressLabel}>تقدمي الدراسي</Text>
          </View>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${stats.progress}%` }]} />
          </View>
            <View style={styles.tile}>
  <Text style={styles.tileNum}>{stats.exercises_done}</Text>
  <Text style={styles.tileLabel}>تمارين مجابة</Text>
</View>
          <View style={styles.tiles}>
            <View style={styles.tile}>
              <Text style={styles.tileNum}>{stats.following_count}</Text>
              <Text style={styles.tileLabel}>أساتذة متابَعون</Text>
            </View>
            <View style={styles.tile}>
              <Text style={styles.tileNum}>{stats.completed_lessons}</Text>
              <Text style={styles.tileLabel}>دروس مكتملة</Text>
            </View>
          </View>
        </View>
      ) : null}

      {user && user.role === 'teacher' ? (
        <TouchableOpacity style={styles.addLesson} onPress={() => navigation.navigate('AddLesson')}>
          <Text style={styles.addLessonText}>+ إضافة درس</Text>
        </TouchableOpacity>
      ) : null}

      <TouchableOpacity style={styles.addLesson} onPress={() => navigation.navigate('Groups')}>
        <Text style={styles.addLessonText}>💬 المجموعات</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.addLesson} onPress={() => navigation.navigate('AIChat')}>
        <Text style={styles.addLessonText}>🤖 المساعد الذكي</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logout} onPress={handleLogout}>
        <Text style={styles.logoutText}>تسجيل الخروج</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { paddingTop: 80, alignItems: 'center', paddingBottom: 40 },
  avatar: {
    width: 90, height: 90, borderRadius: 45, backgroundColor: '#0F6B7A',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', marginTop: 14 },
  role: { color: '#0F6B7A', marginTop: 4, fontWeight: '600' },
  email: { color: '#6B7280', marginTop: 4 },
  statsBox: { width: '90%', marginTop: 28 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontWeight: 'bold', color: '#111827' },
  progressPct: { color: '#0F6B7A', fontWeight: 'bold' },
  bar: { height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, overflow: 'hidden' },
  barFill: { height: 10, backgroundColor: '#0F6B7A', borderRadius: 5 },
  tiles: { flexDirection: 'row-reverse', gap: 12, marginTop: 16 },
  tile: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  tileNum: { fontSize: 24, fontWeight: 'bold', color: '#0F6B7A' },
  tileLabel: { color: '#6B7280', marginTop: 4, fontSize: 12 },
  addLesson: { marginTop: 16, backgroundColor: '#0F6B7A', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 40 },
  addLessonText: { color: '#fff', fontWeight: 'bold' },
  logout: {
    marginTop: 24, borderWidth: 1, borderColor: '#DC2626', borderRadius: 12,
    paddingVertical: 12, paddingHorizontal: 40,
  },
  logoutText: { color: '#DC2626', fontWeight: 'bold' },
});