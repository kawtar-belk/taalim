import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { getSession, clearSession } from '../auth';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    getSession().then((s) => setUser(s.user));
  }, []);

  async function handleLogout() {
    await clearSession();
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user ? user.full_name.charAt(0).toUpperCase() : '?'}</Text>
      </View>
      <Text style={styles.name}>{user ? user.full_name : ''}</Text>
      <Text style={styles.role}>{user ? (user.role === 'teacher' ? 'أستاذ' : 'تلميذ') : ''}</Text>
      <Text style={styles.email}>{user ? user.email : ''}</Text>

      {user && user.role === 'teacher' ? (
        <TouchableOpacity style={styles.addLesson} onPress={() => navigation.navigate('AddLesson')}>
          <Text style={styles.addLessonText}>+ إضافة درس</Text>
        </TouchableOpacity>
      ) : null}

      <TouchableOpacity style={styles.logout} onPress={handleLogout}>
        <Text style={styles.logoutText}>تسجيل الخروج</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', paddingTop: 80, alignItems: 'center' },
  avatar: {
    width: 90, height: 90, borderRadius: 45, backgroundColor: '#0F6B7A',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', marginTop: 14 },
  role: { color: '#0F6B7A', marginTop: 4, fontWeight: '600' },
  email: { color: '#6B7280', marginTop: 4 },
  addLesson: { marginTop: 30, backgroundColor: '#0F6B7A', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 40 },
  addLessonText: { color: '#fff', fontWeight: 'bold' },
  logout: {
    marginTop: 20, borderWidth: 1, borderColor: '#DC2626', borderRadius: 12,
    paddingVertical: 12, paddingHorizontal: 40,
  },
  logoutText: { color: '#DC2626', fontWeight: 'bold' },
});