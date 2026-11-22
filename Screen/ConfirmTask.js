// useMemo caches styles
import { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
} from 'react-native';

// Fonts and colors
import { fonts, useTheme } from '../theme/ThemeContext';
// addTask and updateTask
import { useTasks } from '../context/TasksContext';
// Date formatter
import { formatDate } from '../utils/dates';
// Reusable pieces
import ScreenContainer from '../components/ScreenContainer';
import ScreenTitle from '../components/ScreenTitle';
import AppButton from '../components/AppButton';

// Small component showing one label/value pair
function Detail({ label, value }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // rebuild styles on theme change

  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

// Screen to review a task before saving it
export default function ConfirmTask({ navigation, route }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // rebuild styles on theme change
  const { addTask, updateTask } = useTasks(); // save functions

  const task = route.params?.task; // task sent from the Enter Task screen

  // If we got here without a task, show a fallback message
  if (!task) {
    return (
      <ScreenContainer>
        <Text style={styles.detailValue}>Nothing to confirm yet.</Text>
      </ScreenContainer>
    );
  }

  // Save the task
  const handleSave = () => {
    if (task.id) {
      updateTask(task.id, task); // has an id, so it's an edit
    } else {
      addTask(task); // no id, so it's new
    }

    // Reset history to: Activity -> My Tasks (so Back doesn't return to the form)
    navigation.reset({
      index: 1,
      routes: [{ name: 'Activity' }, { name: 'My Tasks' }],
    });
  };

  return (
    <ScreenContainer>
      <View style={styles.taskBox}>

        <ScreenTitle title="CONFIRM TASK" />

        {/* Task title */}
        <Text style={styles.taskTitle}>{task.title}</Text>

        <Detail label="Subject" value={task.subject} />
        <Detail label="Activity Type" value={task.type} />
        {/* Only show description if one was typed */}
        {!!task.description && <Detail label="Description" value={task.description} />}
        <Detail label="Deadline" value={formatDate(task.deadline)} />

        <View style={styles.buttons}>
          <AppButton title="SAVE TASK" onPress={handleSave} />

          {/* Spacer between buttons */}
          <View style={styles.gap} />

          {/* Go back to the form without saving */}
          <AppButton title="CANCEL" variant="ghost" onPress={() => navigation.goBack()} />
        </View>

      </View>
    </ScreenContainer>
  );
}

// Styles that depend on the theme colors
const makeStyles = (colors) =>
  StyleSheet.create({
    taskBox: {
      width: '100%', // full width
      padding: 24, // inner space
      backgroundColor: colors.surface, // background
      borderWidth: 1, // border thickness
      borderColor: colors.border, // border color
      borderRadius: 18, // rounded corners
    },

    taskTitle: {
      fontFamily: fonts.semiBold, // font
      fontSize: 20, // size
      color: colors.gold, // accent color
      marginBottom: 14, // gap below
    },

    detail: {
      backgroundColor: colors.surfaceAlt, // background
      borderRadius: 10, // rounded corners
      paddingVertical: 10, // top/bottom space
      paddingHorizontal: 14, // left/right space
      marginBottom: 10, // gap between details
    },

    detailLabel: {
      fontFamily: fonts.medium, // font
      fontSize: 12, // small label
      color: colors.muted, // soft color
      marginBottom: 2, // tiny gap
    },

    detailValue: {
      fontFamily: fonts.regular, // font
      fontSize: 15, // size
      color: colors.text, // text color
    },

    buttons: {
      marginTop: 10, // gap above the buttons
    },

    gap: {
      height: 10, // spacer height
    },
  });
