import { getSession } from '../auth';

// Exécute l'action si l'utilisateur est connecté, sinon envoie vers la connexion
export async function requireLogin(navigation, action) {
  const session = await getSession();
  const token = session?.token;
  if (!token) {
    navigation.navigate('Login');
    return;
  }
  await action(token);
}