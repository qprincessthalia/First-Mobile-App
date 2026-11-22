// Basic building blocks
import { StyleSheet, Text, View } from 'react-native';

// Fonts and colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Helper that tells if a task's deadline has passed
import { isOverdue } from '../utils/dates';

// Small pill showing Pending, Completed, or Overdue
export default function StatusBadge({ task }) {
  const { colors } = useTheme(); // current palette

  let label = 'Pending'; // default text
  let color = colors.pending; // default color

  if (task.status === 'Completed') {
    label = 'Completed'; // finished task
    color = colors.done; // green-ish
  } else if (isOverdue(task)) {
    label = 'Overdue'; // not finished and past the deadline
    color = colors.danger; // red-ish
  }

  return (
    // Border takes the status color
    <View style={[styles.badge, { borderColor: color }]}>
      {/* Text uses the same color */}
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

// Static styles
const styles = StyleSheet.create({
  badge: {
    borderWidth: 1.5, // outline thickness
    borderRadius: 12, // pill shape
    paddingVertical: 2, // small vertical padding
    paddingHorizontal: 10, // horizontal padding
  },

  text: {
    fontFamily: fonts.semiBold, // font
    fontSize: 12, // small text
  },
});
