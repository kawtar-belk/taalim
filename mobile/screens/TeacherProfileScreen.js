import { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import { getSession } from '../auth';
import Avatar from '../components/Avatar';
import { colors, card } from '../theme';

export default function TeacherProfileScreen({ route, navigation }) {
  const { teacherId } = route.params || {};
  const [t, setT] = useState(null);

  async function load() {
    const { token } = await getSession();
    try {
      const res = await fetch(`${API_URL}/teachers/${teacherId}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setT(await res.json());
    } catch (e) {}
  }

  useFocusEffect(useCallback(() => { if (teacherId) load(); }, [teacherId]));

  async function toggleFollow() {
    const { token } = await getSession();
    const res = await fetch(`${API_URL}/teachers/${teacherId}/follow`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) setT({ ...t, following: data.following, followers_count: data.followers_count });
  }

  async function rate(n) {
    const { token } = await getSession();
    const res = await fetch(`${API_URL}/teachers/${teacherId}/rate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ rating: n }),
    });
    const data = await res.json();
    if (res.ok) setT({ ...t, ...data });
  }

  if (!t) return <View style={styles.container}><Text style={styles.loading}>...</Text></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingTop: 50, paddingBottom: 40 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>

      <View style={{ alignItems: 'center' }}>
        <Avatar name={t.full_name} uri={t.avatar_url} size={100} />
        <View style={styles.nameRow}>
          <Ionicons name="checkmark-circle" size={18} color="#2563EB" />
          <Text style={styles.name}>{t.full_name}</Text>
        </View>
        {t.specialty ? <Text style={styles.specialty}>{t.specialty}</Text> : null}
        {t.bio ? <Text style={styles.bio}>{t.bio}</Text> : null}
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{t.lessons.length}</Text>
          <Text style={styles.statLabel}>دروس</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{t.followers_count}</Text>
          <Text style={styles.statLabel}>متابع</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{t.rating ? t.rating.toFixed(1) : '—'}</Text>
          <Text style={styles.statLabel}>{t.ratings_count} تقييم</Text>
        </View>
      </View>

      <TouchableOpacity style={[styles.followBtn, t.following && styles.followBtnOn]} onPress={toggleFollow}>
        <Text style={t.following ? styles.followTextOn : styles.followText}>{t.following ? 'متابَع' : 'متابعة'}</Text>
      </TouchableOpacity>

      <Text style={styles.section}>قيّمي الأستاذ</Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableOpacity key={n} onPress={() => rate(n)}>
            <Ionicons name={t.my_rating >= n ? 'star' : 'star-outline'} size={32} color={colors.star} />
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.section}>دروس الأستاذ</Text>
      {t.lessons.length === 0 ? (
        <Text style={styles.empty}>لا توجد دروس بعد</Text>
      ) : (
        t.lessons.map((l) => (
          <TouchableOpacity
            key={l.id}
            style={styles.lesson}
            onPress={() => navigation.navigate('LessonDetail', { lessonId: l.id })}
          >
            <Ionicons name="chevron-back" size={18} color={colors.muted} />
            <View style={{ flex: 1, marginHorizontal: 10 }}>
              <Text style={styles.lessonTitle}>{l.title}</Text>
              <Text style={styles.lessonMeta}>
                {l.subject_name}{l.video_url ? ' • 🎬 فيديو' : ''}{l.pdf_url ? ' • 📄 PDF' : ''}
              </Text>
            </View>
            <View style={styles.play}>
              <Ionicons name="play" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loading: { textAlign: 'center', marginTop: 120, color: colors.muted },
  back: { fontSize: 16, color: colors.primary, marginBottom: 8 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  name: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  specialty: { color: colors.primary, marginTop: 4, fontWeight: '600' },
  bio: { color: colors.muted, marginTop: 6, textAlign: 'center' },
  stats: { ...card, flexDirection: 'row-reverse', justifyContent: 'space-around', padding: 16, marginTop: 20 },
  stat: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: 'bold', color: colors.primary },
  statLabel: { color: colors.muted, fontSize: 12, marginTop: 2 },
  followBtn: { borderWidth: 1, borderColor: colors.primary, borderRadius: 14, padding: 13, alignItems: 'center', marginTop: 14 },
  followBtnOn: { backgroundColor: colors.primary },
  followText: { color: colors.primary, fontWeight: 'bold' },
  followTextOn: { color: '#fff', fontWeight: 'bold' },
  section: { fontSize: 17, fontWeight: 'bold', textAlign: 'right', marginTop: 24, marginBottom: 10, color: colors.text },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 10 },
  lesson: { ...card, flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 10 },
  lessonTitle: { fontWeight: '600', textAlign: 'right', fontSize: 15 },
  lessonMeta: { color: colors.muted, fontSize: 12, textAlign: 'right', marginTop: 2 },
  play: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
});