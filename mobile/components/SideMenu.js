import { Modal, View, Text, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

const ITEMS = [
  { label: 'الرئيسية', icon: 'home-outline', go: ['Main', { screen: 'Home' }] },
  { label: 'دروسي', icon: 'book-outline', go: ['Main', { screen: 'Levels' }] },
  { label: 'أساتذتي', icon: 'people-outline', go: ['Main', { screen: 'Teachers' }] },
  { label: 'المجموعات', icon: 'chatbubbles-outline', go: ['Groups'] },
  { label: 'المساعد الذكي', icon: 'sparkles-outline', go: ['AIChat'] },
  { label: 'الملف الشخصي', icon: 'person-outline', go: ['Main', { screen: 'Profile' }] },
];

export default function SideMenu({ visible, onClose, user, navigation, onLogout }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={styles.panel}>
          <View style={styles.head}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user ? user.full_name.charAt(0).toUpperCase() : '?'}</Text>
            </View>
            <Text style={styles.name}>{user ? user.full_name : ''}</Text>
            <Text style={styles.role}>{user ? (user.role === 'teacher' ? 'أستاذ' : 'تلميذ') : ''}</Text>
          </View>

          <View style={styles.list}>
            {ITEMS.map((it) => (
              <TouchableOpacity
                key={it.label}
                style={styles.item}
                onPress={() => { onClose(); navigation.navigate(...it.go); }}
              >
                <Text style={styles.itemText}>{it.label}</Text>
                <Ionicons name={it.icon} size={22} color={colors.primary} />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.logout} onPress={() => { onClose(); onLogout(); }}>
            <Text style={styles.logoutText}>تسجيل الخروج</Text>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.4)' },
  panel: { width: 290, backgroundColor: '#fff' },
  head: { backgroundColor: colors.primaryDark, padding: 24, paddingTop: 60, alignItems: 'flex-end' },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: colors.primary, fontSize: 26, fontWeight: 'bold' },
  name: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginTop: 10 },
  role: { color: '#B7DDE4', marginTop: 2 },
  list: { padding: 12, flex: 1 },
  item: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12 },
  itemText: { fontSize: 16, color: colors.text },
  logout: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, margin: 16,
    borderWidth: 1, borderColor: colors.danger, borderRadius: 12, padding: 12,
  },
  logoutText: { color: colors.danger, fontWeight: 'bold' },
});