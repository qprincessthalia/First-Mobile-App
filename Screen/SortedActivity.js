// useMemo caches computed lists/styles; useState holds the chosen sort tab
import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Tasks and update function
import { useTasks } from '../context/TasksContext';
// Date formatter
import { formatDate } from '../utils/dates';
// Shared pieces
import ScreenContainer from '../components/ScreenContainer';
import ScreenTitle from '../components/ScreenTitle';
import StatusBadge from '../components/StatusBadge';
import HeartButton from '../components/HeartButton';

// Sort function: earliest deadline first
const byDeadline = (a, b) => new Date(a.deadline) - new Date(b.deadline);

// Shows tasks sorted by subject, deadline, or favorites
export default function SortedActivity({ route }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles
  const { tasks, updateTask } = useTasks(); // task data

  // The "Favorites" route reuses this screen but opens on the favorites tab
  const startsOnFavorites = route?.name === 'Favorites';

  // Active tab: 'subject', 'deadline', or 'favorites'
  const [sortBy, setSortBy] = useState(startsOnFavorites ? 'favorites' : 'deadline');

  // Flip a task's favorite flag
  const toggleFavorite = (task) => {
    updateTask(task.id, { favorite: !task.favorite });
  };

  // All tasks, earliest deadline first (copy with [...] so we don't change the original)
  const deadlineList = useMemo(() => [...tasks].sort(byDeadline), [tasks]);

  // Only favorited tasks, earliest deadline first
  const favoriteList = useMemo(
    () => tasks.filter((task) => task.favorite).sort(byDeadline),
    [tasks]
  );

  // Group tasks by subject: [{ subject, items: [...] }, ...]
  const subjectGroups = useMemo(() => {
    const groups = {}; // temporary object: subject name -> array of tasks
    tasks.forEach((task) => {
      if (!groups[task.subject]) {
        groups[task.subject] = []; // first task of this subject: create its array
      }
      groups[task.subject].push(task); // add the task to its subject's array
    });

    return Object.keys(groups) // all subject names
      .sort() // alphabetical order
      .map((subject) => ({ subject, items: groups[subject].sort(byDeadline) })); // sort tasks inside each group
  }, [tasks]);

  return (
    <ScreenContainer>
      <View style={styles.taskBox}>
        <ScreenTitle title={startsOnFavorites ? 'FAVORITES' : 'SORTED ACTIVITIES'} />

        {/* Three tab buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, sortBy === 'subject' && styles.activeButton]} // highlight when active
            activeOpacity={0.85}
            onPress={() => setSortBy('subject')}
          >
            <Text style={[styles.buttonText, sortBy === 'subject' && styles.activeButtonText]}>
              By Subject
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, sortBy === 'deadline' && styles.activeButton]}
            activeOpacity={0.85}
            onPress={() => setSortBy('deadline')}
          >
            <Text style={[styles.buttonText, sortBy === 'deadline' && styles.activeButtonText]}>
              By Deadline
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, sortBy === 'favorites' && styles.activeButton]}
            activeOpacity={0.85}
            onPress={() => setSortBy('favorites')}
          >
            <Text style={[styles.buttonText, sortBy === 'favorites' && styles.activeButtonText]}>
              ♥ Favorites
            </Text>
          </TouchableOpacity>
        </View>

        {/* Message when there are no tasks at all */}
        {tasks.length === 0 && (
          <Text style={styles.emptyText}>No tasks to sort yet. Add a task first.</Text>
        )}

        {/* Message on the favorites tab when tasks exist but none are favorited */}
        {sortBy === 'favorites' && tasks.length > 0 && favoriteList.length === 0 && (
          <Text style={styles.emptyText}>
            No favorites yet. Tap the heart on a task in My Tasks to add it here.
          </Text>
        )}

        {/* TAB: by subject - one box per subject with its tasks inside */}
        {sortBy === 'subject' &&
          subjectGroups.map((group) => (
            <View key={group.subject} style={styles.subjectBox}>
              <Text style={styles.subjectTitle}>{group.subject}</Text>

              {group.items.map((task) => (
                <View key={task.id} style={styles.activityBox}>
                  <View style={styles.rowHeader}>
                    <Text style={styles.taskTitle}>{task.title}</Text>
                    <HeartButton active={!!task.favorite} onPress={() => toggleFavorite(task)} />
                    <StatusBadge task={task} />
                  </View>
                  <Text style={styles.text}>Activity Type: {task.type}</Text>
                  <Text style={styles.text}>Deadline: {formatDate(task.deadline)}</Text>
                </View>
              ))}
            </View>
          ))}

        {/* TAB: by deadline - every task in deadline order */}
        {sortBy === 'deadline' &&
          deadlineList.map((task) => (
            <View key={task.id} style={styles.deadlineBox}>
              <View style={styles.rowHeader}>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <HeartButton active={!!task.favorite} onPress={() => toggleFavorite(task)} />
                <StatusBadge task={task} />
              </View>
              <Text style={styles.deadline}>Deadline: {formatDate(task.deadline)}</Text>
              <Text style={styles.subject}>Subject: {task.subject}</Text>
            </View>
          ))}

        {/* TAB: favorites - only favorited tasks */}
        {sortBy === 'favorites' &&
          favoriteList.map((task) => (
            <View key={task.id} style={styles.deadlineBox}>
              <View style={styles.rowHeader}>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <HeartButton active={!!task.favorite} onPress={() => toggleFavorite(task)} />
                <StatusBadge task={task} />
              </View>
              <Text style={styles.deadline}>Deadline: {formatDate(task.deadline)}</Text>
              <Text style={styles.subject}>Subject: {task.subject}</Text>
            </View>
          ))}

      </View>
    </ScreenContainer>
  );
}

