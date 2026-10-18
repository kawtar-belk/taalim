import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { colors } from '../theme';

const ROLES = [
  { key: 'student', label: 'تلميذ' },
  { key: 'teacher', label: 'أستاذ' },
];

export default function RegisterScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  async function handleRegister() {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Erreur lors de la création du compte');
      } else {
        setSuccess('تم إنشاء الحساب بنجاح');
        setTimeout(() => navigation.replace('Login'), 900);
      }
    } catch (e) {
      setError('Impossible de contacter le serveur');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity style={styles.back} onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Login'))}>
        <Ionicons name="arrow-back" size={18} color={colors.primary} />
        <Text style={styles.backText}>رجوع</Text>
      </TouchableOpacity>

      <View style={styles.hero}>
        <View style={styles.capCircle}>
          <Ionicons name="school" size={36} color={colors.primary} />
        </View>
        <Text style={styles.heroTitle}>إنشاء حساب</Text>
        <Text style={styles.heroSub}>انضم إلى منصة تعليم</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.inputRow}>
          <Ionicons name="person-outline" size={18} color={colors.muted} />
          <TextInput
            style={styles.input}
            placeholder="Nom complet"
            placeholderTextColor={colors.muted}
            value={fullName}
            onChangeText={setFullName}
          />
        </View>

        <View style={styles.inputRow}>
          <Ionicons name="mail-outline" size={18} color={colors.muted} />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputRow}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
          <TextInput
            style={styles.input}
            placeholder="Mot de passe (8 caractères min.)"
            placeholderTextColor={colors.muted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <Text style={styles.label}>أنا</Text>
        <View style={styles.roleRow}>
          {ROLES.map((r) => {
            const active = role === r.key;
            return (
              <TouchableOpacity
                key={r.key}
                style={[styles.roleBtn, active && styles.roleBtnActive]}
                onPress={() => setRole(r.key)}
              >
                <Text style={[styles.roleText, active && styles.roleTextActive]}>{r.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {success ? <Text style={styles.success}>{success}</Text> : null}

        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>تسجيل</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryDark },
  content: { flexGrow: 1 },

  back: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingTop: 56,
    paddingHorizontal: 24,
  },
  backText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  hero: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 24 },
  capCircle: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center', marginBottom: 14,
  },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  heroSub: { color: '#B7DDE4', fontSize: 14, marginTop: 4 },

  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    minHeight: 500,
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 12,
  },
  input: { flex: 1, fontSize: 15, color: colors.text, height: '100%' },

  label: { textAlign: 'right', color: colors.text, fontWeight: '600', marginTop: 4, marginBottom: 8 },
  roleRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 16 },
  roleBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  roleBtnActive: { backgroundColor: colors.primary },
  roleText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  roleTextActive: { color: '#fff' },

  error: { color: colors.danger, textAlign: 'center', marginBottom: 10 },
  success: { color: '#10B981', textAlign: 'center', marginBottom: 10, fontWeight: '600' },

  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});