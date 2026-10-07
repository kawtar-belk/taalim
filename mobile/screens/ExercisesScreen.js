import { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../config';
import { getSession } from '../auth';

export default function ExercisesScreen({ route, navigation }) {
  const { subjectId, subjectName } = route.params || {};
  const [items, setItems] = useState([]);
  const [role, setRole] = useState(null);

  async function load() {
    const { token, user } = await getSession();
    setRole(user ? user.role : null);
    try {
      const res = await fetch(`${API_URL}/exercises?subject_id=${subjectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setItems(await res.json());
    } catch (e) {}
  }

  useFocusEffect(useCallback(() => { if (subjectId) load(); }, [subjectId]));

  async function answer(ex, idx) {
    if (ex.chosen_index !== null && ex.chosen_index !== undefined) return;
    const { token } = await getSession();
    try {
      const res = await fetch(`${API_URL}/exercises/${ex.id}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ chosen_index: idx }),
      });
      const data = await res.json();
      if (!res.ok) return;
      setItems(items.map((x) => x.id === ex.id
        ? { ...x, chosen_index: idx, is_correct: data.is_correct, correct_index: data.correct_index, explanation: data.explanation }
        : x));
    } catch (e) {}
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>تمارين {subjectName}</Text>

      {role === 'teacher' ? (
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddExercise', { subjectId, subjectName })}
        >
          <Text style={styles.addBtnText}>+ إضافة تمرين</Text>
        </TouchableOpacity>
      ) : null}

      <FlatList
        data={items}
        keyExtractor={(e) => String(e.id)}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد تمارين بعد</Text>}
        renderItem={({ item, index }) => {
          const answered = item.chosen_index !== null && item.chosen_index !== undefined;
          return (
            <View style={styles.card}>
              <Text style={styles.q}>{index + 1}. {item.question}</Text>
              {item.options.map((opt, i) => {
                let style = styles.opt;
                if (answered && i === item.correct_index) style = [styles.opt, styles.optOk];
                else if (answered && i === item.chosen_index) style = [styles.opt, styles.optBad];
                return (
                  <TouchableOpacity key={i} style={style} onPress={() => answer(item, i)} disabled={answered || role === 'teacher'}>
                    <Text style={styles.optText}>{opt}</Text>
                  </TouchableOpacity>
                );
              })}
              {answered ? (
                <View>
                  <Text style={item.is_correct ? styles.good : styles.bad}>
                    {item.is_correct ? '✓ إجابة صحيحة' : '✗ إجابة خاطئة'}
                  </Text>
                  {item.explanation ? <Text style={styles.expl}>{item.explanation}</Text> : null}
                </View>
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 50 },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
  addBtn: { backgroundColor: '#0F6B7A', borderRadius: 12, padding: 12, alignItems: 'center', marginBottom: 12 },
  addBtnText: { color: '#fff', fontWeight: 'bold' },
  empty: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  q: { fontWeight: 'bold', textAlign: 'right', marginBottom: 10, fontSize: 15 },
  opt: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, padding: 12, marginBottom: 8 },
  optOk: { backgroundColor: '#DCFCE7', borderColor: '#16A34A' },
  optBad: { backgroundColor: '#FEE2E2', borderColor: '#DC2626' },
  optText: { textAlign: 'right' },
  good: { color: '#16A34A', fontWeight: 'bold', textAlign: 'right', marginTop: 4 },
  bad: { color: '#DC2626', fontWeight: 'bold', textAlign: 'right', marginTop: 4 },
  expl: { color: '#4B5563', textAlign: 'right', marginTop: 6, lineHeight: 20 },
});