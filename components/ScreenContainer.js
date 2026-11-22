// ScrollView lets content scroll when it's taller than the screen
import { ScrollView, StyleSheet } from 'react-native';
// Get the current colors
import { useTheme } from '../theme/ThemeContext';

// Wrapper used by most screens: a themed, scrollable page with padding
export default function ScreenContainer({ children }) {
  const { colors } = useTheme(); // current palette

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]} // fill screen + themed background
      contentContainerStyle={styles.content} // padding around the inner content
    >
      {children}
    </ScrollView>
  );
}

// Static styles
const styles = StyleSheet.create({
  container: {
    flex: 1, // take all available space
  },

  content: {
    padding: 20, // space between the screen edge and the content
  },
});
