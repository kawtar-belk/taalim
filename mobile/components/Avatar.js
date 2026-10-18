import { useState } from 'react';
import { View, Text, Image } from 'react-native';
import { colors } from '../theme';

// Photo si l'utilisateur en a une, sinon un cercle avec la première lettre du nom
export default function Avatar({ name = '?', uri, size = 44 }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, borderRadius: size / 2 };

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={[style, { backgroundColor: colors.primarySoft }]}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <View style={[style, { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' }]}>
      <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: size * 0.4 }}>
        {(name || '?').charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}