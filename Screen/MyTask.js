// useMemo caches styles and the sorted list
import { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert, // native popup dialog
} from 'react-native';

// Fonts and colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Task data and functions
import { useTasks } from '../context/TasksContext';
// Date formatter
import { formatDate } from '../utils/dates';
// Reusable pieces
import ScreenContainer from '../components/ScreenContainer';
import ScreenTitle from '../components/ScreenTitle';
import AppButton from '../components/AppButton';
import StatusBadge from '../components/StatusBadge';
import HeartButton from '../components/HeartButton';

// Small component showing one label/value pair
function Info({ label, value }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // rebuild styles on theme change

  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

// Screen listing every task with actions
export default function MyTask({ navigation }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // rebuild styles on theme change
  const { tasks, updateTask, deleteTask } = useTasks(); // data and functions

  // Copy and sort by deadline (copy so we don't change the original array)
  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)),
    [tasks]
  );

  // Switch between Completed and Pending
  const toggleDone = (task) => {
    updateTask(task.id, { status: task.status === 'Completed' ? 'Pending' : 'Completed' });
  };

  // Switch favorite on/off
  const toggleFavorite = (task) => {
    updateTask(task.id, { favorite: !task.favorite });
  };

  // Ask before deleting
  const confirmDelete = (task) => {
    Alert.alert('Delete task', `Delete "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' }, // does nothing
      { text: 'Delete', style: 'destructive', onPress: () => deleteTask(task.id) }, // deletes it
    ]);
  };

  return (
    <ScreenContainer>
      <ScreenTitle title="MY TASKS" />

      {/* Empty message when there are no tasks */}
      {sortedTasks.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No tasks yet</Text>
          <Text style={styles.emptyText}>Tap ADD TASK to create your first one.</Text>
        </View>
      )}

      {/* One card per task */}
      {sortedTasks.map((task) => {
        const done = task.status === 'Completed'; // shortcut

        return (
          <View key={task.id} style={styles.taskBox}>
            <View style={styles.cardHeader}>
              <Text style={styles.taskTitle}>{task.title}</Text>
              <HeartButton active={!!task.favorite} onPress={() => toggleFavorite(task)} />
              <StatusBadge task={task} />
            </View>

            <Info label="Subject" value={task.subject} />
            <Info label="Activity Type" value={task.type} />
            {/* Show description only if there is one */}
            {!!task.description && <Info label="Description" value={task.description} />}
            <Info label="Deadline" value={formatDate(task.deadline)} />

            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionButton} onPress={() => toggleDone(task)}>
                <Text style={[styles.actionText, { color: done ? colors.pending : colors.done }]}>
                  {done ? 'MARK PENDING' : 'MARK DONE'}
                </Text>
              </TouchableOpacity>

              {/* Open the form in edit mode, passing the task */}
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('Enter Task', { task })}
              >
                <Text style={styles.actionText}>EDIT</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={() => confirmDelete(task)}>
                <Text style={[styles.actionText, { color: colors.danger }]}>DELETE</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      {/* Bottom buttons */}
      <View style={styles.buttonRow}>
        <AppButton
          title="ADD TASK"
          style={styles.half}
          onPress={() => navigation.navigate('Enter Task')}
        />
        <AppButton
          title="SORT ACTIVITY"
          variant="outline"
          style={styles.half}
          onPress={() => navigation.navigate('Sorted Activity')}
        />
      </View>
    </ScreenContainer>
  );
}

// Styles that depend on the theme colors
const makeStyles = (colors) =>
  StyleSheet.create({
    emptyBox: {
      backgroundColor: colors.surface, // background
      borderWidth: 1, // border thickness
      borderColor: colors.border, // border color
      borderRadius: 14, // rounded corners
      padding: 24, // inner space
      alignItems: 'center', // center content
      marginBottom: 12, // gap below
    },

    emptyTitle: {
      fontFamily: fonts.semiBold, // font
      fontSize: 16, // size
      color: colors.text, // text color
      marginBottom: 4, // gap below
    },

    emptyText: {
      fontFamily: fonts.regular, // font
      fontSize: 14, // size
      color: colors.muted, // soft color
      textAlign: 'center', // centered
    },

    taskBox: {
      width: '100%', // full width
      padding: 18, // inner space
      borderWidth: 1, // border thickness
      borderColor: colors.border, // border color
      borderLeftWidth: 4, // thicker left edge
      borderLeftColor: colors.primary, // accent left edge
      borderRadius: 14, // rounded corners
      marginBottom: 12, // gap between cards
      backgroundColor: colors.surface, // background
    },

    cardHeader: {
      flexDirection: 'row', // title, heart, badge in a row
      justifyContent: 'space-between', // spread out
      alignItems: 'center', // vertically centered
      marginBottom: 10, // gap below
    },

    taskTitle: {
      flex: 1, // take remaining width
      fontFamily: fonts.semiBold, // font
      fontSize: 18, // size
      color: colors.gold, // accent color
      marginRight: 10, // gap before the heart
    },

    infoRow: {
      marginBottom: 6, // gap between rows
    },

    infoLabel: {
      fontFamily: fonts.medium, // font
      fontSize: 12, // small label
      color: colors.muted, // soft color
    },

    infoValue: {
      fontFamily: fonts.regular, // font
      fontSize: 15, // size
      color: colors.text, // text color
    },

    actions: {
      flexDirection: 'row', // buttons in a row
      justifyContent: 'flex-end', // align right
      flexWrap: 'wrap', // wrap if too narrow
      marginTop: 8, // gap above
      borderTopWidth: 1, // divider line
      borderTopColor: colors.border, // divider color
      paddingTop: 8, // space under the divider
    },

    actionButton: {
      paddingVertical: 6, // top/bottom tap space
      paddingHorizontal: 10, // left/right tap space
    },

    actionText: {
      fontFamily: fonts.semiBold, // font
      fontSize: 13, // size
      letterSpacing: 0.5, // slight spacing
      color: colors.primary, // default accent color
    },

    buttonRow: {
      flexDirection: 'row', // buttons side by side
      justifyContent: 'space-between', // spread apart
      marginTop: 8, // gap above
    },

    half: {
      width: '48%', // each button takes almost half
    },
  });
