// Navigation container: holds the navigation state; DefaultTheme/DarkTheme are built-in color sets to extend
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
// Creates a stack navigator (screens pushed on top of each other, native animations)
import { createNativeStackNavigator } from '@react-navigation/native-stack';
// Component that controls the phone's status bar (clock, battery) color
import { StatusBar } from 'expo-status-bar';
// Hook that loads custom fonts and tells us when they are ready
import { useFonts } from 'expo-font';
// Basic layout container used for the header buttons
import { View } from 'react-native';

// Import the four Fredoka font weights we use in the app
import {
  Fredoka_400Regular, // normal text
  Fredoka_500Medium, // slightly bolder text
  Fredoka_600SemiBold, // headings/buttons
  Fredoka_700Bold, // titles
} from '@expo-google-fonts/fredoka';

// ThemeProvider shares light/dark colors; useTheme reads them; fonts holds font-name shortcuts
import { ThemeProvider, useTheme, fonts } from './theme/ThemeContext';
// AuthProvider shares the logged-in user; useAuth reads it
import { AuthProvider, useAuth } from './context/AuthContext';
// TasksProvider shares tasks and subjects across all screens
import { TasksProvider } from './context/TasksContext';
// The sun/moon button shown in the header
import ThemeToggle from './components/ThemeToggle';

// Import every screen used in the navigator
import HomeScreen from './Screen/HomeScreen'; // welcome screen
import LogIn from './Screen/LogIn'; // login / register
import Choose from './Screen/Choose'; // main menu (dashboard)
import EnterTask from './Screen/EnterTask'; // add/edit task form
import ConfirmTask from './Screen/ConfirmTask'; // review before saving
import MyTask from './Screen/MyTask'; // list of all tasks
import SortedActivity from './Screen/SortedActivity'; // sorted/favorites view
import MenuBar from './Screen/MenuBar'; // hamburger menu button
import StatusUpdate from './Screen/StatusUpdate'; // edit task statuses
import Status from './Screen/Status'; // pending vs completed overview
import ManageSubjects from './Screen/ManageSubjects'; // add/rename/remove subjects
import TaskList from './Screen/TaskList'; // pending or completed list

// Create the stack navigator object (gives us Stack.Navigator and Stack.Screen)
const Stack = createNativeStackNavigator();

// Inner component: it must live INSIDE the providers so the hooks work
function AppNavigator() {
  const { isDark, colors } = useTheme(); // current theme mode and its color palette
  const { user, loading } = useAuth(); // logged-in user (or null) and whether auth is still loading

  // While we check if someone is already logged in, show nothing
  if (loading) {
    return null;
  }

  // Pick React Navigation's dark or light base theme
  const base = isDark ? DarkTheme : DefaultTheme;

  // Build a navigation theme using our own colors on top of the base
  const navigationTheme = {
    ...base, // keep everything from the base theme
    colors: {
      ...base.colors, // keep the base colors we don't override
      primary: colors.primary, // accent color
      background: colors.background, // screen background
      card: colors.surface, // header/card background
      text: colors.text, // default text color
      border: colors.border, // border color
    },
  };

  // Default options applied to every screen (a function so we get `navigation`)
  const screenOptions = ({ navigation }) => ({
    headerBackVisible: false, // hide the back arrow (we use the menu instead)
    headerStyle: { backgroundColor: colors.surface }, // header background
    headerTintColor: colors.text, // header text/icon color
    headerTitleStyle: {
      fontFamily: fonts.semiBold, // header title font
      fontSize: 18, // header title size
    },
    headerShadowVisible: false, // remove the line under the header
    contentStyle: { backgroundColor: colors.background }, // screen body background

    // Right side of the header: theme toggle + hamburger menu
    headerRight: () => (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <ThemeToggle />
        <MenuBar navigation={navigation} />
      </View>
    ),
  });

  // Override for screens (Home, Start) that should only show the theme toggle
  const themeOnly = {
    headerRight: () => <ThemeToggle />,
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      {/* Status bar text is light in dark mode and dark in light mode */}
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Start on Activity if logged in, otherwise on Home */}
      <Stack.Navigator
        initialRouteName={user ? 'Activity' : 'Home'}
        screenOptions={screenOptions}
      >
        {/* Welcome screen, no menu */}
        <Stack.Screen name="Home" component={HomeScreen} options={themeOnly} />

        {/* Login screen, no menu */}
        <Stack.Screen name="Start" component={LogIn} options={themeOnly} />

        {/* Main dashboard */}
        <Stack.Screen name="Activity" component={Choose} />

        {/* Task form (also used for editing) */}
        <Stack.Screen name="Enter Task" component={EnterTask} />

        {/* Confirmation before saving */}
        <Stack.Screen name="Confirm Task" component={ConfirmTask} />

        {/* All tasks */}
        <Stack.Screen name="My Tasks" component={MyTask} />

        {/* Same TaskList component, shows pending (decided by route name) */}
        <Stack.Screen name="Pending Tasks" component={TaskList} />

        {/* Same TaskList component, shows completed */}
        <Stack.Screen name="Completed Tasks" component={TaskList} />

        {/* Sort by subject/deadline/favorites */}
        <Stack.Screen name="Sorted Activity" component={SortedActivity} />

        {/* Same SortedActivity component, opens on the favorites tab */}
        <Stack.Screen name="Favorites" component={SortedActivity} />

        {/* Change task statuses */}
        <Stack.Screen name="Status Update" component={StatusUpdate} />

        {/* Status overview */}
        <Stack.Screen name="Status" component={Status} />

        {/* Manage the subject list */}
        <Stack.Screen name="Manage Subjects" component={ManageSubjects} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Root component of the whole app
export default function App() {
  // Start loading the fonts; fontsLoaded becomes true when ready
  const [fontsLoaded] = useFonts({
    Fredoka_400Regular,
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  });

  // Don't render anything until fonts are ready (avoids a flash of the wrong font)
  if (!fontsLoaded) {
    return null;
  }

  return (
    // Providers wrap the app so every screen can use theme, auth, and tasks.
    // Order matters: TasksProvider uses useAuth, so it sits inside AuthProvider.
    <ThemeProvider>
      <AuthProvider>
        <TasksProvider>
          <AppNavigator />
        </TasksProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
