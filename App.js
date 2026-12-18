import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { SocialProvider } from './src/context/SocialContext';
import { NotificationsProvider } from './src/context/NotificationsContext';
import LoginScreen from './src/screens/LoginScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import OnboardingIntegrationsScreen from './src/screens/OnboardingIntegrationsScreen';
import FeedScreen from './src/screens/FeedScreen';
import TrainScreen from './src/screens/TrainScreen';
import TimerScreen from './src/screens/TimerScreen';
import WorkoutSessionScreen from './src/screens/WorkoutSessionScreen';
import GroupScreen from './src/screens/GroupScreen';
import GymScreen from './src/screens/GymScreen';
import YouScreen from './src/screens/YouScreen';
import PublicProfileScreen from './src/screens/PublicProfileScreen';
import CommentsScreen from './src/screens/CommentsScreen';
import CreatePostScreen from './src/screens/CreatePostScreen';
import CreateStoryScreen from './src/screens/CreateStoryScreen';
import StoryViewerScreen from './src/screens/StoryViewerScreen';
import ChallengesScreen from './src/screens/ChallengesScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import IntegrationsScreen from './src/screens/IntegrationsScreen';
import { colors, ErrorText, Loading, Screen } from './src/components/ui';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();
const screenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '700' },
  contentStyle: { backgroundColor: colors.background },
};

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarIcon: ({ focused }) => {
          const icon = { Accueil: '🏠', Gym: '📍', Entraînement: '🏋️', Groupe: '👥', Vous: '👤' }[route.name];
          return <Text style={{ color: focused ? colors.accent : colors.muted, fontSize: 17 }}>{icon}</Text>;
        },
      })}
    >
      <Tabs.Screen name="Accueil" component={FeedScreen} />
      <Tabs.Screen name="Gym" component={GymScreen} />
      <Tabs.Screen name="Entraînement" component={TrainScreen} />
      <Tabs.Screen name="Groupe" component={GroupScreen} />
      <Tabs.Screen name="Vous" component={YouScreen} />
    </Tabs.Navigator>
  );
}

function AuthenticatedStack() {
  const { profile } = useAuth();
  return (
    <Stack.Navigator
      initialRouteName={profile?.objectif ? 'MainTabs' : 'Onboarding'}
      screenOptions={screenOptions}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
      <Stack.Screen name="OnboardingIntegrations" component={OnboardingIntegrationsScreen} options={{ title: 'Intégrations' }} />
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="Timer" component={TimerScreen} options={{ title: 'Minuteur' }} />
      <Stack.Screen name="WorkoutSession" component={WorkoutSessionScreen} options={{ title: 'Séance' }} />
      <Stack.Screen name="PublicProfile" component={PublicProfileScreen} options={{ title: 'Profil' }} />
      <Stack.Screen name="Comments" component={CommentsScreen} options={{ title: 'Commentaires' }} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} options={{ title: 'Nouvelle publication', presentation: 'modal' }} />
      <Stack.Screen name="CreateStory" component={CreateStoryScreen} options={{ title: 'Nouvelle story', presentation: 'modal' }} />
      <Stack.Screen name="StoryViewer" component={StoryViewerScreen} options={{ headerShown: false, presentation: 'fullScreenModal' }} />
      <Stack.Screen name="Challenges" component={ChallengesScreen} options={{ title: 'Défis' }} />
      <Stack.Screen name="Leaderboard" component={LeaderboardScreen} options={{ title: 'Classement' }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
      <Stack.Screen name="Integrations" component={IntegrationsScreen} options={{ title: 'Intégrations' }} />
    </Stack.Navigator>
  );
}

function RootNavigator() {
  const { loading, error, session } = useAuth();
  if (loading) return <Loading />;
  if (error && !session) {
    return <Screen><ErrorText>{error}</ErrorText></Screen>;
  }
  return (
    <NavigationContainer>
      {session
        ? <AuthenticatedStack />
        : <Stack.Navigator screenOptions={screenOptions}><Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} /></Stack.Navigator>}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocialProvider>
        <NotificationsProvider>
          <RootNavigator />
        </NotificationsProvider>
      </SocialProvider>
    </AuthProvider>
  );
}
