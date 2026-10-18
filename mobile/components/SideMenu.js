import { View, Text, TouchableOpacity, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from './Avatar';
import { requireLogin } from '../utils/requireLogin';
import { colors } from '../theme';

const HOME = { label: 'الرئيسية', icon: 'home-outline', go: ['Main', { screen: 'Home' }], auth: false };
const GROUPS = { label: 'المجموعات', icon: 'chatbubbles-outline', go: ['Groups'], auth: true };
const AI = { label: 'المساعد الذكي', icon: 'sparkles-outline', go: ['AIChat'], auth: true };
const SETTINGS = { label: 'الإعدادات', icon: 'settings-outline', go: ['EditProfile'], auth: true };

const STUDENT_ITEMS = [
  HOME,
  { label: 'دروسي', icon: 'book-outline', go: ['Main', { screen: 'Levels' }], auth: false },
  { label: 'تمارين', icon: 'checkbox-outline', go: ['Main', { screen: 'Levels' }], auth: true },
  { label: 'أساتذتي', icon: 'people-outline', go: ['Main', { screen: 'Teachers' }], auth: false },
  GROUPS,
  AI,
  SETTINGS,
];

const TEACHER_ITEMS = [
  HOME,
  { label: 'منشوراتي', icon: 'newspaper-outline', go: ['Main', { screen: 'Posts' }], auth: true },
  { label: 'إضافة درس', icon: 'add-circle-outline', go: ['AddLesson'], auth: true },
  GROUPS,
  AI,
  SETTINGS,
];

export default function SideMenu({ visible, onClose, user, navigation, onLogout, followers }) {
  if (!visible) return null;

  const isTeacher = user && user.role === 'teacher';
  const items = isTeacher ? TEACHER_ITEMS : STUDENT_ITEMS;
  const subtitle = user
    ? isTeacher ? user.specialty || 'أستاذ' : user.study_level || 'تلميذ'
    : '';

  function handlePress(it) {
    onClose();
    const go = () => navigation.navigate(...it.go);
    if (it.auth) requireLogin(navigation, go);
    else go();
  }

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.panel}>
        <View style={styles.head}>
          <Avatar name={user ? user.full_name : '?'} uri={user ? user.avatar_url : null} size={72} />
          <Text style={styles.name}>{user ? user.full_name : ''}</Text>
          <Text style={styles.sub}>{subtitle}</Text>
          {isTeacher && followers != null ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{followers} متابع</Text>
              <Ionicons name="people" size={14} color="#fff" />
            </View>
          ) : null}
        </View>

        <ScrollView style={styles.list}>
          {items.map((it) => (
            <TouchableOpacity key={it.label} style={styles.item} onPress={() => handlePress(it)}>
              <Text style={styles.itemText}>{it.label}</Text>
              {it.auth && !user ? (
                <Ionicons name="lock-closed-outline" size={16} color={colors.muted} />
              ) : null}
              <Ionicons name={it.icon} size={22} color={colors.primary} />
            </TouchableOpacity>
          ))}
        </ScrollView>

        {user ? (
          <TouchableOpacity style={styles.logout} onPress={() => { onClose(); onLogout(); }}>
            <Text style={styles.logoutText}>تسجيل الخروج</Text>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity style={styles.logout} onPress={() => { onClose(); navigation.navigate('Login'); }}>
              <Text style={styles.logoutText}>تسجيل الدخول</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.logout} onPress={() => { onClose(); navigation.navigate('Register'); }}>
              <Text style={styles.logoutText}>إنشاء حساب</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 100, elevation: 100 },
  backdrop: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.45)' },
  panel: { position: 'absolute', top: 0, bottom: 0, right: 0, width: 300, maxWidth: '85%', backgroundColor: '#fff' },
  head: { backgroundColor: colors.primaryDark, paddingTop: 56, paddingBottom: 22, paddingHorizontal: 20, alignItems: 'flex-end' },
  name: { color: '#fff', fontSize: 19, fontWeight: 'bold', marginTop: 12 },
  sub: { color: '#B7DDE4', marginTop: 3, fontSize: 13 },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14,
  },
  badgeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  list: { flex: 1, padding: 12 },
  item: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 12, borderRadius: 12 },
  itemText: { fontSize: 16, color: colors.text },
  logout: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
    margin: 16, borderWidth: 1, borderColor: colors.danger, borderRadius: 12, padding: 12,
  },
  logoutText: { color: colors.danger, fontWeight: 'bold' },
});