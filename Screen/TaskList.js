// useMemo caches styles and the filtered list
import { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';

// Fonts and colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Task data and updater
import { useTasks } from '../context/TasksContext';
// Date formatter
import { formatDate } from '../utils/dates';
// Reusable pieces
import ScreenContainer from '../components/ScreenContainer';
import ScreenTitle from '../components/ScreenTitle';
import StatusBadge from '../components/StatusBadge';
import HeartButton from '../components/HeartButton';

// Sort function: earliest deadline first
const byDeadline = (a, b) => new Date(a.deadline) - new Date(b.deadline);

// One screen used for both "Pending Tasks" and "Completed Tasks"
export default function TaskList({ route }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // rebuild styles on theme change
  const { tasks, updateTask } = useTasks(); // tasks and updater

  // The route name tells us which list to show
  const completedMode = route.name === 'Completed Tasks';

  // Filter and sort the tasks; recomputed only when tasks or mode change
  const list = useMemo(
    () =>
      tasks
        .filter((task) => (completedMode ? task.status === 'Completed' : task.status !== 'Completed')) // keep matching tasks
        .sort(byDeadline), // earliest deadline first
    [tasks, completedMode]
  );

  // Switch a task between Completed and Pending
  const toggleDone = (task) => {
    updateTask(task.id, { status: task.status === 'Completed' ? 'Pending' : 'Completed' });
  };

  // Switch a task's favorite flag
  const toggleFavorite = (task) => {
    updateTask(task.id, { favorite: !task.favorite });
  };

  return (
    <ScreenContainer>
      <ScreenTitle title={completedMode ? 'COMPLETED TASKS' : 'PENDING TASKS'} />

      {/* Task count with correct singular/plural */}
      <Text style={styles.count}>
        {list.length} {list.length === 1 ? 'task' : 'tasks'}
      </Text>

      {/* Empty message when the list has nothing */}
      {list.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>
            {completedMode ? 'No completed tasks yet' : 'Nothing pending'}
          </Text>
          <Text style={styles.emptyText}>
            {completedMode
              ? 'Mark a task as done and it will show up here.'
              : 'Every task is done. Nice work!'}
          </Text>
        </View>
      )}

      {/* One card per task */}
      {list.map((task) => (
        <View
          key={task.id} // unique key for React
          style={[
            styles.taskBox,
            { borderLeftColor: completedMode ? colors.done : colors.pending }, // colored left edge
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <HeartButton active={!!task.favorite} onPress={() => toggleFavorite(task)} />
            <StatusBadge task={task} />
          </View>

          <Text style={styles.detail}>Subject: {task.subject}</Text>
          <Text style={styles.detail}>Activity Type: {task.type}</Text>
          <Text style={styles.deadline}>Deadline: {formatDate(task.deadline)}</Text>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionButton} onPress={() => toggleDone(task)}>
              <Text
                style={[
                  styles.actionText,
                  { color: completedMode ? colors.pending : colors.done }, // color matches the action
                ]}
              >
                {completedMode ? 'MARK PENDING' : 'MARK DONE'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScreenContainer>
  );
}

// Styles that depend on the theme colors
const makeStyles = (colors) =>
  StyleSheet.create({
    count: {
      fontFamily: fonts.medium, // font
      fontSize: 14, // size
      color: colors.muted, // soft color
      textAlign: 'center', // centered
      marginTop: -8, // pull closer to the title
      marginBottom: 16, // gap below
    },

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
      borderRadius: 14, // rounded corners
      marginBottom: 12, // gap between cards
      backgroundColor: colors.surface, // background
    },

    cardHeader: {
      flexDirection: 'row', // title, heart, badge in a row
      justifyContent: 'space-between', // spread out
      alignItems: 'center', // vertically centered
      marginBottom: 8, // gap below
    },

    taskTitle: {
      flex: 1, // take remaining width
      fontFamily: fonts.semiBold, // font
      fontSize: 17, // size
      color: colors.gold, // accent color
      marginRight: 6, // gap before the heart
    },

    detail: {
      fontFamily: fonts.regular, // font
      fontSize: 14, // size
      color: colors.muted, // soft color
      marginBottom: 3, // small gap
    },

    deadline: {
      fontFamily: fonts.medium, // font
      fontSize: 14, // size
      color: colors.text, // text color
      marginTop: 2, // tiny gap above
    },

    actions: {
      flexDirection: 'row', // buttons in a row
      justifyContent: 'flex-end', // align right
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
    },
  });
