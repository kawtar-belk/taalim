import { useState } from 'react';
import { Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { API_URL } from '../config';
import { getSession } from '../auth';

export default function AddExerciseScreen({ route, navigation }) {
  const { subjectId, subjectName } = route.params || {};
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correct, setCorrect] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState(null);

  async function save() {
    setError(null);
    const opts = options.map((o) => o.trim());
    if (!question.trim() || opts.some((o) => !o)) {
      setError('Remplis la question et les 4 choix');
      return;
    }
    const { token } = await getSession();
    try {
      const res = await fetch(`${API_URL}/exercises`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          subject_id: subjectId, question: question.trim(), options: opts,
          correct_index: correct, explanation: explanation.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur');
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingTop: 50 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>
      <Text style={styles.title}>تمرين جديد: {subjectName}</Text>

      <TextInput style={[styles.input, { height: 80 }]} placeholder="Question" multiline value={question} onChangeText={setQuestion} />
      {options.map((o, i) => (
        <TouchableOpacity key={i} activeOpacity={1} style={[styles.optRow, correct === i && styles.optRowOk]}>
          <TouchableOpacity onPress={() => setCorrect(i)} style={[styles.radio, correct === i && styles.radioOn]} />
          <TextInput
            style={styles.optInput}
            placeholder={`Choix ${i + 1}`}
            value={o}
            onChangeText={(t) => setOptions(options.map((x, j) => (j === i ? t : x)))}
          />
        </TouchableOpacity>
      ))}
      <Text style={styles.hint}>اضغطي على الدائرة لتحديد الجواب الصحيح</Text>
      <TextInput style={[styles.input, { height: 70 }]} placeholder="Explication (optionnel)" multiline value={explanation} onChangeText={setExplanation} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={save}>
        <Text style={styles.buttonText}>حفظ</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  back: { fontSize: 16, color: '#0F6B7A', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginTop: 12, borderWidth: 1, borderColor: '#E5E7EB', textAlignVertical: 'top' },
  optRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', marginTop: 10, paddingHorizontal: 12 },
  optRowOk: { borderColor: '#16A34A', backgroundColor: '#F0FDF4' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#9CA3AF', marginRight: 10 },
  radioOn: { borderColor: '#16A34A', backgroundColor: '#16A34A' },
  optInput: { flex: 1, paddingVertical: 12 },
  hint: { color: '#6B7280', textAlign: 'right', marginTop: 6, fontSize: 12 },
  error: { color: 'red', textAlign: 'center', marginTop: 12 },
  button: { backgroundColor: '#0F6B7A', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 20, marginBottom: 40 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});