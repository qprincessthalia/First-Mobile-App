// useMemo caches sorted list/styles; useState holds pending changes and the open dropdown
import React, { useMemo, useState } from 'react';

import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Tasks and bulk status setter
import { useTasks } from '../context/TasksContext';
// Shared pieces
import ScreenContainer from '../components/ScreenContainer';
import ScreenTitle from '../components/ScreenTitle';
import AppButton from '../components/AppButton';

// Lets the user change several task statuses and save them all at once
export default function StatusUpdate({ navigation }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles
  const { tasks, setStatuses } = useTasks(); // data and bulk updater

  const [changes, setChanges] = useState({}); // unsaved changes: { taskId: 'Completed' | 'Pending' }
  const [openId, setOpenId] = useState(null); // id of the task whose dropdown is open

  // Tasks sorted by deadline
  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)),
    [tasks]
  );

  // Status to show: the unsaved choice if there is one, otherwise the saved status
  const currentStatus = (task) => changes[task.id] ?? task.status;

  // Color for a status
  const statusColor = (status) => (status === 'Completed' ? colors.done : colors.pending);

  // Remember a choice and close the dropdown
  const chooseStatus = (id, status) => {
    setChanges((previous) => ({ ...previous, [id]: status }));
    setOpenId(null);
  };

  // Save all changes, then show the Status screen with Activity underneath it
  const handleSave = () => {
    setStatuses(changes);
    navigation.reset({
      index: 1,
      routes: [{ name: 'Activity' }, { name: 'Status' }],
    });
  };

  return (
    <ScreenContainer>
      <View style={styles.box}>

        <ScreenTitle title="ACTIVITY STATUS" />

        {/* Message when there are no tasks */}
        {sortedTasks.length === 0 && (
          <Text style={styles.emptyText}>No tasks to update yet.</Text>
        )}

        {/* One card per task */}
        {sortedTasks.map((task) => {
          const status = currentStatus(task); // status to display

          return (
            <View
              key={task.id}
              style={[styles.card, { borderLeftColor: statusColor(status) }]} // edge matches the status
            >
              <Text style={styles.subject}>{task.subject}</Text>

              <Text style={styles.titleText}>{task.title}</Text>

              {/* Button that opens/closes this task's dropdown */}
              <TouchableOpacity
                style={styles.statusButton}
                activeOpacity={0.85}
                onPress={() => setOpenId(openId === task.id ? null : task.id)}
              >
                <Text style={[styles.statusText, { color: statusColor(status) }]}>{status}</Text>
                <Text style={styles.arrow}>⌄</Text>
              </TouchableOpacity>

              {/* Dropdown only for the open task */}
              {openId === task.id && (
                <View style={styles.dropdown}>

                  <TouchableOpacity
                    style={styles.option}
                    onPress={() => chooseStatus(task.id, 'Pending')}
                  >
                    <Text style={[styles.statusText, { color: colors.pending }]}>Pending</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.option}
                    onPress={() => chooseStatus(task.id, 'Completed')}
                  >
                    <Text style={[styles.statusText, { color: colors.done }]}>Completed</Text>
                  </TouchableOpacity>

                </View>
              )}
            </View>
          );
        })}

        {/* Save button only when there are tasks */}
        {sortedTasks.length > 0 && <AppButton title="SAVE UPDATE" onPress={handleSave} />}
      </View>
    </ScreenContainer>
  );
}

// Builds themed styles
const makeStyles = (colors) =>
  StyleSheet.create({
    box: {
      backgroundColor: colors.surface, // main card
      borderWidth: 1,
      borderColor: colors.border,
      padding: 22,
      borderRadius: 18,
    },

    emptyText: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.muted,
      textAlign: 'center',
      paddingVertical: 12,
    },

    card: {
      backgroundColor: colors.surfaceAlt, // task card
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 4, // colored edge
      padding: 14,
      borderRadius: 12,
      marginBottom: 12,
    },

    subject: {
      fontFamily: fonts.medium,
      fontSize: 13,
      color: colors.muted,
      marginBottom: 4,
    },

    titleText: {
      fontFamily: fonts.semiBold,
      fontSize: 16,
      color: colors.text,
      marginBottom: 12,
    },

    statusButton: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 8,
      flexDirection: 'row', // text and arrow side by side
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    statusText: {
      fontFamily: fonts.semiBold,
      fontSize: 14,
    },

    arrow: {
      color: colors.muted,
      fontSize: 16,
    },

    dropdown: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 6, // gap under the button
      borderRadius: 8,
    },

    option: {
      padding: 12, // tap area for each option
    },
  });
