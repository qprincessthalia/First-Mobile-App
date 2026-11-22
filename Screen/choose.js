// useMemo caches the themed styles
import { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
} from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Logged-in user info
import { useAuth } from '../context/AuthContext';
// Tasks list
import { useTasks } from '../context/TasksContext';
// Shared layout pieces
import ScreenContainer from '../components/ScreenContainer';
import ScreenTitle from '../components/ScreenTitle';

// Main dashboard screen (named "Activity" in the navigator)
export default function Choose({ navigation }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles
  const { user } = useAuth(); // logged-in user
  const { tasks } = useTasks(); // all tasks

  // Count completed tasks
  const completedCount = tasks.filter((task) => task.status === 'Completed').length;
  // Everything else counts as pending
  const pendingCount = tasks.length - completedCount;

  return (
    <ScreenContainer>

      <ScreenTitle title="MY TASK" />

      {/* Greeting; user?. avoids a crash if user is null */}
      <Text style={styles.greeting}>Hi, {user?.username}!</Text>

      {/* Two counters side by side */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: colors.pending }]}>{pendingCount}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: colors.done }]}>{completedCount}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      {/* Card holding the three menu buttons */}
      <View style={styles.taskBox}>

        {/* Go to the add-task form */}
        <TouchableOpacity
          style={styles.option}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Enter Task')}
        >
          <View style={styles.iconWrap}>
            <Image source={require('../assets/add.png')} style={styles.icon} />
          </View>
          <Text style={styles.optionText}>Add New Task</Text>
        </TouchableOpacity>

        {/* Go to the task list */}
        <TouchableOpacity
          style={styles.option}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('My Tasks')}
        >
          <View style={styles.iconWrap}>
            <Image source={require('../assets/view.png')} style={styles.icon} />
          </View>
          <Text style={styles.optionText}>My Tasks</Text>
        </TouchableOpacity>

        {/* Go to the status overview; lastOption removes the bottom margin */}
        <TouchableOpacity
          style={[styles.option, styles.lastOption]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Status')}
        >
          <View style={styles.iconWrap}>
            <Image source={require('../assets/completed.png')} style={styles.icon} />
          </View>
          <Text style={styles.optionText}>Status</Text>
        </TouchableOpacity>

      </View>
    </ScreenContainer>
  );
}

// Builds themed styles
const makeStyles = (colors) =>
  StyleSheet.create({
    greeting: {
      fontFamily: fonts.medium,
      fontSize: 16,
      color: colors.muted,
      textAlign: 'center',
      marginBottom: 16,
    },

    statsRow: {
      flexDirection: 'row', // boxes side by side
      justifyContent: 'space-between', // gap between them
      marginBottom: 16,
    },

    statBox: {
      width: '48%', // two boxes fit in one row
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
    },

    statNumber: {
      fontFamily: fonts.bold, // big number
      fontSize: 28,
    },

    statLabel: {
      fontFamily: fonts.medium,
      fontSize: 13,
      color: colors.muted,
    },

    taskBox: {
      width: '100%', // full width
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      backgroundColor: colors.surface,
    },

    option: {
      flexDirection: 'row', // icon and text side by side
      alignItems: 'center',
      width: '100%',
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      marginBottom: 12, // gap between buttons
      backgroundColor: colors.surfaceAlt,
    },

    lastOption: {
      marginBottom: 0, // no gap after the last button
    },

    iconWrap: {
      width: 46,
      height: 46,
      borderRadius: 23, // makes a circle
      backgroundColor: colors.iconBg,
      alignItems: 'center', // center the icon
      justifyContent: 'center',
      marginRight: 15,
    },

    icon: {
      width: 28, // icon image size
      height: 28,
    },

    optionText: {
      fontFamily: fonts.semiBold,
      fontSize: 16,
      color: colors.text,
    },
  });
