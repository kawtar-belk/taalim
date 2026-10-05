import AsyncStorage from '@react-native-async-storage/async-storage';

export async function saveSession(token, user) {
  await AsyncStorage.setItem('token', token);
  await AsyncStorage.setItem('user', JSON.stringify(user));
}

export async function getSession() {
  const token = await AsyncStorage.getItem('token');
  const user = await AsyncStorage.getItem('user');
  return { token, user: user ? JSON.parse(user) : null };
}

export async function clearSession() {
  await AsyncStorage.multiRemove(['token', 'user']);
}