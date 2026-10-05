import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from './screens/HomeScreen';
import LevelsScreen from './screens/LevelsScreen';
import TeachersScreen from './screens/TeachersScreen';
import ProfileScreen from './screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const icons = {
  Home: 'home-outline',
  Levels: 'book-outline',
  Teachers: 'people-outline',
  Profile: 'person-outline',
};

const labels = {
  Home: 'الرئيسية',
  Levels: 'الدروس',
  Teachers: 'الأساتذة',
  Profile: 'الملف الشخصي',
};

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#0F6B7A',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabel: labels[route.name],
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Levels" component={LevelsScreen} />
      <Tab.Screen name="Teachers" component={TeachersScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}