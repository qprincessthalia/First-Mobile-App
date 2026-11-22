// useMemo caches computed lists and styles
import { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
} from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Tasks data
import { useTasks } from '../context/TasksContext';
// Date formatter
import { formatDate } from '../utils/dates';
// Shared pieces
import ScreenContainer from '../components/ScreenContainer';
import ScreenTitle from '../components/ScreenTitle';
import AppButton from '../components/AppButton';
import StatusBadge from '../components/StatusBadge';

// Overview of pending vs completed tasks
export default function Status({ navigation }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles
  const { tasks } = useTasks(); // all tasks

  // Split tasks into two lists, each sorted by deadline
  const { pending, completed } = useMemo(() => {
    const sorted = [...tasks].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)); // copy then sort
    return {
      pending: sorted.filter((task) => task.status !== 'Completed'), // not done yet
      completed: sorted.filter((task) => task.status === 'Completed'), // done
    };
  }, [tasks]);

  // Draws one task card; edgeColor colors its left border
  const renderTask = (task, edgeColor) => (
    <View key={task.id} style={[styles.activityBox, { borderLeftColor: edgeColor }]}>
      <View style={styles.rowHeader}>
        <Text style={styles.subjectLabel}>Subject: {task.subject}</Text>
        <StatusBadge task={task} />
      </View>
      <Text style={styles.taskTitle}>{task.title}</Text>
      <Text style={styles.deadline}>Deadline: {formatDate(task.deadline)}</Text>
    </View>
  );

  return (
    <ScreenContainer>
      <View style={styles.taskBox}>

        <ScreenTitle title="TASK STATUS" />

        {/* Pending section header with colored dot and count */}
        <View style={styles.sectionRow}>
          <View style={[styles.dot, { backgroundColor: colors.pending }]} />
          <Text style={styles.sectionHeader}>Pending Activities ({pending.length})</Text>
        </View>

        {pending.length === 0 && <Text style={styles.emptyText}>Nothing pending. Nice work!</Text>}
        {pending.map((task) => renderTask(task, colors.pending))}

        {/* Completed section header */}
        <View style={styles.sectionRow}>
          <View style={[styles.dot, { backgroundColor: colors.done }]} />
          <Text style={styles.sectionHeader}>Completed Activities ({completed.length})</Text>
        </View>

        {completed.length === 0 && <Text style={styles.emptyText}>No completed activities yet.</Text>}
        {completed.map((task) => renderTask(task, colors.done))}

        {/* Edit button only appears when there is at least one task */}
        {tasks.length > 0 && (
          <AppButton title="EDIT" onPress={() => navigation.navigate('Status Update')} />
        )}

      </View>
    </ScreenContainer>
  );
}

// Builds themed styles
const makeStyles = (colors) =>
  StyleSheet.create({
    taskBox: {
      width: '100%', // full-width card
      padding: 22,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
    },

    sectionRow: {
      flexDirection: 'row', // dot and header side by side
      alignItems: 'center',
      marginBottom: 10,
      marginTop: 5,
    },

    dot: {
      width: 10,
      height: 10,
      borderRadius: 5, // circle
      marginRight: 8,
    },

    sectionHeader: {
      fontFamily: fonts.semiBold,
      fontSize: 16,
      color: colors.text,
    },

    emptyText: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.muted,
      marginBottom: 16,
    },

    activityBox: {
      width: '100%',
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 4, // colored edge (color set in renderTask)
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      marginBottom: 14,
    },

    rowHeader: {
      flexDirection: 'row', // subject and badge in one row
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },

    subjectLabel: {
      flex: 1, // take free space
      fontFamily: fonts.medium,
      fontSize: 13,
      color: colors.muted,
      marginRight: 10,
    },

    taskTitle: {
      fontFamily: fonts.semiBold,
      fontSize: 16,
      color: colors.text,
      marginBottom: 4,
    },

    deadline: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.gold,
    },
  });
