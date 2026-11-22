// useMemo caches styles; useState holds the form/edit state
import { useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert, // native popup dialog
} from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Tasks and subject functions
import { useTasks } from '../context/TasksContext';
// Shared pieces
import ScreenContainer from '../components/ScreenContainer';
import ScreenTitle from '../components/ScreenTitle';
import AppButton from '../components/AppButton';

// Screen to add, rename, and remove subjects
export default function ManageSubjects({ navigation }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles
  const { tasks, subjects, addSubject, renameSubject, removeSubject } = useTasks(); // data and actions

  const [newName, setNewName] = useState(''); // text in the "add subject" box
  const [addError, setAddError] = useState(''); // error under the add box

  const [editingName, setEditingName] = useState(null); // subject being renamed (null = none)
  const [editText, setEditText] = useState(''); // text in the rename box
  const [editError, setEditError] = useState(''); // error under the rename box

  // How many tasks use a subject
  const taskCount = (name) => tasks.filter((task) => task.subject === name).length;

  // Validate and add a new subject
  const handleAdd = () => {
    const clean = newName.trim(); // remove extra spaces

    if (!clean) {
      setAddError('Please type a subject name.');
      return;
    }
    // case-insensitive duplicate check
    if (subjects.some((subject) => subject.toLowerCase() === clean.toLowerCase())) {
      setAddError('You already have this subject.');
      return;
    }

    addSubject(clean); // save it
    setNewName(''); // clear the box
    setAddError(''); // clear the error
  };

  // Start renaming a subject
  const startEdit = (name) => {
    setEditingName(name);
    setEditText(name); // prefill with the current name
    setEditError('');
  };

  // Stop renaming and reset the edit state
  const cancelEdit = () => {
    setEditingName(null);
    setEditText('');
    setEditError('');
  };

  // Save the new name
  const saveEdit = () => {
    const result = renameSubject(editingName, editText); // returns { ok, error }

    if (!result.ok) {
      setEditError(result.error); // show why it failed
      return;
    }

    cancelEdit(); // success: leave edit mode
  };

  // Ask for confirmation before removing
  const confirmRemove = (name) => {
    const count = taskCount(name);
    // message mentions how many tasks keep their subject text
    const message =
      count > 0
        ? `Remove "${name}" from your list? Your ${count} task${count === 1 ? '' : 's'} under it will stay.`
        : `Remove "${name}" from your list?`;

    Alert.alert('Remove subject', message, [
      { text: 'Cancel', style: 'cancel' }, // does nothing
      {
        text: 'Remove',
        style: 'destructive', // red on iOS
        onPress: () => {
          removeSubject(name);
          // if we were editing this subject, exit edit mode
          if (editingName === name) {
            cancelEdit();
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <ScreenTitle title="MY SUBJECTS" />

      {/* Add-subject card */}
      <View style={styles.card}>
        <Text style={styles.label}>Add a subject</Text>

        <View style={styles.addRow}>
          <TextInput
            style={[styles.input, !!addError && styles.inputError]} // red border on error
            placeholder="Type a subject name"
            placeholderTextColor={colors.muted}
            value={newName}
            onChangeText={setNewName}
            onSubmitEditing={handleAdd} // keyboard "done" also adds
          />
          <TouchableOpacity style={styles.addButton} activeOpacity={0.85} onPress={handleAdd}>
            <Text style={styles.addButtonText}>ADD</Text>
          </TouchableOpacity>
        </View>

        {!!addError && <Text style={styles.errorText}>{addError}</Text>}
      </View>

      {/* Message when there are no subjects */}
      {subjects.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No subjects yet</Text>
          <Text style={styles.emptyText}>Add your first subject above.</Text>
        </View>
      )}

      {/* One card per subject */}
      {subjects.map((name) => {
        const count = taskCount(name); // tasks using this subject
        const editing = editingName === name; // is this one being renamed?

        return (
          <View key={name} style={styles.subjectCard}>
            {editing ? (
              // EDIT MODE: input with save/cancel
              <View>
                <TextInput
                  style={[styles.input, styles.editInput, !!editError && styles.inputError]}
                  value={editText}
                  onChangeText={setEditText}
                  onSubmitEditing={saveEdit}
                  autoFocus // keyboard opens immediately
                />
                {!!editError && <Text style={styles.errorText}>{editError}</Text>}

                <View style={styles.actions}>
                  <TouchableOpacity style={styles.actionButton} onPress={saveEdit}>
                    <Text style={[styles.actionText, { color: colors.done }]}>SAVE</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton} onPress={cancelEdit}>
                    <Text style={[styles.actionText, { color: colors.muted }]}>CANCEL</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              // NORMAL MODE: name, count, and edit/remove buttons
              <View style={styles.subjectRow}>
                <View style={styles.subjectInfo}>
                  <Text style={styles.subjectName}>{name}</Text>
                  <Text style={styles.subjectCount}>
                    {count} {count === 1 ? 'task' : 'tasks'}
                  </Text>
                </View>

                <View style={styles.actions}>
                  <TouchableOpacity style={styles.actionButton} onPress={() => startEdit(name)}>
                    <Text style={styles.actionText}>EDIT</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton} onPress={() => confirmRemove(name)}>
                    <Text style={[styles.actionText, { color: colors.danger }]}>REMOVE</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        );
      })}

      {/* Go back to the previous screen */}
      <View style={styles.doneButton}>
        <AppButton title="DONE" onPress={() => navigation.goBack()} />
      </View>
    </ScreenContainer>
  );
}

// Builds themed styles
const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface, // add-subject card
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 18,
      marginBottom: 14,
    },

    label: {
      fontFamily: fonts.medium,
      fontSize: 14,
      color: colors.muted,
      marginBottom: 8,
    },

    addRow: {
      flexDirection: 'row', // input and ADD button side by side
      alignItems: 'center',
    },

    input: {
      flex: 1, // take free width
      fontFamily: fonts.regular,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
      fontSize: 15,
      color: colors.text,
      marginRight: 8, // gap before the button
    },

    editInput: {
      marginRight: 0, // no button next to it in edit mode
    },

    inputError: {
      borderColor: colors.danger, // red border
    },

    errorText: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.danger,
      marginTop: 6,
    },

    addButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 16,
    },

    addButtonText: {
      fontFamily: fonts.semiBold,
      fontSize: 13,
      color: colors.onPrimary,
    },

    emptyBox: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 24,
      alignItems: 'center',
      marginBottom: 14,
    },

    emptyTitle: {
      fontFamily: fonts.semiBold,
      fontSize: 16,
      color: colors.text,
      marginBottom: 4,
    },

    emptyText: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.muted,
      textAlign: 'center',
    },

    subjectCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 4, // accent edge
      borderLeftColor: colors.primary,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
    },

    subjectRow: {
      flexDirection: 'row', // info on the left, actions on the right
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    subjectInfo: {
      flex: 1, // take free space
      marginRight: 8,
    },

    subjectName: {
      fontFamily: fonts.semiBold,
      fontSize: 16,
      color: colors.text,
    },

    subjectCount: {
      fontFamily: fonts.regular,
      fontSize: 13,
      color: colors.muted,
      marginTop: 2,
    },

    actions: {
      flexDirection: 'row', // buttons side by side
      justifyContent: 'flex-end', // aligned right
    },

    actionButton: {
      paddingVertical: 6, // tap area
      paddingHorizontal: 10,
    },

    actionText: {
      fontFamily: fonts.semiBold,
      fontSize: 13,
      letterSpacing: 0.5,
      color: colors.primary,
    },

    doneButton: {
      marginTop: 8,
    },
  });
