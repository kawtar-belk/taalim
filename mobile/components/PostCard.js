import { View, Text, TouchableOpacity, Image, Linking, Share, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from './Avatar';
import { colors, card } from '../theme';

const isImage = (u) => u && /\.(jpg|jpeg|png|webp)$/i.test(u);

export default function PostCard({ post, onLike, onComment }) {
  const onShare = () => {
    Share.share({
      message: `https://korapes.com/p/${post.id}`,
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Avatar name={post.author_name} uri={post.author_avatar} size={40} />
        <View style={{ flex: 1, marginHorizontal: 10 }}>
          <Text style={styles.author}>{post.author_name}</Text>
          <Text style={styles.time}>{new Date(post.created_at).toLocaleDateString('fr-FR')}</Text>
        </View>
      </View>

      {post.title ? <Text style={styles.title}>{post.title}</Text> : null}
      <Text style={styles.text}>{post.content}</Text>

      {isImage(post.attachment_url) ? (
        <Image source={{ uri: post.attachment_url }} style={styles.image} resizeMode="cover" />
      ) : post.attachment_url ? (
        <TouchableOpacity style={styles.file} onPress={() => Linking.openURL(post.attachment_url)}>
          <Ionicons name="download-outline" size={18} color={colors.primary} />
          <Text style={styles.fileText}>تحميل الملف (PDF)</Text>
          <Ionicons name="document-text" size={22} color="#DC2626" />
        </TouchableOpacity>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity style={styles.action} onPress={onComment}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.muted} />
          <Text style={styles.count}>{post.comments_count}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.action} onPress={onLike}>
          <Ionicons name={post.liked ? 'heart' : 'heart-outline'} size={22} color={post.liked ? colors.danger : colors.muted} />
          <Text style={styles.count}>{post.likes_count}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.action} onPress={onShare}>
          <Ionicons name="share-social-outline" size={20} color={colors.muted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...card, padding: 14, marginTop: 12 },
  header: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 8 },
  author: { fontWeight: 'bold', textAlign: 'right', color: colors.text },
  time: { color: '#9CA3AF', fontSize: 12, textAlign: 'right' },
  title: { fontWeight: 'bold', textAlign: 'right', fontSize: 15, marginBottom: 4 },
  text: { color: '#374151', textAlign: 'right', lineHeight: 22 },
  image: { width: '100%', height: 180, borderRadius: 12, marginTop: 10, backgroundColor: colors.surface },
  file: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 10,
    backgroundColor: colors.surface, borderRadius: 12, padding: 12,
  },
  fileText: { flex: 1, textAlign: 'right', fontWeight: '600', color: colors.text },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 20, marginTop: 12 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  count: { color: colors.muted },
});