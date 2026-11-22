// useEffect runs side effects, useMemo caches styles, useState holds form data
import { useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView, // moves content up when the keyboard opens
  ScrollView,
  Platform, // iOS or Android check
} from 'react-native';
// Native date picker
import DateTimePicker from '@react-native-community/datetimepicker';

// Fonts and colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Subjects and addSubject
import { useTasks } from '../context/TasksContext';
// Date formatter
import { formatDate } from '../utils/dates';
// Reusable pieces
import ScreenTitle from '../components/ScreenTitle';
import AppButton from '../components/AppButton';
import FormField from '../components/FormField';
import SelectField from '../components/SelectField';

// Fixed list of activity types
const ACTIVITY_TYPES = ['Project', 'Assignment', 'Activity'];

// Form used to add a new task OR edit an existing one
export default function EnterTask({ navigation, route }) {
  const { isDark, colors } = useTheme(); // theme mode and palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // rebuild styles on theme change
  const { subjects, addSubject } = useTasks(); // subject list and function to add one

  const editing = route.params?.task; // the task passed from My Tasks when editing (undefined when adding)

  // Each field starts with the task's value when editing, otherwise empty
  const [title, setTitle] = useState(editing?.title ?? '');
  const [subject, setSubject] = useState(editing?.subject ?? null);
  const [activityType, setActivityType] = useState(editing?.type ?? null);
  const [description, setDescription] = useState(editing?.description ?? '');
  const [deadline, setDeadline] = useState(editing ? new Date(editing.deadline) : new Date()); // today by default
  const [showPicker, setShowPicker] = useState(false); // is the date picker visible?
  const [errors, setErrors] = useState({}); // validation messages

  const [addingSubject, setAddingSubject] = useState(false); // is the "add subject" box open?
  const [newSubject, setNewSubject] = useState(''); // text typed in that box

  // Show the add box when the user opened it, or when there are no subjects at all
  const showAddBox = addingSubject || subjects.length === 0;

  // If the selected subject was removed in Manage Subjects, clear the selection
  useEffect(() => {
    if (subject && !subjects.includes(subject) && subject !== editing?.subject) {
      setSubject(null);
    }
  }, [subjects]);

  // Called when the user picks a date
  const onChangeDate = (event, selectedDate) => {
    setShowPicker(Platform.OS === 'ios'); // iOS keeps the picker open, Android closes it
    if (selectedDate) {
      setDeadline(selectedDate); // save the chosen date
    }
  };

  // Add a new subject typed in the box
  const handleAddSubject = () => {
    const name = addSubject(newSubject); // returns the name or null if empty
    if (name) {
      setSubject(name); // select it right away
      setNewSubject(''); // clear the box
      setAddingSubject(false); // hide the box
      setErrors((previous) => ({ ...previous, subject: undefined })); // clear the subject error
    }
  };

  // Validate and go to the confirmation screen
  const handleContinue = () => {
    const found = {}; // collect errors

    if (!title.trim()) {
      found.title = 'Please enter a title.'; // title is required
    }
    if (!subject) {
      // different message depending on whether subjects exist yet
      found.subject =
        subjects.length === 0
          ? 'Add your first subject below, then select it.'
          : 'Please select a subject.';
    }
    if (!activityType) {
      found.activityType = 'Please select an activity type.'; // type is required
    }

    setErrors(found); // show errors
    if (Object.keys(found).length > 0) {
      return; // stop if anything is wrong
    }

    const endOfDay = new Date(deadline); // copy the chosen date
    endOfDay.setHours(23, 59, 59, 999); // deadline lasts until the end of that day

    // Send the task data to the Confirm screen
    navigation.navigate('Confirm Task', {
      task: {
        ...editing, // keeps id/status/etc. when editing
        title: title.trim(), // cleaned title
        subject, // chosen subject
        type: activityType, // chosen type
        description: description.trim(), // cleaned description
        deadline: endOfDay.toISOString(), // date stored as text
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} // only iOS needs padding
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled" // buttons work while keyboard is open
      >
        <View style={styles.card}>

          {/* Title changes depending on add or edit */}
          <ScreenTitle title={editing ? 'EDIT TASK' : 'ENTER TASK'} />

          <FormField
            label="Title"
            placeholder="Title of your Activity"
            value={title}
            onChangeText={setTitle}
            error={errors.title}
          />

          <SelectField
            label="Subject"
            placeholder={subjects.length === 0 ? 'No subjects yet' : 'Select subject'}
            options={subjects}
            selected={subject}
            onSelect={setSubject}
            emptyText="You have no subjects yet. Add one using the box below the field."
            error={errors.subject}
          />

          {/* Area under the subject field: add box and buttons */}
          <View style={styles.subjectExtra}>
            {showAddBox && (
              <View style={styles.addRow}>
                <TextInput
                  style={styles.addInput}
                  placeholder="Type a subject name"
                  placeholderTextColor={colors.muted}
                  value={newSubject}
                  onChangeText={setNewSubject}
                  onSubmitEditing={handleAddSubject} // pressing Enter adds it
                />
                <TouchableOpacity
                  style={styles.addButton}
                  activeOpacity={0.85}
                  onPress={handleAddSubject}
                >
                  <Text style={styles.addButtonText}>ADD</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={[styles.pillRow, showAddBox && styles.pillRowSpaced]}>
              {/* "+ Add subject" only when the add box is hidden */}
              {!showAddBox && (
                <TouchableOpacity
                  style={styles.pillButton}
                  activeOpacity={0.85}
                  onPress={() => setAddingSubject(true)} // open the add box
                >
                  <Text style={styles.pillText}>+ Add subject</Text>
                </TouchableOpacity>
              )}

              {/* "Manage" only when there is at least one subject */}
              {subjects.length > 0 && (
                <TouchableOpacity
                  style={styles.pillButton}
                  activeOpacity={0.85}
                  onPress={() => navigation.navigate('Manage Subjects')}
                >
                  <Text style={styles.pillText}>Manage</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <SelectField
            label="Activity Type"
            placeholder="Select activity type"
            options={ACTIVITY_TYPES}
            selected={activityType}
            onSelect={setActivityType}
            error={errors.activityType}
          />

          <FormField
            label="Description"
            placeholder="Describe your activity (optional)"
            multiline
            value={description}
            onChangeText={setDescription}
          />

          {/* Deadline picker */}
          <View style={styles.field}>
            <Text style={styles.label}>Deadline</Text>

            <TouchableOpacity
              style={styles.dateButton}
              activeOpacity={0.85}
              onPress={() => setShowPicker(true)} // show the picker
            >
              <Text style={styles.dateText}>{formatDate(deadline.toISOString())}</Text>
              <Text style={styles.dateIcon}>📅</Text>
            </TouchableOpacity>

            {showPicker && (
              <DateTimePicker
                value={deadline} // currently selected date
                mode="date" // date only, no time
                display="default" // platform's normal look
                minimumDate={editing ? undefined : new Date()} // no past dates for new tasks
                themeVariant={isDark ? 'dark' : 'light'} // match app theme (iOS)
                onChange={onChangeDate} // runs when a date is picked
              />
            )}
          </View>

          <AppButton title="CONTINUE" onPress={handleContinue} />

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Styles that depend on the theme colors
const makeStyles = (colors) =>
  StyleSheet.create({
    flex: {
      flex: 1, // fill the screen
      backgroundColor: colors.background, // themed background
    },

    container: {
      flex: 1, // fill the screen
      backgroundColor: colors.background, // themed background
    },

    content: {
      flexGrow: 1, // grow to fill the screen
      padding: 20, // space around content
    },

    card: {
      backgroundColor: colors.surface, // card background
      borderRadius: 18, // rounded corners
      borderWidth: 1, // border thickness
      borderColor: colors.border, // border color
      padding: 22, // inner space
    },

    field: {
      marginBottom: 20, // space below
    },

    label: {
      fontFamily: fonts.medium, // font
      fontSize: 14, // size
      color: colors.muted, // soft color
      marginBottom: 8, // gap below
    },

    subjectExtra: {
      marginTop: -8, // pull closer to the subject field above
      marginBottom: 20, // gap below
    },

    pillRow: {
      flexDirection: 'row', // pills side by side
      flexWrap: 'wrap', // wrap to next line if no room
    },

    pillRowSpaced: {
      marginTop: 10, // gap when the add box is above
    },

    pillButton: {
      borderWidth: 1.5, // border thickness
      borderColor: colors.primary, // accent border
      borderRadius: 20, // pill shape
      paddingVertical: 8, // top/bottom space
      paddingHorizontal: 14, // left/right space
      marginRight: 10, // gap between pills
    },

    pillText: {
      fontFamily: fonts.semiBold, // font
      fontSize: 13, // size
      color: colors.primary, // accent color
    },

    addRow: {
      flexDirection: 'row', // input and button side by side
      alignItems: 'center', // vertically centered
    },

    addInput: {
      flex: 1, // take remaining width
      fontFamily: fonts.regular, // font
      backgroundColor: colors.surfaceAlt, // background
      borderWidth: 1, // border thickness
      borderColor: colors.border, // border color
      borderRadius: 10, // rounded corners
      paddingVertical: 10, // top/bottom space
      paddingHorizontal: 14, // left/right space
      fontSize: 15, // size
      color: colors.text, // typed text color
      marginRight: 8, // gap before button
    },

    addButton: {
      backgroundColor: colors.primary, // filled button
      borderRadius: 10, // rounded corners
      paddingVertical: 12, // top/bottom space
      paddingHorizontal: 16, // left/right space
    },

    addButtonText: {
      fontFamily: fonts.semiBold, // font
      fontSize: 13, // size
      color: colors.onPrimary, // text on the button
    },

    dateButton: {
      flexDirection: 'row', // text and icon side by side
      justifyContent: 'space-between', // icon on the right
      alignItems: 'center', // vertically centered
      backgroundColor: colors.surfaceAlt, // background
      borderWidth: 1, // border thickness
      borderColor: colors.border, // border color
      borderRadius: 10, // rounded corners
      paddingVertical: 12, // top/bottom space
      paddingHorizontal: 16, // left/right space
    },

    dateText: {
      fontFamily: fonts.regular, // font
      fontSize: 15, // size
      color: colors.text, // text color
    },

    dateIcon: {
      fontSize: 18, // emoji size
    },
  });
