# Taalim (تعليم)

Plateforme éducative mobile et web destinée aux élèves et aux enseignants marocains : cours (vidéo et PDF), exercices, publications, groupes de discussion en temps réel et assistant IA.

## Fonctionnalités

- **Deux rôles** : enseignant et élève, avec des droits différents
- **Cours** organisés par cycle (Primaire, Collège, Lycée, Université), année et matière
- **Vidéos et PDF** : liens externes (YouTube) ou fichiers uploadés
- **Exercices QCM** avec correction et explication
- **Suivi de progression** (cours terminés, exercices répondus)
- **Publications** avec likes, commentaires et pièces jointes
- **Enseignants** : profil public, abonnement, notation (1 à 5 étoiles)
- **Groupes et chat en temps réel** (Socket.IO), invitation par code
- **Assistant IA** pédagogique (Google Gemini)
- **Profil** : photo, bio, matière enseignée / niveau d'étude, changement d'email et de mot de passe
- Interface en **arabe (RTL)**

## Stack technique

| Couche | Technologies |
|---|---|
| Mobile / Web | React Native, Expo, React Navigation |
| Backend | Node.js, Express, Socket.IO |
| Base de données | PostgreSQL (Supabase) |
| Authentification | JWT, bcrypt |
| Fichiers | Multer (stockage local, Cloudflare R2 prévu) |
| IA | Google Gemini API |
| Hébergement | VPS (CloudPanel, Nginx), Cloudflare (DNS, HTTPS) |

## Structure du projet
Projet/
├── backend/
│ ├── index.js # Serveur Express + Socket.IO
│ ├── db.js # Connexion PostgreSQL
│ ├── setup*.js # Scripts de création des tables
│ ├── middleware/ # Authentification JWT, rôles
│ └── routes/ # auth, lessons, posts, teachers, groups, ...
└── mobile/
├── App.js # Navigation
├── config.js # URL de l'API
├── screens/ # Écrans
├── components/ # Composants réutilisables
└── theme.js

## Installation

### Prérequis

- Node.js 20 ou plus
- Une base PostgreSQL (locale ou Supabase)
- Expo Go (pour tester sur téléphone)

### 1. Backend

```bash
cd backend
npm install
```

Créer un fichier `.env` dans `backend/` :

```env
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/dbname
DB_SSL=true
JWT_SECRET=une_longue_phrase_aleatoire
PUBLIC_URL=https://votre-domaine.com
GEMINI_API_KEY=votre_cle
GEMINI_MODEL=nom_du_modele
```

Créer les tables, dans l'ordre :

```bash
node setup.js
node setup2.js
node setup3.js
node setup4.js
node setup5.js
node setup6.js
node setup7.js
node setup8.js
node setup9.js
node setup10.js
```

Lancer le serveur :

```bash
node index.js
```

### 2. Application mobile / web

```bash
cd mobile
npm install --legacy-peer-deps
```

Modifier `mobile/config.js` :

```js
export const API_URL = 'https://votre-domaine.com/api';
export const SOCKET_URL = 'https://votre-domaine.com';
```

Lancer :

```bash
npm start
```

Appuyer sur `w` pour la version web, ou scanner le QR code avec Expo Go.

## Déploiement

- **Backend** : site Node.js sur CloudPanel, géré avec `pm2`, HTTPS via Let's Encrypt
- **Web** : `npx expo export --platform web`, puis envoi du dossier `dist` sur un site statique
- **Android** : build APK avec EAS Build

## Sécurité

- Ne jamais versionner le fichier `.env`
- Mots de passe hachés avec bcrypt
- Routes protégées par JWT et contrôle de rôle
- Types de fichiers uploadés limités (mp4, webm, mov, pdf, jpg, png, webp)

## Feuille de route

- [ ] Stockage des fichiers sur Cloudflare R2
- [ ] Portefeuille (solde interne)
- [ ] Jours consécutifs et articles (profil)
- [ ] Parcours d'apprentissage
- [ ] Build Android (APK)
- [ ] Sauvegardes automatiques

## Licence

Projet privé. Tous droits réservés.
