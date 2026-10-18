import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Platform, StyleSheet,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { API_URL } from '../config';
import { getSession, saveSession } from '../auth';
import Avatar from '../components/Avatar';
import { colors } from '../theme';

export default function EditProfileScreen({ navigation }) {
  const [role, setRole] = useState(null);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [studyLevel, setStudyLevel] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [grades, setGrades] = useState([]);
  const [email, setEmail] = useState('');
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      const { token, user } = await getSession();
      if (user) {
        setRole(user.role); setName(user.full_name || ''); setEmail(user.email || '');
        setAvatar(user.avatar_url || null);
      }
      try {
        const res = await fetch(`${API_URL}/me`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const u = await res.json();
          setRole(u.role); setName(u.full_name || ''); setBio(u.bio || ''); setEmail(u.email || '');
          setSpecialty(u.specialty || ''); setStudyLevel(u.study_level || ''); setAvatar(u.avatar_url);
        }
        const g = await fetch(`${API_URL}/grades`);
        if (g.ok) setGrades(await g.json());
      } catch (e) {}
    })();
  }, []);

  function flash(m) { setError(null); setMsg(m); }
  function fail(m) { setMsg(null); setError(m); }

  async function api(path, method, body) {
    const { token } = await getSession();
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Erreur');
    return data;
  }

  async function refreshSession(u) {
    const s = await getSession();
    await saveSession(s.token, { ...s.user, ...u });
  }

  async function pickPhoto() {
    const picked = await DocumentPicker.getDocumentAsync({ type: 'image/*', copyToCacheDirectory: true });
    if (picked.canceled) return;
    const file = picked.assets[0];
    setBusy(true);
    try {
      const { token } = await getSession();
      const form = new FormData();
      if (Platform.OS === 'web') form.append('file', file.file);
      else form.append('file', { uri: file.uri, name: file.name, type: file.mimeType });
      const res = await fetch(`${API_URL}/upload`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur');
      setAvatar(data.url);
    } catch (e) { fail(e.message); }
    setBusy(false);
  }

  async function saveProfile() {
    setBusy(true);
    try {
      const u = await api('/me', 'PUT', {
        full_name: name, bio, avatar_url: avatar, specialty, study_level: studyLevel,
      });
      await refreshSession(u);
      flash('✓ تم حفظ المعلومات');
    } catch (e) { fail(e.message); }
    setBusy(false);
  }

  async function saveEmail() {
    setBusy(true);
    try {
      const u = await api('/me/email', 'PUT', { email, current_password: curPwd });
      await refreshSession(u);
      setCurPwd('');
      flash('✓ تم تغيير البريد');
    } catch (e) { fail(e.message); }
    setBusy(false);
  }

  async function savePassword() {
    setBusy(true);
    try {
      await api('/me/password', 'PUT', { current_password: curPwd, new_password: newPwd });
      setCurPwd(''); setNewPwd('');
      flash('✓ تم تغيير كلمة السر');
    } catch (e) { fail(e.message); }
    setBusy(false);
  }

  const gradeNames = [...new Set(grades.map((g) => g.name))];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingTop: 50, paddingBottom: 60 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>تعديل الملف الشخصي</Text>

      <View style={{ alignItems: 'center' }}>
        <Avatar name={name || '?'} uri={avatar} size={104} />
        <TouchableOpacity onPress={pickPhoto}>
          <Text style={styles.link}>{busy ? '...' : '📷 رفع صورة'}</Text>
        </TouchableOpacity>
        {avatar ? (
          <TouchableOpacity onPress={() => setAvatar('')}>
            <Text style={styles.remove}>حذف الصورة</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.section}>المعلومات</Text>
      <TextInput style={styles.input} placeholder="Nom complet" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Bio (optionnel)" value={bio} onChangeText={setBio} maxLength={200} />

      {role === 'teacher' ? (
        <>
          <Text style={styles.label}>المادة التي تدرّسها</Text>
          <TextInput
            style={styles.input}
            placeholder="مثال: الرياضيات - الباكالوريا"
            value={specialty}
            onChangeText={setSpecialty}
          />
        </>
      ) : (
        <>
          <Text style={styles.label}>المستوى الدراسي</Text>
          <View style={styles.chips}>
            {gradeNames.map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, studyLevel === g && styles.chipOn]}
                onPress={() => setStudyLevel(g)}
              >
                <Text style={studyLevel === g ? styles.chipTextOn : styles.chipText}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <TouchableOpacity style={styles.button} onPress={saveProfile} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>حفظ المعلومات</Text>}
      </TouchableOpacity>

      <Text style={styles.section}>الحساب والأمان</Text>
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
        placeholder="Mot de passe actuel"
        secureTextEntry
        value={curPwd}
        onChangeText={setCurPwd}
      />
      <TouchableOpacity style={styles.buttonLight} onPress={saveEmail} disabled={busy}>
        <Text style={styles.buttonLightText}>تغيير البريد الإلكتروني</Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="Nouveau mot de passe (8 caractères min.)"
        secureTextEntry
        value={newPwd}
        onChangeText={setNewPwd}
      />
      <TouchableOpacity style={styles.buttonLight} onPress={savePassword} disabled={busy}>
        <Text style={styles.buttonLightText}>تغيير كلمة السر</Text>
      </TouchableOpacity>

      {msg ? <Text style={styles.ok}>{msg}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  back: { fontSize: 16, color: colors.primary, marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  link: { color: colors.primary, marginTop: 10, fontWeight: 'bold' },
  remove: { color: colors.danger, marginTop: 8 },
  label: { fontWeight: 'bold', textAlign: 'right', marginTop: 18, marginBottom: 8, color: colors.text },
  section: { fontSize: 17, fontWeight: 'bold', textAlign: 'right', marginTop: 28, color: colors.primary },
  input: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginTop: 12 },
  chips: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.primary },
  chipText: { color: colors.muted },
  chipTextOn: { color: '#fff', fontWeight: 'bold' },
  button: { backgroundColor: colors.primary, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  buttonLight: { borderWidth: 1, borderColor: colors.primary, borderRadius: 12, padding: 13, alignItems: 'center', marginTop: 10 },
  buttonLightText: { color: colors.primary, fontWeight: 'bold' },
  ok: { color: '#16A34A', textAlign: 'center', marginTop: 16, fontWeight: 'bold' },
  error: { color: 'red', textAlign: 'center', marginTop: 16 },
});