// Builds themed styles
const makeStyles = (colors) =>
  StyleSheet.create({
    taskBox: {
      width: '100%', // full width card
      padding: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
    },

    buttonRow: {
      flexDirection: 'row', // tabs side by side
      marginBottom: 20,
    },

    button: {
      flex: 1, // equal width tabs
      backgroundColor: 'transparent', // empty when inactive
      borderWidth: 1.5,
      borderColor: colors.border,
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: 'center',
      marginHorizontal: 3, // gap between tabs
    },

    activeButton: {
      backgroundColor: colors.primary, // filled when active
      borderColor: colors.primary,
    },

    buttonText: {
      fontFamily: fonts.semiBold,
      color: colors.muted,
      fontSize: 12,
    },

    activeButtonText: {
      color: colors.onPrimary, // readable on the filled tab
    },

    emptyText: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.muted,
      textAlign: 'center',
      paddingVertical: 12,
    },

    subjectBox: {
      width: '100%',
      padding: 15,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      marginBottom: 15,
    },

    subjectTitle: {
      fontFamily: fonts.semiBold,
      fontSize: 16,
      color: colors.gold,
      marginBottom: 10,
    },

    activityBox: {
      borderTopWidth: 1, // divider line above each task
      borderTopColor: colors.border,
      paddingTop: 12,
      marginTop: 5,
      marginBottom: 10,
    },

    rowHeader: {
      flexDirection: 'row', // title, heart, badge in one row
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },

    taskTitle: {
      flex: 1, // title takes the free space
      fontFamily: fonts.semiBold,
      fontSize: 16,
      color: colors.text,
      marginRight: 6,
    },

    text: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.muted,
      marginBottom: 4,
    },

    deadlineBox: {
      width: '100%',
      padding: 15,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 4, // thicker accent edge on the left
      borderLeftColor: colors.primary,
      borderRadius: 12,
      marginBottom: 15,
    },

    deadline: {
      fontFamily: fonts.medium,
      fontSize: 14,
      color: colors.gold,
      marginBottom: 4,
    },

    subject: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.muted,
    },
  });
