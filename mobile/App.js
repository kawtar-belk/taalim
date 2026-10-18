import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getSession } from './auth';
import MainTabs from './MainTabs';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import SubjectsScreen from './screens/SubjectsScreen';
import LessonsScreen from './screens/LessonsScreen';
import LessonDetailScreen from './screens/LessonDetailScreen';
import AddLessonScreen from './screens/AddLessonScreen';
import NewPostScreen from './screens/NewPostScreen';
import CommentsScreen from './screens/CommentsScreen';
import GroupsScreen from './screens/GroupsScreen';
import ChatScreen from './screens/ChatScreen';
import AIChatScreen from './screens/AIChatScreen';
import GradesScreen from './screens/GradesScreen';
import ExercisesScreen from './screens/ExercisesScreen';
import AddExerciseScreen from './screens/AddExerciseScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import TeacherProfileScreen from './screens/TeacherProfileScreen';

const Stack = createNativeStackNavigator();

const linking = {
  prefixes: ['https://app.korapes.com'],
  config: {
    screens: {
      Post: 'post/:postId',
      Login: 'login',
      Register: 'register',
      Main: {
        screens: {
          Home: '',
          Posts: 'posts',
          Levels: 'levels',
          Teachers: 'teachers',
          Profile: 'profile',
        },
      },
    },
  },
};

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  // Si un token existe déjà, on va directement à l'accueil
  useEffect(() => {
    getSession()
      .then(() => setInitialRoute('Main'))
      .catch(() => setInitialRoute('Main'));
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#0F6B7A" />
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Subjects" component={SubjectsScreen} />
        <Stack.Screen name="Lessons" component={LessonsScreen} />
        <Stack.Screen name="LessonDetail" component={LessonDetailScreen} />
        <Stack.Screen name="AddLesson" component={AddLessonScreen} />
        <Stack.Screen name="NewPost" component={NewPostScreen} />
        <Stack.Screen name="Comments" component={CommentsScreen} />
        <Stack.Screen name="Groups" component={GroupsScreen} />
        <Stack.Screen name="Grades" component={GradesScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="AIChat" component={AIChatScreen} />
        <Stack.Screen name="Exercises" component={ExercisesScreen} />
        <Stack.Screen name="AddExercise" component={AddExerciseScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="TeacherProfile" component={TeacherProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}