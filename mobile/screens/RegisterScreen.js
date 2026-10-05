import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { API_URL } from '../config';

export default function RegisterScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleRegister() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim(), email: email.trim().toLowerCase(), password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Erreur');
      } else {
        navigation.replace('Login');
      }
    } catch (e) {
      setError('Impossible de contacter le serveur');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>إنشاء حساب</Text>

      <TextInput style={styles.input} placeholder="Nom complet" value={fullName} onChangeText={setFullName} />
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Mot de passe (8 caractères min.)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <View style={styles.roles}>
        <TouchableOpacity
          style={[styles.role, role === 'teacher' && styles.roleActive]}
          onPress={() => setRole('teacher')}
        >
          <Text style={role === 'teacher' ? styles.roleTextActive : styles.roleText}>أستاذ</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.role, role === 'student' && styles.roleActive]}
          onPress={() => setRole('student')}
        >
          <Text style={role === 'student' ? styles.roleTextActive : styles.roleText}>تلميذ</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>تسجيل</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>← رجوع</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 24, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 24, color: '#0F4C5C' },
  input: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  roles: { flexDirection: 'row-reverse', gap: 10, marginBottom: 12 },
  role: {
    flex: 1, padding: 12, borderRadius: 12, alignItems: 'center',
    borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#fff',
  },
  roleActive: { backgroundColor: '#0F6B7A', borderColor: '#0F6B7A' },
  roleText: { color: '#374151' },
  roleTextActive: { color: '#fff', fontWeight: 'bold' },
  error: { color: 'red', textAlign: 'center', marginBottom: 10 },
  button: { backgroundColor: '#0F6B7A', borderRadius: 12, padding: 15, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { color: '#0F6B7A', textAlign: 'center', marginTop: 18 },
});