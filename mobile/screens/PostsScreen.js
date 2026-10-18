import { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../config';
import { getSession } from '../auth';
import PostCard from '../components/PostCard';
import { requireLogin } from '../utils/requireLogin';
import { colors } from '../theme';

export default function PostScreen({ route, navigation }) {
  const { postId } = route.params || {};
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        try {
          const session = await getSession();
          const token = session?.token;
          const res = await fetch(`${API_URL}/posts/${postId}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          if (!active) return;
          if (res.ok) {
            setPost(await res.json());
            setNotFound(false);
          } else {
            setNotFound(true);
          }
        } catch (e) {
          if (active) setNotFound(true);
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => { active = false; };
    }, [postId])
  );

  function toggleLike() {
    requireLogin(navigation, async (token) => {
      try {
        const res = await fetch(`${API_URL}/posts/${postId}/like`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
          setPost((prev) => (prev ? { ...prev, liked: data.liked, likes_count: data.likes_count } : prev));
        }
      } catch (e) {}
    });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity
        onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Main'))}
      >
        <Text style={styles.back}>← رجوع</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 80 }} color={colors.primary} />
      ) : notFound || !post ? (
        <Text style={styles.empty}>المنشور غير موجود</Text>
      ) : (
        <PostCard
          post={post}
          onLike={toggleLike}
          onComment={() => requireLogin(navigation, () => navigation.navigate('Comments', { postId }))}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingTop: 50 },
  back: { color: colors.primary, fontSize: 16, marginBottom: 8, textAlign: 'right' },
  empty: { textAlign: 'center', marginTop: 80, color: colors.muted },
});