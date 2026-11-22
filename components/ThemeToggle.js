// Basic building blocks
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
// useTheme gives us the mode, colors, and the toggle function
import { useTheme } from '../theme/ThemeContext';

// Header button that switches between light and dark mode
export default function ThemeToggle() {
  const { isDark, colors, toggleTheme } = useTheme(); // read theme data

  return (
    <TouchableOpacity
      style={styles.button} // fixed-size tap area
      activeOpacity={0.7} // fade while pressed
      onPress={toggleTheme} // flip the theme when tapped
      accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'} // screen reader text
    >
      {/* Show a sun in dark mode (to go light) and a moon in light mode (to go dark) */}
      <Text style={[styles.icon, { color: colors.gold }]}>{isDark ? '☀' : '☾'}</Text>
    </TouchableOpacity>
  );
}

// Static styles
const styles = StyleSheet.create({
  button: {
    width: 42, // button width
    height: 42, // button height
    justifyContent: 'center', // center icon vertically
    alignItems: 'center', // center icon horizontally
  },

  icon: {
    fontSize: 24, // icon size
  },
});
