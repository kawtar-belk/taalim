import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { Share } from 'react-native';
// Retour vers l'accueil (ou l'écran précédent s'il existe)
export default function BackHeader({ navigation }) {
  function goBack() {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate('Main', { screen: 'Home' });
  }
  return (
    <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'Home' })} style={styles.btn}>
      <Text style={styles.text}>← رجوع</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { alignSelf: 'flex-end', paddingVertical: 6, marginBottom: 4 },
  text: { fontSize: 16, color: colors.primary },
});